import { Router } from "express";

import {
  createLeaveType,
  getLeaveTypeById,
  getLeaveTypes,
  updateLeaveType,
} from "../controllers/leaveTypeController.js";

import requireAuth from "../middleware/requireAuth.js";
import requireRole from "../middleware/requireRole.js";
import validateRequest from "../middleware/validateRequest.js";

import {
  createLeaveTypeSchema,
  updateLeaveTypeSchema,
} from "../validators/leaveTypeValidator.js";

const router = Router();

router.use(requireAuth);

// All active employees can view leave types.
router.get("/", requireRole("ADMIN", "MANAGER", "EMPLOYEE"), getLeaveTypes);

// ADMIN only: Create a leave type.
router.post(
  "/",
  requireRole("ADMIN"),
  validateRequest(createLeaveTypeSchema),
  createLeaveType,
);

// All active employees can view leave type details.
router.get(
  "/:id",
  requireRole("ADMIN", "MANAGER", "EMPLOYEE"),
  getLeaveTypeById,
);

// ADMIN only: Update leave type details or status.
router.patch(
  "/:id",
  requireRole("ADMIN"),
  validateRequest(updateLeaveTypeSchema),
  updateLeaveType,
);

export default router;
