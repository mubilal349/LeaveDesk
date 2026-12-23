import prisma from "../config/database.js";

// ADMIN: Create a leave type.
export const createLeaveType = async (req, res, next) => {
  try {
    const { name, code, description, defaultDays, requiresAttachment } =
      req.validatedBody;

    const existingLeaveType = await prisma.leaveType.findFirst({
      where: {
        OR: [{ name: { equals: name, mode: "insensitive" } }, { code }],
      },
    });

    if (existingLeaveType) {
      return res.status(409).json({
        success: false,
        message: "A leave type with this name or code already exists.",
      });
    }

    const leaveType = await prisma.leaveType.create({
      data: {
        name,
        code,
        description: description ?? null,
        defaultDays,
        requiresAttachment: requiresAttachment ?? false,
      },
    });

    return res.status(201).json({
      success: true,
      message: "Leave type created successfully.",
      data: { leaveType },
    });
  } catch (error) {
    next(error);
  }
};

// ADMIN, MANAGER and EMPLOYEE: View leave types.
export const getLeaveTypes = async (req, res, next) => {
  try {
    const currentEmployee = req.employee;
    const includeInactive = req.query.includeInactive === "true";

    const where =
      currentEmployee.role === "ADMIN" && includeInactive
        ? {}
        : { isActive: true };

    const leaveTypes = await prisma.leaveType.findMany({
      where,
      orderBy: { name: "asc" },
    });

    return res.status(200).json({
      success: true,
      message: "Leave types retrieved successfully.",
      results: leaveTypes.length,
      data: { leaveTypes },
    });
  } catch (error) {
    next(error);
  }
};

// ADMIN, MANAGER and EMPLOYEE: View a leave type.
export const getLeaveTypeById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const currentEmployee = req.employee;

    const leaveType = await prisma.leaveType.findUnique({
      where: { id },
    });

    if (
      !leaveType ||
      (!leaveType.isActive && currentEmployee.role !== "ADMIN")
    ) {
      return res.status(404).json({
        success: false,
        message: "Leave type not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Leave type retrieved successfully.",
      data: { leaveType },
    });
  } catch (error) {
    next(error);
  }
};

// ADMIN: Update leave type details or activation status.
export const updateLeaveType = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updates = req.validatedBody;

    const existingLeaveType = await prisma.leaveType.findUnique({
      where: { id },
    });

    if (!existingLeaveType) {
      return res.status(404).json({
        success: false,
        message: "Leave type not found.",
      });
    }

    if (updates.name || updates.code) {
      const duplicate = await prisma.leaveType.findFirst({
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
          message: "Another leave type already uses this name or code.",
        });
      }
    }

    const leaveType = await prisma.leaveType.update({
      where: { id },
      data: updates,
    });

    return res.status(200).json({
      success: true,
      message: "Leave type updated successfully.",
      data: { leaveType },
    });
  } catch (error) {
    next(error);
  }
};
