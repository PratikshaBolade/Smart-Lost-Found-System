import { Router } from "express";
import {
  createClaimForMatch,
  getMyClaims,
  getClaimsByMatch,
  getClaimById,
  updateClaimById,
  deleteClaimById,
} from "../controllers/claimController.js";
import { auth } from "../middleware/auth.js";

const router = Router();

router.use(auth);

// Create a claim for a possible match
router.post("/match/:match_id", createClaimForMatch);

// Logged-in student's own claims
router.get("/my", getMyClaims);

// Claims for a match
router.get("/match/:match_id", getClaimsByMatch);

// Single claim details
router.get("/:id", getClaimById);

// Update claim: admin approves/rejects; claimant can edit pending verification text
router.put("/:id", updateClaimById);

// Delete a pending claim
router.delete("/:id", deleteClaimById);

export default router;
