import { generateMatchesForItem } from "../helpers/matchingEngine.js";
import {
  createItem,
  findItemById,
  findItemsByUserId,
  findItemsByFilters,
  updateItem,
  deleteItem,
} from "../models/Item.js";
import { createNotification } from "../models/Notification.js";
import db from "../config/database.js";

export const createLostItem = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { item_name, category, description, location, date, time } = req.body;

    if (!item_name || !category || !location || !date) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const image = req.file ? `/uploads/items/${req.file.filename}` : null;

    const item = await createItem({
      user_id: userId,
      type: "LOST",
      item_name,
      category,
      description: description || "",
      location,
      date,
      time: time || null,
      image,
      status: "OPEN",
    });

    const matches = await generateMatchesForItem(item);

    await createNotification({
      user_id: userId,
      message: `Your lost item "${item_name}" has been reported.`,
    });

    res.status(201).json({
      message: "Lost item reported",
      item,
      matchesGenerated: matches.length,
    });
  } catch (err) {
    next(err);
  }
};

export const createFoundItem = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { item_name, category, description, location, date, time } = req.body;

    if (!item_name || !category || !location || !date) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const image = req.file ? `/uploads/items/${req.file.filename}` : null;

    const item = await createItem({
      user_id: userId,
      type: "FOUND",
      item_name,
      category,
      description: description || "",
      location,
      date,
      time: time || null,
      image,
      status: "OPEN",
    });

    const matches = await generateMatchesForItem(item);

    await createNotification({
      user_id: userId,
      message: `Your found item "${item_name}" has been reported.`,
    });

    res.status(201).json({
      message: "Found item reported",
      item,
      matchesGenerated: matches.length,
    });
  } catch (err) {
    next(err);
  }
};

export const getMyItems = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const items = await findItemsByUserId(userId);
    res.json({ items });
  } catch (err) {
    next(err);
  }
};

export const searchItems = async (req, res, next) => {
  try {
    const { type, category, location, status, search, date_from, date_to } =
      req.query;

    const filters = {
      type,
      category,
      location,
      status,
      search,
      date_from,
      date_to,
    };

    const items = await findItemsByFilters(filters);
    res.json({ items });
  } catch (err) {
    next(err);
  }
};

export const getItemById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const item = await findItemById(id);

    if (!item) {
      return res.status(404).json({ error: "Item not found" });
    }

    res.json({ item });
  } catch (err) {
    next(err);
  }
};

export const updateItemById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const updates = req.body;

    const item = await findItemById(id);
    if (!item) {
      return res.status(404).json({ error: "Item not found" });
    }

    // Only owner or admin can update
    if (item.user_id !== userId && req.user.role !== "admin") {
      return res.status(403).json({ error: "Not authorized" });
    }

    const updated = await updateItem(id, updates);
    res.json({ message: "Item updated", item: updated });
  } catch (err) {
    next(err);
  }
};

export const deleteItemById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const item = await findItemById(id);
    if (!item) {
      return res.status(404).json({ error: "Item not found" });
    }

    if (item.user_id !== userId && req.user.role !== "admin") {
      return res.status(403).json({ error: "Not authorized" });
    }

    await deleteItem(id);
    res.json({ message: "Item deleted" });
  } catch (err) {
    next(err);
  }
};
export const getMyDashboardStats = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const [lostRows] = await db.query(
      `
        SELECT COUNT(*) AS count
        FROM items
        WHERE user_id = ? AND type = 'LOST'
      `,
      [userId],
    );

    const [foundRows] = await db.query(
      `
        SELECT COUNT(*) AS count
        FROM items
        WHERE user_id = ? AND type = 'FOUND'
      `,
      [userId],
    );

    const [matchRows] = await db.query(
      `
        SELECT COUNT(DISTINCT m.id) AS count
        FROM matches m
        INNER JOIN items lost ON m.lost_item_id = lost.id
        INNER JOIN items found ON m.found_item_id = found.id
        WHERE lost.user_id = ? OR found.user_id = ?
      `,
      [userId, userId],
    );

    const [claimRows] = await db.query(
      `
        SELECT COUNT(*) AS count
        FROM claims
        WHERE claimant_id = ?
      `,
      [userId],
    );

    const [approvedClaimRows] = await db.query(
      `
        SELECT COUNT(*) AS count
        FROM claims
        WHERE claimant_id = ?
        AND status = 'APPROVED'
      `,
      [userId],
    );

    res.json({
      stats: {
        lostItems: lostRows[0].count,
        foundItems: foundRows[0].count,
        matches: matchRows[0].count,
        claims: claimRows[0].count,
        approvedClaims: approvedClaimRows[0].count,
      },
    });
  } catch (err) {
    next(err);
  }
};
