import { Router } from "express";

import {
  getEmployees,
  getMyEmployeeProfile,
  syncEmployeeProfile,
  updateEmployeeRole,
  updateEmployeeStatus,
} from "../controllers/employeeController.js";

import requireAuth from "../middleware/requireAuth.js";
import requireRole from "../middleware/requireRole.js";
import validateRequest from "../middleware/validateRequest.js";

import {
  updateEmployeeRoleSchema,
  updateEmployeeStatusSchema,
} from "../validators/employeeValidator.js";

const router = Router();

router.use(requireAuth);

// Current employee profile.
router.get("/me", getMyEmployeeProfile);

// Synchronize Clerk profile with PostgreSQL.
router.post("/sync", syncEmployeeProfile);

// ADMIN and MANAGER: view employee directory.
router.get("/", requireRole("ADMIN", "MANAGER"), getEmployees);

// ADMIN only: change employee role.
router.patch(
  "/:id/role",
  requireRole("ADMIN"),
  validateRequest(updateEmployeeRoleSchema),
  updateEmployeeRole,
);

// ADMIN only: activate or deactivate an employee.
router.patch(
  "/:id/status",
  requireRole("ADMIN"),
  validateRequest(updateEmployeeStatusSchema),
  updateEmployeeStatus,
);

export default router;
