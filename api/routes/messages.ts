import { Router } from 'express';
import { getDb } from '../db/database.js';
import { authMiddleware, type AuthRequest } from '../middleware/auth.js';
import { formatMessage, formatUser, formatItem, formatCategory } from '../utils/format.js';

const router = Router();
const db = getDb();

router.get('/', authMiddleware, (req: AuthRequest, res) => {
  const userId = req.userId!;
  const { otherUserId, itemId } = req.query as { otherUserId?: string; itemId?: string };

  if (otherUserId && itemId) {
    const otherId = parseInt(otherUserId, 10);
    const itemIdNum = parseInt(itemId, 10);

    const rows = db.prepare(
      `SELECT * FROM messages 
       WHERE (sender_id = ? AND receiver_id = ? AND item_id = ?) 
       OR (sender_id = ? AND receiver_id = ? AND item_id = ?)
       ORDER BY created_at ASC`
    ).all(userId, otherId, itemIdNum, otherId, userId, itemIdNum) as Record<string, unknown>[];

    const senderRow = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as Record<string, unknown>;
    const receiverRow = db.prepare('SELECT * FROM users WHERE id = ?').get(otherId) as Record<string, unknown>;
    const sender = formatUser(senderRow);
    const receiver = formatUser(receiverRow);

    const itemRow = db.prepare(
      `SELECT items.*, categories.name as category_name 
       FROM items JOIN categories ON items.category_id = categories.id 
       WHERE items.id = ?`
    ).get(itemIdNum) as Record<string, unknown>;
    const sellerRow = db.prepare('SELECT * FROM users WHERE id = ?').get(itemRow.seller_id) as Record<string, unknown>;
    const item = formatItem(itemRow, formatUser(sellerRow), itemRow.category_name as string);

    const messages = rows.map(row =>
      formatMessage(
        row,
        row.sender_id === userId ? sender : receiver,
        row.sender_id === userId ? receiver : sender,
        item
      )
    );

    db.prepare(
      `UPDATE messages SET is_read = 1 
       WHERE receiver_id = ? AND sender_id = ? AND item_id = ? AND is_read = 0`
    ).run(userId, otherId, itemIdNum);

    res.json({
      success: true,
      data: messages,
    });
    return;
  }

  const conversations = db.prepare(
    `SELECT 
       m.*,
       CASE WHEN m.sender_id = ? THEN m.receiver_id ELSE m.sender_id END as other_user_id,
       m.item_id
     FROM messages m
     INNER JOIN (
       SELECT 
         MAX(created_at) as max_date,
         CASE WHEN sender_id = ? THEN receiver_id ELSE sender_id END as other_user,
         item_id
       FROM messages 
       WHERE sender_id = ? OR receiver_id = ?
       GROUP BY other_user, item_id
     ) latest ON 
       (CASE WHEN m.sender_id = ? THEN m.receiver_id ELSE m.sender_id END = latest.other_user)
       AND m.item_id = latest.item_id
       AND m.created_at = latest.max_date
     WHERE m.sender_id = ? OR m.receiver_id = ?
     ORDER BY m.created_at DESC`
  ).all(userId, userId, userId, userId, userId, userId, userId) as Record<string, unknown>[];

  const result = conversations.map(conv => {
    const otherUserId = conv.other_user_id as number;
    const otherUserRow = db.prepare('SELECT * FROM users WHERE id = ?').get(otherUserId) as Record<string, unknown>;
    const otherUser = formatUser(otherUserRow);

    let item = null;
    if (conv.item_id) {
      const itemRow = db.prepare(
        `SELECT items.*, categories.name as category_name 
         FROM items JOIN categories ON items.category_id = categories.id 
         WHERE items.id = ?`
      ).get(conv.item_id) as Record<string, unknown>;
      const sellerRow = db.prepare('SELECT * FROM users WHERE id = ?').get(itemRow.seller_id) as Record<string, unknown>;
      item = formatItem(itemRow, formatUser(sellerRow), itemRow.category_name as string);
    }

    const unreadCount = (db.prepare(
      `SELECT COUNT(*) as count FROM messages 
       WHERE sender_id = ? AND receiver_id = ? AND item_id = ? AND is_read = 0`
    ).get(otherUserId, userId, conv.item_id) as { count: number }).count;

    return {
      id: `${otherUserId}-${conv.item_id}`,
      otherUser,
      item,
      lastMessage: formatMessage(conv, otherUser, otherUser, item),
      unreadCount,
    };
  });

  res.json({
    success: true,
    data: result,
  });
});

router.post('/', authMiddleware, (req: AuthRequest, res) => {
  const senderId = req.userId!;
  const { receiverId, itemId, content, type = 'text', offerPrice } = req.body;

  if (!receiverId || !content) {
    res.status(400).json({ success: false, error: '请填写必要信息' });
    return;
  }

  if (senderId === receiverId) {
    res.status(400).json({ success: false, error: '不能给自己发消息' });
    return;
  }

  const result = db.prepare(
    `INSERT INTO messages (sender_id, receiver_id, item_id, content, type, offer_price) 
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(
    senderId,
    receiverId,
    itemId || null,
    content,
    type,
    offerPrice || null
  );

  const newMessageId = result.lastInsertRowid as number;
  const row = db.prepare('SELECT * FROM messages WHERE id = ?').get(newMessageId) as Record<string, unknown>;

  const senderRow = db.prepare('SELECT * FROM users WHERE id = ?').get(senderId) as Record<string, unknown>;
  const receiverRow = db.prepare('SELECT * FROM users WHERE id = ?').get(receiverId) as Record<string, unknown>;
  const sender = formatUser(senderRow);
  const receiver = formatUser(receiverRow);

  let item = undefined;
  if (itemId) {
    const itemRow = db.prepare(
      `SELECT items.*, categories.name as category_name 
       FROM items JOIN categories ON items.category_id = categories.id 
       WHERE items.id = ?`
    ).get(itemId) as Record<string, unknown>;
    const sellerRow = db.prepare('SELECT * FROM users WHERE id = ?').get(itemRow.seller_id) as Record<string, unknown>;
    item = formatItem(itemRow, formatUser(sellerRow), itemRow.category_name as string);
  }

  const message = formatMessage(row, sender, receiver, item);

  res.status(201).json({
    success: true,
    data: message,
  });
});

router.get('/unread-count', authMiddleware, (req: AuthRequest, res) => {
  const userId = req.userId!;

  const result = db.prepare(
    'SELECT COUNT(*) as count FROM messages WHERE receiver_id = ? AND is_read = 0'
  ).get(userId) as { count: number };

  res.json({
    success: true,
    data: { unreadCount: result.count },
  });
});

export default router;
