import { Router } from "express";

import {
  assignDepartmentManager,
  createDepartment,
  getDepartmentById,
  getDepartments,
  updateDepartment,
} from "../controllers/departmentController.js";

import requireAuth from "../middleware/requireAuth.js";
import requireRole from "../middleware/requireRole.js";
import validateRequest from "../middleware/validateRequest.js";

import {
  assignDepartmentManagerSchema,
  createDepartmentSchema,
  updateDepartmentSchema,
} from "../validators/departmentValidator.js";

const router = Router();

router.use(requireAuth);

// ADMIN and MANAGER can view departments.
router.get("/", requireRole("ADMIN", "MANAGER"), getDepartments);

// ADMIN only: create a department.
router.post(
  "/",
  requireRole("ADMIN"),
  validateRequest(createDepartmentSchema),
  createDepartment,
);

// ADMIN only: update department details.
router.patch(
  "/:id",
  requireRole("ADMIN"),
  validateRequest(updateDepartmentSchema),
  updateDepartment,
);

// ADMIN only: assign department manager.
router.patch(
  "/:id/manager",
  requireRole("ADMIN"),
  validateRequest(assignDepartmentManagerSchema),
  assignDepartmentManager,
);

// ADMIN and MANAGER can view department details.
// Managers can only view their assigned department.
router.get("/:id", requireRole("ADMIN", "MANAGER"), getDepartmentById);

export default router;
