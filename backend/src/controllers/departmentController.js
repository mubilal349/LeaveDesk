import prisma from "../config/database.js";

export const createDepartment = async (req, res, next) => {
  try {
    const { name, code } = req.validatedBody;

    const existingDepartment = await prisma.department.findFirst({
      where: {
        OR: [{ name: { equals: name, mode: "insensitive" } }, { code }],
      },
    });

    if (existingDepartment) {
      return res.status(409).json({
        success: false,
        message: "A department with this name or code already exists.",
      });
    }

    const department = await prisma.department.create({
      data: {
        name,
        code,
      },
    });

    return res.status(201).json({
      success: true,
      message: "Department created successfully.",
      data: { department },
    });
  } catch (error) {
    next(error);
  }
};

export const getDepartments = async (req, res, next) => {
  try {
    const currentEmployee = req.employee;

    const where =
      currentEmployee.role === "ADMIN"
        ? { isActive: true }
        : {
            isActive: true,
            id: currentEmployee.departmentId || "__no_department__",
          };

    const departments = await prisma.department.findMany({
      where,
      include: {
        manager: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        _count: {
          select: { users: true },
        },
      },
      orderBy: { name: "asc" },
    });

    return res.status(200).json({
      success: true,
      message: "Departments retrieved successfully.",
      results: departments.length,
      data: { departments },
    });
  } catch (error) {
    next(error);
  }
};

export const getDepartmentById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const currentEmployee = req.employee;

    const department = await prisma.department.findUnique({
      where: { id },
      include: {
        manager: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        users: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            role: true,
            status: true,
          },
          orderBy: { firstName: "asc" },
        },
      },
    });

    if (!department || !department.isActive) {
      return res.status(404).json({
        success: false,
        message: "Department not found.",
      });
    }

    if (
      currentEmployee.role === "MANAGER" &&
      department.id !== currentEmployee.departmentId
    ) {
      return res.status(403).json({
        success: false,
        message: "You cannot access this department.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Department retrieved successfully.",
      data: { department },
    });
  } catch (error) {
    next(error);
  }
};

export const updateDepartment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updates = req.validatedBody;

    const existingDepartment = await prisma.department.findUnique({
      where: { id },
    });

    if (!existingDepartment) {
      return res.status(404).json({
        success: false,
        message: "Department not found.",
      });
    }

    if (updates.code || updates.name) {
      const duplicate = await prisma.department.findFirst({
        where: {
          id: { not: id },
          OR: [
            ...(updates.code ? [{ code: updates.code }] : []),
            ...(updates.name
              ? [{ name: { equals: updates.name, mode: "insensitive" } }]
              : []),
          ],
        },
      });

      if (duplicate) {
        return res.status(409).json({
          success: false,
          message: "Another department already uses this name or code.",
        });
      }
    }

    const department = await prisma.department.update({
      where: { id },
      data: updates,
    });

    return res.status(200).json({
      success: true,
      message: "Department updated successfully.",
      data: { department },
    });
  } catch (error) {
    next(error);
  }
};

export const assignDepartmentManager = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { managerId } = req.validatedBody;

    const department = await prisma.department.findUnique({
      where: { id },
    });

    if (!department) {
      return res.status(404).json({
        success: false,
        message: "Department not found.",
      });
    }

    const manager = await prisma.user.findUnique({
      where: { id: managerId },
    });

    if (!manager || manager.status !== "ACTIVE") {
      return res.status(404).json({
        success: false,
        message: "Active employee not found.",
      });
    }

    if (manager.role !== "MANAGER") {
      return res.status(400).json({
        success: false,
        message:
          "Only employees with the MANAGER role can manage a department.",
      });
    }

    if (manager.departmentId && manager.departmentId !== id) {
      return res.status(400).json({
        success: false,
        message: "The manager belongs to another department.",
      });
    }

    const existingManagedDepartment = await prisma.department.findFirst({
      where: {
        managerId,
        id: { not: id },
      },
      select: { id: true, name: true },
    });

    if (existingManagedDepartment) {
      return res.status(400).json({
        success: false,
        message: "This manager is already assigned to another department.",
      });
    }

    const updatedDepartment = await prisma.$transaction(async (tx) => {
      // Detach the previous manager if the manager is being changed.
      if (department.managerId && department.managerId !== managerId) {
        await tx.user.updateMany({
          where: {
            id: department.managerId,
            departmentId: id,
          },
          data: {
            departmentId: null,
          },
        });
      }

      // Assign the new manager to this department.
      await tx.user.update({
        where: { id: managerId },
        data: { departmentId: id },
      });

      return tx.department.update({
        where: { id },
        data: { managerId },
        include: {
          manager: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
        },
      });
    });

    return res.status(200).json({
      success: true,
      message: "Department manager assigned successfully.",
      data: { department: updatedDepartment },
    });
  } catch (error) {
    next(error);
  }
};
