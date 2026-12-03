import {
  findMatchById,
  findMatchesByLostItemId,
  findMatchesByFoundItemId,
  findMatchesByUserId,
  updateMatch,
} from "../models/Match.js";

export const getMyMatches = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const matches = await findMatchesByUserId(userId);
    res.json({ matches });
  } catch (err) {
    next(err);
  }
};

export const getMatchesByLostItem = async (req, res, next) => {
  try {
    const { id } = req.params;
    const matches = await findMatchesByLostItemId(id);
    res.json({ matches });
  } catch (err) {
    next(err);
  }
};

export const getMatchesByFoundItem = async (req, res, next) => {
  try {
    const { id } = req.params;
    const matches = await findMatchesByFoundItemId(id);
    res.json({ matches });
  } catch (err) {
    next(err);
  }
};

export const getMatchById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const match = await findMatchById(id);

    if (!match) {
      return res.status(404).json({ error: "Match not found" });
    }

    res.json({ match });
  } catch (err) {
    next(err);
  }
};

export const updateMatchById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { match_score, match_reason, status } = req.body;

    const updates = {};
    if (match_score !== undefined) updates.match_score = match_score;
    if (match_reason !== undefined) updates.match_reason = match_reason;
    if (status !== undefined) updates.status = status;

    const updated = await updateMatch(id, updates);
    res.json({ message: "Match updated", match: updated });
  } catch (err) {
    next(err);
  }
};
