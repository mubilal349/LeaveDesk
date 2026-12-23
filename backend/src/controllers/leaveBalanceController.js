import prisma from "../config/database.js";

// Get year from query parameters, defaulting to the current year.
const getRequestedYear = (req, res) => {
  const rawYear = req.query.year;

  const year =
    rawYear === undefined ? new Date().getFullYear() : Number(rawYear);

  if (!Number.isInteger(year) || year < 2000 || year > 2100) {
    res.status(400).json({
      success: false,
      message: "Please provide a valid leave year between 2000 and 2100.",
    });

    return null;
  }

  return year;
};

// Calculate remaining leave days.
const formatBalance = (balance) => {
  const entitledDays = Number(balance.entitledDays);
  const carriedOverDays = Number(balance.carriedOverDays);
  const usedDays = Number(balance.usedDays);

  const totalDays = entitledDays + carriedOverDays;

  return {
    ...balance,
    entitledDays,
    carriedOverDays,
    usedDays,
    totalDays: Number(totalDays.toFixed(2)),
    remainingDays: Number((totalDays - usedDays).toFixed(2)),
  };
};

// ADMIN, MANAGER and EMPLOYEE: View own leave balances.
export const getMyLeaveBalances = async (req, res, next) => {
  try {
    const year = getRequestedYear(req, res);

    if (year === null) return;

    const balances = await prisma.leaveBalance.findMany({
      where: {
        userId: req.employee.id,
        year,
      },
      include: {
        leaveType: {
          select: {
            id: true,
            name: true,
            code: true,
            description: true,
            isActive: true,
          },
        },
      },
      orderBy: {
        leaveType: {
          name: "asc",
        },
      },
    });

    const formattedBalances = balances.map(formatBalance);

    return res.status(200).json({
      success: true,
      message: "Your leave balances retrieved successfully.",
      results: formattedBalances.length,
      data: {
        year,
        balances: formattedBalances,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ADMIN and MANAGER: View an employee's leave balances.
export const getEmployeeLeaveBalances = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const currentEmployee = req.employee;
    const year = getRequestedYear(req, res);

    if (year === null) return;

    const employee = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        role: true,
        status: true,
        departmentId: true,
        managerId: true,
      },
    });

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found.",
      });
    }

    if (currentEmployee.role === "MANAGER") {
      const hasAccess =
        employee.managerId === currentEmployee.id ||
        (currentEmployee.departmentId &&
          employee.departmentId === currentEmployee.departmentId);

      if (!hasAccess) {
        return res.status(403).json({
          success: false,
          message:
            "You do not have permission to view this employee's balances.",
        });
      }
    }

    const balances = await prisma.leaveBalance.findMany({
      where: {
        userId,
        year,
      },
      include: {
        leaveType: {
          select: {
            id: true,
            name: true,
            code: true,
            description: true,
            isActive: true,
          },
        },
      },
      orderBy: {
        leaveType: {
          name: "asc",
        },
      },
    });

    const formattedBalances = balances.map(formatBalance);

    return res.status(200).json({
      success: true,
      message: "Employee leave balances retrieved successfully.",
      data: {
        employee,
        year,
        balances: formattedBalances,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ADMIN and MANAGER: View accessible employee leave balances.
export const getLeaveBalances = async (req, res, next) => {
  try {
    const currentEmployee = req.employee;
    const year = getRequestedYear(req, res);

    if (year === null) return;

    let userFilter = {};

    if (currentEmployee.role === "MANAGER") {
      const employees = await prisma.user.findMany({
        where: {
          status: "ACTIVE",
          OR: [
            { managerId: currentEmployee.id },
            ...(currentEmployee.departmentId
              ? [{ departmentId: currentEmployee.departmentId }]
              : []),
          ],
        },
        select: {
          id: true,
        },
      });

      const employeeIds = [
        currentEmployee.id,
        ...employees.map((employee) => employee.id),
      ];

      userFilter = {
        userId: {
          in: employeeIds,
        },
      };
    }

    const balances = await prisma.leaveBalance.findMany({
      where: {
        year,
        ...userFilter,
      },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            role: true,
            department: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
        leaveType: {
          select: {
            id: true,
            name: true,
            code: true,
            isActive: true,
          },
        },
      },
      orderBy: [{ user: { firstName: "asc" } }, { leaveType: { name: "asc" } }],
    });

    const formattedBalances = balances.map(formatBalance);

    return res.status(200).json({
      success: true,
      message: "Leave balances retrieved successfully.",
      results: formattedBalances.length,
      data: {
        year,
        balances: formattedBalances,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ADMIN: Allocate or update an employee's leave balance.
export const allocateLeaveBalance = async (req, res, next) => {
  try {
    const { userId, leaveTypeId, year, entitledDays, carriedOverDays } =
      req.validatedBody;

    const employee = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        status: true,
      },
    });

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found.",
      });
    }

    const leaveType = await prisma.leaveType.findUnique({
      where: { id: leaveTypeId },
    });

    if (!leaveType) {
      return res.status(404).json({
        success: false,
        message: "Leave type not found.",
      });
    }

    if (!leaveType.isActive) {
      return res.status(400).json({
        success: false,
        message: "Cannot allocate an inactive leave type.",
      });
    }

    const existingBalance = await prisma.leaveBalance.findUnique({
      where: {
        userId_leaveTypeId_year: {
          userId,
          leaveTypeId,
          year,
        },
      },
    });

    if (
      existingBalance &&
      entitledDays +
        (carriedOverDays ?? Number(existingBalance.carriedOverDays)) <
        Number(existingBalance.usedDays)
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Total allocated leave cannot be less than the employee's already used leave.",
      });
    }

    const balance = await prisma.leaveBalance.upsert({
      where: {
        userId_leaveTypeId_year: {
          userId,
          leaveTypeId,
          year,
        },
      },
      create: {
        userId,
        leaveTypeId,
        year,
        entitledDays,
        carriedOverDays: carriedOverDays ?? 0,
      },
      update: {
        entitledDays,
        ...(carriedOverDays !== undefined ? { carriedOverDays } : {}),
      },
      include: {
        leaveType: {
          select: {
            id: true,
            name: true,
            code: true,
          },
        },
      },
    });

    return res.status(200).json({
      success: true,
      message: existingBalance
        ? "Employee leave balance updated successfully."
        : "Employee leave balance allocated successfully.",
      data: {
        employee,
        balance: formatBalance(balance),
      },
    });
  } catch (error) {
    next(error);
  }
};
