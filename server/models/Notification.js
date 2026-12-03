import db from "../config/database.js";

export const createNotification = async (notificationData) => {
  const { user_id, message, is_read = false } = notificationData;

  const sql = `
    INSERT INTO notifications
      (user_id, message, is_read, created_at)
    VALUES (?, ?, ?, NOW())
  `;

  const [result] = await db.query(sql, [user_id, message, is_read]);
  return { id: result.insertId, ...notificationData };
};

export const findNotificationsByUserId = async (user_id, limit = 50) => {
  const sql = `
    SELECT * FROM notifications
    WHERE user_id = ?
    ORDER BY created_at DESC
    LIMIT ?
  `;
  const [rows] = await db.query(sql, [user_id, limit]);
  return rows;
};

export const markNotificationAsRead = async (id) => {
  const sql = `UPDATE notifications SET is_read = TRUE WHERE id = ?`;
  await db.query(sql, [id]);
};

export const markAllNotificationsAsRead = async (user_id) => {
  const sql = `UPDATE notifications SET is_read = TRUE WHERE user_id = ?`;
  await db.query(sql, [user_id]);
};

export const deleteNotification = async (id) => {
  const sql = `DELETE FROM notifications WHERE id = ?`;
  await db.query(sql, [id]);
};
