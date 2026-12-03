import { Router } from "express";
import {
  createLostItem,
  createFoundItem,
  getMyItems,
  searchItems,
  getItemById,
  updateItemById,
  deleteItemById,
  getMyDashboardStats,
} from "../controllers/itemController.js";
import { auth } from "../middleware/auth.js";
import { upload } from "../middleware/upload.js";

const router = Router();

// All item routes require authentication
router.use(auth);

// POST /api/items/lost
router.post("/lost", upload.single("image"), createLostItem);

// POST /api/items/found
router.post("/found", upload.single("image"), createFoundItem);

// GET /api/items/my
router.get("/my", getMyItems);

// GET /api/items/search
router.get("/search", searchItems);

router.get("/dashboard-stats", getMyDashboardStats);

// GET /api/items/:id
router.get("/:id", getItemById);

// PUT /api/items/:id
router.put("/:id", updateItemById);

// DELETE /api/items/:id
router.delete("/:id", deleteItemById);

export default router;
