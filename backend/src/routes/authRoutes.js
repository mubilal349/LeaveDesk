import { Router } from "express";

import { getCurrentUser } from "../controllers/authController.js";
import requireAuth from "../middleware/requireAuth.js";

const router = Router();

// Protected route
router.get("/me", requireAuth, getCurrentUser);

export default router;
