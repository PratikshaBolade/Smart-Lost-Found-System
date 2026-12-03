import db from "../config/database.js";

export const createMatch = async (matchData) => {
  const {
    lost_item_id,
    found_item_id,
    match_score,
    match_reason,
    status = "PENDING",
  } = matchData;

  const sql = `
    INSERT INTO matches
      (lost_item_id, found_item_id, match_score, match_reason, status, created_at)
    VALUES (?, ?, ?, ?, ?, NOW())
  `;

  const [result] = await db.query(sql, [
    lost_item_id,
    found_item_id,
    match_score,
    match_reason,
    status,
  ]);

  return { id: result.insertId, ...matchData };
};

export const findMatchById = async (id) => {
  const sql = `SELECT * FROM matches WHERE id = ?`;
  const [rows] = await db.query(sql, [id]);
  return rows[0] || null;
};

export const findMatchesByLostItemId = async (lost_item_id) => {
  const sql = `SELECT * FROM matches WHERE lost_item_id = ? ORDER BY created_at DESC`;
  const [rows] = await db.query(sql, [lost_item_id]);
  return rows;
};

export const findMatchesByFoundItemId = async (found_item_id) => {
  const sql = `SELECT * FROM matches WHERE found_item_id = ? ORDER BY created_at DESC`;
  const [rows] = await db.query(sql, [found_item_id]);
  return rows;
};

export const findMatchesByUserId = async (user_id) => {
  // Matches where user owns either the lost or found item
  const sql = `
    SELECT m.*,
           li.item_name AS lost_item_name,
           fi.item_name AS found_item_name
    FROM matches m
    JOIN items li ON m.lost_item_id = li.id
    JOIN items fi ON m.found_item_id = fi.id
    WHERE li.user_id = ? OR fi.user_id = ?
    ORDER BY m.created_at DESC
  `;
  const [rows] = await db.query(sql, [user_id, user_id]);
  return rows;
};

export const updateMatch = async (id, updates) => {
  const allowed = ["match_score", "match_reason", "status"];
  const fields = [];
  const values = [];

  for (const key of allowed) {
    if (updates[key] !== undefined) {
      fields.push(`${key} = ?`);
      values.push(updates[key]);
    }
  }

  if (fields.length === 0) return await findMatchById(id);

  values.push(id);
  const sql = `UPDATE matches SET ${fields.join(", ")} WHERE id = ?`;
  await db.query(sql, values);
  return await findMatchById(id);
};

export const deleteMatch = async (id) => {
  const sql = `DELETE FROM matches WHERE id = ?`;
  await db.query(sql, [id]);
};
