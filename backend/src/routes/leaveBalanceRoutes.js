import { Router } from "express";

import {
  allocateLeaveBalance,
  getEmployeeLeaveBalances,
  getLeaveBalances,
  getMyLeaveBalances,
} from "../controllers/leaveBalanceController.js";

import requireAuth from "../middleware/requireAuth.js";
import requireRole from "../middleware/requireRole.js";
import validateRequest from "../middleware/validateRequest.js";

import { allocateLeaveBalanceSchema } from "../validators/leaveBalanceValidator.js";

const router = Router();

router.use(requireAuth);

// ADMIN, MANAGER and EMPLOYEE: View own leave balances.
router.get(
  "/me",
  requireRole("ADMIN", "MANAGER", "EMPLOYEE"),
  getMyLeaveBalances,
);

// ADMIN and MANAGER: View accessible employee balances.
router.get("/", requireRole("ADMIN", "MANAGER"), getLeaveBalances);

// ADMIN and MANAGER: View a specific employee's balances.
router.get(
  "/employee/:userId",
  requireRole("ADMIN", "MANAGER"),
  getEmployeeLeaveBalances,
);

// ADMIN only: Allocate or update employee leave balances.
router.post(
  "/",
  requireRole("ADMIN"),
  validateRequest(allocateLeaveBalanceSchema),
  allocateLeaveBalance,
);

export default router;
