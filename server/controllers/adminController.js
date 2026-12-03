import db from "../config/database.js";
import { findItemsByFilters } from "../models/Item.js";

export const getDashboardStats = async (req, res, next) => {
  try {
    // Basic counts
    const [usersRows] = await db.query("SELECT COUNT(*) AS count FROM users");
    const [lostRows] = await db.query(
      "SELECT COUNT(*) AS count FROM items WHERE type = 'LOST'",
    );
    const [foundRows] = await db.query(
      "SELECT COUNT(*) AS count FROM items WHERE type = 'FOUND'",
    );
    const [matchRows] = await db.query("SELECT COUNT(*) AS count FROM matches");
    const [claimRows] = await db.query("SELECT COUNT(*) AS count FROM claims");
    const [recoveredRows] = await db.query(
      "SELECT COUNT(*) AS count FROM items WHERE status = 'RETURNED'",
    );

    res.json({
      stats: {
        totalUsers: usersRows[0].count,
        totalLost: lostRows[0].count,
        totalFound: foundRows[0].count,
        totalMatches: matchRows[0].count,
        totalClaims: claimRows[0].count,
        totalRecovered: recoveredRows[0].count,
      },
    });
  } catch (err) {
    next(err);
  }
};

export const getItemsByCategory = async (req, res, next) => {
  try {
    const sql = `
      SELECT category, COUNT(*) AS count
      FROM items
      GROUP BY category
      ORDER BY count DESC
    `;
    const [rows] = await db.query(sql);
    res.json({ categories: rows });
  } catch (err) {
    next(err);
  }
};

export const getAllUsers = async (req, res, next) => {
  try {
    const [rows] = await db.query(
      "SELECT id, name, email, role, created_at FROM users",
    );
    res.json({ users: rows });
  } catch (err) {
    next(err);
  }
};

export const getAllItems = async (req, res, next) => {
  try {
    const items = await findItemsByFilters({});
    res.json({ items });
  } catch (err) {
    next(err);
  }
};

export const getAllMatches = async (req, res, next) => {
  try {
    const sql = `
      SELECT m.*,
             li.item_name AS lost_item_name,
             fi.item_name AS found_item_name
      FROM matches m
      JOIN items li ON m.lost_item_id = li.id
      JOIN items fi ON m.found_item_id = fi.id
      ORDER BY m.created_at DESC
    `;
    const [rows] = await db.query(sql);
    res.json({ matches: rows });
  } catch (err) {
    next(err);
  }
};

export const getAllClaims = async (req, res, next) => {
  try {
    const sql = `
      SELECT c.*,
             m.match_score,
             li.item_name AS lost_item_name,
             fi.item_name AS found_item_name
      FROM claims c
      JOIN matches m ON c.match_id = m.id
      JOIN items li ON m.lost_item_id = li.id
      JOIN items fi ON m.found_item_id = fi.id
      ORDER BY c.created_at DESC
    `;
    const [rows] = await db.query(sql);
    res.json({ claims: rows });
  } catch (err) {
    next(err);
  }
};
