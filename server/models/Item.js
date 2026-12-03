import db from "../config/database.js";

export const createItem = async (itemData) => {
  const {
    user_id,
    type, // "LOST" or "FOUND"
    item_name,
    category,
    description,
    location,
    date,
    time,
    image = null,
    status = "OPEN",
  } = itemData;

  const sql = `
    INSERT INTO items
      (user_id, type, item_name, category, description, location, date, time, image, status, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())
  `;

  const [result] = await db.query(sql, [
    user_id,
    type,
    item_name,
    category,
    description,
    location,
    date,
    time,
    image,
    status,
  ]);

  return { id: result.insertId, ...itemData };
};

export const findItemById = async (id) => {
  const sql = `SELECT * FROM items WHERE id = ?`;
  const [rows] = await db.query(sql, [id]);
  return rows[0] || null;
};

export const findItemsByUserId = async (user_id) => {
  const sql = `SELECT * FROM items WHERE user_id = ? ORDER BY created_at DESC`;
  const [rows] = await db.query(sql, [user_id]);
  return rows;
};

export const findItemsByFilters = async (filters) => {
  const { type, category, location, status, search, date_from, date_to } =
    filters;

  let sql = `SELECT * FROM items WHERE 1=1`;
  const values = [];

  if (type) {
    sql += ` AND type = ?`;
    values.push(type);
  }

  if (category) {
    sql += ` AND category = ?`;
    values.push(category);
  }

  if (location) {
    sql += ` AND location = ?`;
    values.push(location);
  }

  if (status) {
    sql += ` AND status = ?`;
    values.push(status);
  }

  if (search) {
    sql += ` AND (item_name LIKE ? OR description LIKE ?)`;
    const likeSearch = `%${search}%`;
    values.push(likeSearch, likeSearch);
  }

  if (date_from) {
    sql += ` AND date >= ?`;
    values.push(date_from);
  }

  if (date_to) {
    sql += ` AND date <= ?`;
    values.push(date_to);
  }

  sql += ` ORDER BY created_at DESC`;

  const [rows] = await db.query(sql, values);
  return rows;
};

export const updateItem = async (id, updates) => {
  const allowed = [
    "item_name",
    "category",
    "description",
    "location",
    "date",
    "time",
    "image",
    "status",
  ];

  const fields = [];
  const values = [];

  for (const key of allowed) {
    if (updates[key] !== undefined) {
      fields.push(`${key} = ?`);
      values.push(updates[key]);
    }
  }

  if (fields.length === 0) return await findItemById(id);

  values.push(id);
  const sql = `UPDATE items SET ${fields.join(", ")} WHERE id = ?`;
  await db.query(sql, values);
  return await findItemById(id);
};

export const deleteItem = async (id) => {
  const sql = `DELETE FROM items WHERE id = ?`;
  await db.query(sql, [id]);
};

export const findOpenLostItems = async () => {
  const sql = `SELECT * FROM items WHERE type = 'LOST' AND status = 'OPEN'`;
  const [rows] = await db.query(sql);
  return rows;
};

export const findOpenFoundItems = async () => {
  const sql = `SELECT * FROM items WHERE type = 'FOUND' AND status = 'OPEN'`;
  const [rows] = await db.query(sql);
  return rows;
};
