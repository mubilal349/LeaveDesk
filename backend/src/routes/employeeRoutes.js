import { Router } from "express";

import {
  getEmployees,
  getMyEmployeeProfile,
  syncEmployeeProfile,
} from "../controllers/employeeController.js";

import requireAuth from "../middleware/requireAuth.js";
import requireRole from "../middleware/requireRole.js";

const router = Router();

router.use(requireAuth);

router.get("/me", getMyEmployeeProfile);
router.post("/sync", syncEmployeeProfile);

router.get("/", requireRole("ADMIN", "MANAGER"), getEmployees);

export default router;
