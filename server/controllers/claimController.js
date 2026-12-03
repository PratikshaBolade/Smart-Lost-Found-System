import db from "../config/database.js";
import {
  createClaim,
  findClaimById,
  findClaimsByMatchId,
  findClaimsByUserId,
  updateClaim,
  deleteClaim,
} from "../models/Claim.js";
import { findMatchById } from "../models/Match.js";
import { createNotification } from "../models/Notification.js";

const COLLECTION_POINT = {
  name: "College Security Office",
  location: "Main Building, Reception Desk",
  hours: "10:00 AM – 5:00 PM, Monday to Saturday",
  instructions:
    "Carry your College ID card and provide your claim reference number at the reception desk.",
};

export const createClaimForMatch = async (req, res, next) => {
  try {
    const { match_id } = req.params;
    const { verification_details } = req.body;
    const claimantId = req.user.id;

    if (!verification_details || !verification_details.trim()) {
      return res.status(400).json({
        error: "Verification details are required to create a claim.",
      });
    }

    const match = await findMatchById(match_id);

    if (!match) {
      return res.status(404).json({ error: "Match not found." });
    }

    if (match.status === "REJECTED" || match.status === "CLOSED") {
      return res.status(400).json({
        error: "A claim cannot be created for this match.",
      });
    }

    // Ensure the claimant is the owner of the LOST report.
    const [itemRows] = await db.query(
      `
        SELECT id, user_id, type, item_name
        FROM items
        WHERE id = ?
      `,
      [match.lost_item_id],
    );

    const lostItem = itemRows[0];

    if (!lostItem) {
      return res.status(404).json({ error: "Related lost item not found." });
    }

    if (Number(lostItem.user_id) !== Number(claimantId)) {
      return res.status(403).json({
        error: "Only the owner of the lost item can create a claim.",
      });
    }

    // Avoid duplicate active claims by the same claimant for the same match.
    const existingClaims = await findClaimsByMatchId(match_id);

    const duplicateClaim = existingClaims.find(
      (claim) =>
        Number(claim.claimant_id) === Number(claimantId) &&
        ["PENDING", "APPROVED"].includes(claim.status),
    );

    if (duplicateClaim) {
      return res.status(409).json({
        error: "You already have an active claim for this match.",
      });
    }

    const claim = await createClaim({
      match_id,
      claimant_id: claimantId,
      verification_details: verification_details.trim(),
      status: "PENDING",
    });

    await db.query(
      `
        UPDATE matches
        SET status = 'CLAIMED'
        WHERE id = ?
      `,
      [match_id],
    );

    await db.query(
      `
        UPDATE items
        SET status = 'CLAIM_PENDING'
        WHERE id IN (?, ?)
      `,
      [match.lost_item_id, match.found_item_id],
    );

    await createNotification({
      user_id: claimantId,
      message: `Your claim #${claim.id} has been submitted and is waiting for admin verification.`,
    });

    res.status(201).json({
      message: "Claim submitted successfully.",
      claim,
    });
  } catch (err) {
    next(err);
  }
};

export const getMyClaims = async (req, res, next) => {
  try {
    const claims = await findClaimsByUserId(req.user.id);
    res.json({ claims });
  } catch (err) {
    next(err);
  }
};

export const getClaimsByMatch = async (req, res, next) => {
  try {
    const { match_id } = req.params;
    const claims = await findClaimsByMatchId(match_id);

    if (req.user.role !== "admin") {
      const allowedClaims = claims.filter(
        (claim) => Number(claim.claimant_id) === Number(req.user.id),
      );

      return res.json({ claims: allowedClaims });
    }

    res.json({ claims });
  } catch (err) {
    next(err);
  }
};

export const getClaimById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const [rows] = await db.query(
      `
        SELECT
          c.*,
          m.lost_item_id,
          m.found_item_id,
          m.match_score,
          m.match_reason,
          m.status AS match_status,
          lost.item_name AS lost_item_name,
          found.item_name AS found_item_name
        FROM claims c
        INNER JOIN matches m ON c.match_id = m.id
        INNER JOIN items lost ON m.lost_item_id = lost.id
        INNER JOIN items found ON m.found_item_id = found.id
        WHERE c.id = ?
      `,
      [id],
    );

    const claim = rows[0];

    if (!claim) {
      return res.status(404).json({ error: "Claim not found." });
    }

    const isClaimant = Number(claim.claimant_id) === Number(req.user.id);
    const isAdmin = req.user.role === "admin";

    if (!isClaimant && !isAdmin) {
      return res.status(403).json({
        error: "You are not authorized to view this claim.",
      });
    }

    res.json({
      claim: {
        ...claim,
        collection_point:
          claim.status === "APPROVED" || claim.status === "COMPLETED"
            ? COLLECTION_POINT
            : null,
      },
    });
  } catch (err) {
    next(err);
  }
};

