import { Router } from "express";
import {
  getMyMatches,
  getMatchesByLostItem,
  getMatchesByFoundItem,
  getMatchById,
  updateMatchById,
} from "../controllers/matchController.js";
import { auth } from "../middleware/auth.js";

const router = Router();

router.use(auth);

// GET /api/matches/my
router.get("/my", getMyMatches);

// GET /api/matches/lost/:id
router.get("/lost/:id", getMatchesByLostItem);

// GET /api/matches/found/:id
router.get("/found/:id", getMatchesByFoundItem);

// GET /api/matches/:id
router.get("/:id", getMatchById);

// PUT /api/matches/:id
router.put("/:id", updateMatchById);

export default router;
