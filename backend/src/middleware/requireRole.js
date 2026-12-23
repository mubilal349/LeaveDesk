import { getAuth } from "@clerk/express";
import prisma from "../config/database.js";

const requireRole = (...allowedRoles) => {
  return async (req, res, next) => {
    try {
      const { userId } = getAuth(req);

      if (!userId) {
        return res.status(401).json({
          success: false,
          message: "Authentication required.",
        });
      }

      const employee = await prisma.user.findUnique({
        where: {
          clerkUserId: userId,
        },
        select: {
          id: true,
          role: true,
          status: true,
          departmentId: true,
        },
      });

      if (!employee) {
        return res.status(403).json({
          success: false,
          message:
            "Employee profile not found. Please synchronize your profile.",
        });
      }

      if (employee.status !== "ACTIVE") {
        return res.status(403).json({
          success: false,
          message: "Your employee account is inactive.",
        });
      }

      if (!allowedRoles.includes(employee.role)) {
        return res.status(403).json({
          success: false,
          message: "You do not have permission to access this resource.",
        });
      }

      req.employee = employee;

      next();
    } catch (error) {
      next(error);
    }
  };
};

export default requireRole;