export const updateClaimById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { verification_details, status } = req.body;

    const claim = await findClaimById(id);

    if (!claim) {
      return res.status(404).json({ error: "Claim not found." });
    }

    const isAdmin = req.user.role === "admin";
    const isClaimant = Number(claim.claimant_id) === Number(req.user.id);

    if (!isAdmin && !isClaimant) {
      return res.status(403).json({ error: "Not authorized." });
    }

    const updates = {};

    // Student can update verification details only while the claim is pending.
    if (verification_details !== undefined) {
      if (!isClaimant && !isAdmin) {
        return res.status(403).json({ error: "Not authorized." });
      }

      if (!isAdmin && claim.status !== "PENDING") {
        return res.status(400).json({
          error: "Verification details cannot be changed after review.",
        });
      }

      if (!verification_details.trim()) {
        return res.status(400).json({
          error: "Verification details cannot be empty.",
        });
      }

      updates.verification_details = verification_details.trim();
    }

    // Only admin can approve, reject, or complete a claim.
    if (status !== undefined) {
      if (!isAdmin) {
        return res.status(403).json({
          error: "Only an admin can update the claim status.",
        });
      }

      const validStatuses = ["APPROVED", "REJECTED", "COMPLETED"];

      if (!validStatuses.includes(status)) {
        return res.status(400).json({ error: "Invalid claim status." });
      }

      updates.status = status;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        error: "No valid fields were provided for update.",
      });
    }

    const updatedClaim = await updateClaim(id, updates);

    const match = await findMatchById(claim.match_id);

    if (status === "APPROVED" && match) {
      await db.query(
        `
          UPDATE matches
          SET status = 'CLAIMED'
          WHERE id = ?
        `,
        [claim.match_id],
      );

      await db.query(
        `
          UPDATE items
          SET status = 'READY_FOR_COLLECTION'
          WHERE id IN (?, ?)
        `,
        [match.lost_item_id, match.found_item_id],
      );

      await createNotification({
        user_id: claim.claimant_id,
        message:
          `Your claim #${updatedClaim.id} has been approved. ` +
          `Collect your item from ${COLLECTION_POINT.name}, ` +
          `${COLLECTION_POINT.location}, during ${COLLECTION_POINT.hours}. ` +
          `Carry your College ID and claim reference number.`,
      });
    }

    if (status === "REJECTED") {
      await db.query(
        `
          UPDATE items
          SET status = 'MATCHED'
          WHERE id IN (?, ?)
        `,
        [match?.lost_item_id, match?.found_item_id],
      );

      await createNotification({
        user_id: claim.claimant_id,
        message: `Your claim #${updatedClaim.id} was rejected after verification. Please contact the Security Office if you believe this is incorrect.`,
      });
    }

    if (status === "COMPLETED" && match) {
      await db.query(
        `
          UPDATE matches
          SET status = 'CLOSED'
          WHERE id = ?
        `,
        [claim.match_id],
      );

      await db.query(
        `
          UPDATE items
          SET status = 'RETURNED'
          WHERE id IN (?, ?)
        `,
        [match.lost_item_id, match.found_item_id],
      );

      await createNotification({
        user_id: claim.claimant_id,
        message: `Your claim #${updatedClaim.id} has been marked as completed. The item handover was recorded successfully.`,
      });
    }

    res.json({
      message: "Claim updated successfully.",
      claim: {
        ...updatedClaim,
        collection_point:
          updatedClaim.status === "APPROVED" ||
          updatedClaim.status === "COMPLETED"
            ? COLLECTION_POINT
            : null,
      },
    });
  } catch (err) {
    next(err);
  }
};

export const deleteClaimById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const claim = await findClaimById(id);

    if (!claim) {
      return res.status(404).json({ error: "Claim not found." });
    }

    const isAdmin = req.user.role === "admin";
    const isClaimant = Number(claim.claimant_id) === Number(req.user.id);

    if (!isAdmin && !isClaimant) {
      return res.status(403).json({ error: "Not authorized." });
    }

    if (!isAdmin && claim.status !== "PENDING") {
      return res.status(400).json({
        error: "Only pending claims can be deleted.",
      });
    }

    await deleteClaim(id);

    res.json({ message: "Claim deleted successfully." });
  } catch (err) {
    next(err);
  }
};
