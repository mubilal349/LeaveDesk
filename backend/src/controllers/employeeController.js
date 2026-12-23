import { clerkClient, getAuth } from "@clerk/express";
import prisma from "../config/database.js";

export const syncEmployeeProfile = async (req, res, next) => {
  try {
    const { userId } = getAuth(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const clerkUser = await clerkClient.users.getUser(userId);

    const primaryEmail =
      clerkUser.emailAddresses.find(
        (email) => email.id === clerkUser.primaryEmailAddressId,
      )?.emailAddress || clerkUser.emailAddresses[0]?.emailAddress;

    if (!primaryEmail) {
      return res.status(400).json({
        success: false,
        message: "Your Clerk account must have an email address.",
      });
    }

    const firstName =
      clerkUser.firstName?.trim() || primaryEmail.split("@")[0] || "Employee";

    const lastName = clerkUser.lastName?.trim() || "Employee";

    const imageUrl = clerkUser.imageUrl || null;

    const employee = await prisma.user.upsert({
      where: {
        clerkUserId: userId,
      },
      create: {
        clerkUserId: userId,
        firstName,
        lastName,
        email: primaryEmail.toLowerCase(),
        imageUrl,
      },
      update: {
        firstName,
        lastName,
        email: primaryEmail.toLowerCase(),
        imageUrl,
      },
      include: {
        department: {
          select: {
            id: true,
            name: true,
            code: true,
          },
        },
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

    return res.status(200).json({
      success: true,
      message: "Employee profile synchronized successfully.",
      data: { employee },
    });
  } catch (error) {
    next(error);
  }
};

export const getMyEmployeeProfile = async (req, res, next) => {
  try {
    const { userId } = getAuth(req);

    const employee = await prisma.user.findUnique({
      where: {
        clerkUserId: userId,
      },
      include: {
        department: {
          select: {
            id: true,
            name: true,
            code: true,
          },
        },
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

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee profile not found. Please synchronize your profile.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Employee profile retrieved successfully.",
      data: { employee },
    });
  } catch (error) {
    next(error);
  }
};

export const getEmployees = async (req, res, next) => {
  try {
    const currentEmployee = req.employee;

    const where =
      currentEmployee.role === "ADMIN"
        ? {}
        : {
            OR: [
              { managerId: currentEmployee.id },
              ...(currentEmployee.departmentId
                ? [{ departmentId: currentEmployee.departmentId }]
                : []),
            ],
          };

    const employees = await prisma.user.findMany({
      where,
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        imageUrl: true,
        role: true,
        status: true,
        department: {
          select: {
            id: true,
            name: true,
            code: true,
          },
        },
        manager: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        createdAt: true,
      },
      orderBy: [{ firstName: "asc" }, { lastName: "asc" }],
    });

    return res.status(200).json({
      success: true,
      message: "Employees retrieved successfully.",
      results: employees.length,
      data: { employees },
    });
  } catch (error) {
    next(error);
  }
};
