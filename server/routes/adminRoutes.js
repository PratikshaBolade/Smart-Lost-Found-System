import { Router } from "express";
import {
  getDashboardStats,
  getItemsByCategory,
  getAllUsers,
  getAllItems,
  getAllMatches,
  getAllClaims,
} from "../controllers/adminController.js";
import { auth, adminOnly } from "../middleware/auth.js";

const router = Router();

// All admin routes require auth + admin role
router.use(auth);
router.use(adminOnly);

// GET /api/admin/stats
router.get("/stats", getDashboardStats);

// GET /api/admin/categories
router.get("/categories", getItemsByCategory);

// GET /api/admin/users
router.get("/users", getAllUsers);

// GET /api/admin/items
router.get("/items", getAllItems);

// GET /api/admin/matches
router.get("/matches", getAllMatches);

// GET /api/admin/claims
router.get("/claims", getAllClaims);

export default router;
