import db from "../config/database.js";

export const createClaim = async (claimData) => {
  const {
    match_id,
    claimant_id,
    verification_details,
    status = "PENDING",
  } = claimData;

  const sql = `
    INSERT INTO claims
      (match_id, claimant_id, verification_details, status, created_at)
    VALUES (?, ?, ?, ?, NOW())
  `;

  const [result] = await db.query(sql, [
    match_id,
    claimant_id,
    verification_details,
    status,
  ]);

  return { id: result.insertId, ...claimData };
};

export const findClaimById = async (id) => {
  const sql = `SELECT * FROM claims WHERE id = ?`;
  const [rows] = await db.query(sql, [id]);
  return rows[0] || null;
};

export const findClaimsByMatchId = async (match_id) => {
  const sql = `SELECT * FROM claims WHERE match_id = ? ORDER BY created_at DESC`;
  const [rows] = await db.query(sql, [match_id]);
  return rows;
};

export const findClaimsByUserId = async (user_id) => {
  const sql = `
    SELECT c.*,
           m.match_score,
           li.item_name AS lost_item_name,
           fi.item_name AS found_item_name
    FROM claims c
    JOIN matches m ON c.match_id = m.id
    JOIN items li ON m.lost_item_id = li.id
    JOIN items fi ON m.found_item_id = fi.id
    WHERE c.claimant_id = ? OR li.user_id = ? OR fi.user_id = ?
    ORDER BY c.created_at DESC
  `;
  const [rows] = await db.query(sql, [user_id, user_id, user_id]);
  return rows;
};

export const updateClaim = async (id, updates) => {
  const allowed = ["verification_details", "status"];
  const fields = [];
  const values = [];

  for (const key of allowed) {
    if (updates[key] !== undefined) {
      fields.push(`${key} = ?`);
      values.push(updates[key]);
    }
  }

  if (fields.length === 0) return await findClaimById(id);

  values.push(id);
  const sql = `UPDATE claims SET ${fields.join(", ")} WHERE id = ?`;
  await db.query(sql, values);
  return await findClaimById(id);
};

export const deleteClaim = async (id) => {
  const sql = `DELETE FROM claims WHERE id = ?`;
  await db.query(sql, [id]);
};
