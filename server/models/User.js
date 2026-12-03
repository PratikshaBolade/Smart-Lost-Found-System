import db from "../config/database.js";

export const createUser = async (userData) => {
  const { name, email, password, role = "user" } = userData;
  const sql = `
    INSERT INTO users (name, email, password, role, created_at)
    VALUES (?, ?, ?, ?, NOW())
  `;
  const [result] = await db.query(sql, [name, email, password, role]);
  return { id: result.insertId, name, email, role };
};

export const findUserByEmail = async (email) => {
  const sql = `SELECT * FROM users WHERE email = ?`;
  const [rows] = await db.query(sql, [email]);
  return rows[0] || null;
};

export const findUserById = async (id) => {
  const sql = `SELECT id, name, email, role, created_at FROM users WHERE id = ?`;
  const [rows] = await db.query(sql, [id]);
  return rows[0] || null;
};

export const updateUser = async (id, updates) => {
  const allowed = ["name", "email", "role"];
  const fields = [];
  const values = [];

  for (const key of allowed) {
    if (updates[key] !== undefined) {
      fields.push(`${key} = ?`);
      values.push(updates[key]);
    }
  }

  if (fields.length === 0) return await findUserById(id);

  values.push(id);
  const sql = `UPDATE users SET ${fields.join(", ")} WHERE id = ?`;
  await db.query(sql, values);
  return await findUserById(id);
};

export const deleteUser = async (id) => {
  const sql = `DELETE FROM users WHERE id = ?`;
  await db.query(sql, [id]);
};
