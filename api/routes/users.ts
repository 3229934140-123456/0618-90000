import { Router } from 'express';
import { getDb } from '../db/database.js';
import { authMiddleware, type AuthRequest } from '../middleware/auth.js';
import { formatUser, formatItem, formatCategory, formatReview } from '../utils/format.js';

const router = Router();
const db = getDb();

router.get('/:id', (req, res) => {
  const { id } = req.params;

  const userRow = db.prepare('SELECT * FROM users WHERE id = ?').get(id) as Record<string, unknown> | undefined;
  if (!userRow) {
    res.status(404).json({ success: false, error: '用户不存在' });
    return;
  }

  const user = formatUser(userRow);

  const itemCount = (db.prepare(
    "SELECT COUNT(*) as count FROM items WHERE seller_id = ? AND status = 'active'"
  ).get(id) as { count: number }).count;

  const reviewRows = db.prepare(
    `SELECT reviews.* FROM reviews 
     WHERE reviews.to_user_id = ?
     ORDER BY reviews.created_at DESC
     LIMIT 10`
  ).all(id) as Record<string, unknown>[];

  const reviews = reviewRows.map(row => {
    const fromUserRow = db.prepare('SELECT * FROM users WHERE id = ?').get(row.from_user_id) as Record<string, unknown>;
    return formatReview(row, formatUser(fromUserRow));
  });

  const avgRating = reviewRows.length > 0
    ? reviewRows.reduce((sum, r) => sum + (r.rating as number), 0) / reviewRows.length
    : 0;

  res.json({
    success: true,
    data: {
      ...user,
      itemCount,
      reviews,
      avgRating: Math.round(avgRating * 10) / 10,
      reviewCount: reviewRows.length,
    },
  });
});

router.get('/:id/items', (req, res) => {
  const { id } = req.params;
  const { status = 'active', page = '1', pageSize = '20' } = req.query as {
    status?: string;
    page?: string;
    pageSize?: string;
  };

  const pageNum = parseInt(page, 10);
  const pageSizeNum = parseInt(pageSize, 10);
  const offset = (pageNum - 1) * pageSizeNum;

  const countResult = db.prepare(
    'SELECT COUNT(*) as total FROM items WHERE seller_id = ? AND status = ?'
  ).get(id, status) as { total: number };

  const rows = db.prepare(
    `SELECT items.*, categories.name as category_name 
     FROM items JOIN categories ON items.category_id = categories.id 
     WHERE items.seller_id = ? AND items.status = ?
     ORDER BY items.created_at DESC
     LIMIT ? OFFSET ?`
  ).all(id, status, pageSizeNum, offset) as Record<string, unknown>[];

  const sellerRow = db.prepare('SELECT * FROM users WHERE id = ?').get(id) as Record<string, unknown>;
  const seller = formatUser(sellerRow);

  const items = rows.map(row => formatItem(row, seller, row.category_name as string));

  res.json({
    success: true,
    data: {
      items,
      total: countResult.total,
      page: pageNum,
      pageSize: pageSizeNum,
      totalPages: Math.ceil(countResult.total / pageSizeNum),
    },
  });
});

router.put('/profile', authMiddleware, (req: AuthRequest, res) => {
  const userId = req.userId!;
  const { nickname, avatar, bio, phone, location } = req.body;

  const fields: string[] = [];
  const params: unknown[] = [];

  if (nickname !== undefined) {
    fields.push('nickname = ?');
    params.push(nickname);
  }
  if (avatar !== undefined) {
    fields.push('avatar = ?');
    params.push(avatar);
  }
  if (bio !== undefined) {
    fields.push('bio = ?');
    params.push(bio);
  }
  if (phone !== undefined) {
    fields.push('phone = ?');
    params.push(phone);
  }
  if (location !== undefined) {
    fields.push('location = ?');
    params.push(location);
  }

  if (fields.length === 0) {
    res.status(400).json({ success: false, error: '没有需要更新的字段' });
    return;
  }

  params.push(userId);
  db.prepare(`UPDATE users SET ${fields.join(', ')} WHERE id = ?`).run(...params);

  const userRow = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as Record<string, unknown>;
  const user = formatUser(userRow);

  res.json({
    success: true,
    data: user,
  });
});

router.get('/:id/credit', (req, res) => {
  const { id } = req.params;

  const userRow = db.prepare('SELECT credit_score, trade_count FROM users WHERE id = ?').get(id) as { credit_score: number; trade_count: number } | undefined;
  if (!userRow) {
    res.status(404).json({ success: false, error: '用户不存在' });
    return;
  }

  const reviewRows = db.prepare(
    'SELECT rating FROM reviews WHERE to_user_id = ?'
  ).all(id) as { rating: number }[];

  const avgRating = reviewRows.length > 0
    ? reviewRows.reduce((sum, r) => sum + r.rating, 0) / reviewRows.length
    : 0;

  res.json({
    success: true,
    data: {
      creditScore: userRow.credit_score,
      tradeCount: userRow.trade_count,
      reviewCount: reviewRows.length,
      avgRating: Math.round(avgRating * 10) / 10,
    },
  });
});

router.post('/:id/review', authMiddleware, (req: AuthRequest, res) => {
  const fromUserId = req.userId!;
  const { id } = req.params;
  const { orderId, rating, content } = req.body;

  if (!orderId || !rating) {
    res.status(400).json({ success: false, error: '请填写必要信息' });
    return;
  }

  const orderRow = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId) as Record<string, unknown> | undefined;
  if (!orderRow) {
    res.status(404).json({ success: false, error: '订单不存在' });
    return;
  }

  if (orderRow.status !== 'completed') {
    res.status(400).json({ success: false, error: '订单未完成，无法评价' });
    return;
  }

  const isBuyer = orderRow.buyer_id === fromUserId;
  const isSeller = orderRow.seller_id === fromUserId;

  if (!isBuyer && !isSeller) {
    res.status(403).json({ success: false, error: '无权评价此订单' });
    return;
  }

  const toUserId = isBuyer ? orderRow.seller_id : orderRow.buyer_id;
  if (toUserId !== parseInt(id, 10)) {
    res.status(400).json({ success: false, error: '评价对象不匹配' });
    return;
  }

  const existingReview = db.prepare(
    'SELECT id FROM reviews WHERE order_id = ? AND from_user_id = ?'
  ).get(orderId, fromUserId);

  if (existingReview) {
    res.status(400).json({ success: false, error: '已评价过此订单' });
    return;
  }

  const result = db.prepare(
    'INSERT INTO reviews (order_id, from_user_id, to_user_id, rating, content) VALUES (?, ?, ?, ?, ?)'
  ).run(orderId, fromUserId, toUserId, rating, content || '');

  const newReviewId = result.lastInsertRowid as number;
  const row = db.prepare('SELECT * FROM reviews WHERE id = ?').get(newReviewId) as Record<string, unknown>;

  const fromUserRow = db.prepare('SELECT * FROM users WHERE id = ?').get(fromUserId) as Record<string, unknown>;
  const review = formatReview(row, formatUser(fromUserRow));

  res.status(201).json({
    success: true,
    data: review,
  });
});

export default router;
