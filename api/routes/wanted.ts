import { Router } from 'express';
import { getDb } from '../db/database.js';
import { authMiddleware, optionalAuthMiddleware, type AuthRequest } from '../middleware/auth.js';
import { formatWanted, formatUser, formatCategory } from '../utils/format.js';

const router = Router();
const db = getDb();

router.get('/', optionalAuthMiddleware, (req, res) => {
  const { categoryId, keyword, page = '1', pageSize = '20' } = req.query as {
    categoryId?: string;
    keyword?: string;
    page?: string;
    pageSize?: string;
  };

  const pageNum = parseInt(page, 10);
  const pageSizeNum = parseInt(pageSize, 10);
  const offset = (pageNum - 1) * pageSizeNum;

  const conditions: string[] = ["status = 'active'"];
  const params: unknown[] = [];

  if (categoryId) {
    conditions.push('category_id = ?');
    params.push(categoryId);
  }

  if (keyword) {
    conditions.push('(title LIKE ? OR description LIKE ?)');
    params.push(`%${keyword}%`, `%${keyword}%`);
  }

  const whereClause = `WHERE ${conditions.join(' AND ')}`;

  const countResult = db.prepare(
    `SELECT COUNT(*) as total FROM wanted ${whereClause}`
  ).get(...params) as { total: number };

  const rows = db.prepare(
    `SELECT wanted.*, categories.name as category_name 
     FROM wanted JOIN categories ON wanted.category_id = categories.id 
     ${whereClause}
     ORDER BY created_at DESC
     LIMIT ? OFFSET ?`
  ).all(...params, pageSizeNum, offset) as Record<string, unknown>[];

  const wantedList = rows.map(row => {
    const userRow = db.prepare('SELECT * FROM users WHERE id = ?').get(row.user_id) as Record<string, unknown>;
    const user = formatUser(userRow);
    return formatWanted(row, user, row.category_name as string);
  });

  res.json({
    success: true,
    data: {
      items: wantedList,
      total: countResult.total,
      page: pageNum,
      pageSize: pageSizeNum,
      totalPages: Math.ceil(countResult.total / pageSizeNum),
    },
  });
});

router.get('/:id', optionalAuthMiddleware, (req, res) => {
  const { id } = req.params;

  const row = db.prepare(
    `SELECT wanted.*, categories.name as category_name 
     FROM wanted JOIN categories ON wanted.category_id = categories.id 
     WHERE wanted.id = ?`
  ).get(id) as Record<string, unknown> | undefined;

  if (!row) {
    res.status(404).json({ success: false, error: '求购信息不存在' });
    return;
  }

  const userRow = db.prepare('SELECT * FROM users WHERE id = ?').get(row.user_id) as Record<string, unknown>;
  const user = formatUser(userRow);
  const wanted = formatWanted(row, user, row.category_name as string);

  res.json({
    success: true,
    data: wanted,
  });
});

router.post('/', authMiddleware, (req: AuthRequest, res) => {
  const userId = req.userId!;
  const { title, description, categoryId, budget, location } = req.body;

  if (!title || !categoryId) {
    res.status(400).json({ success: false, error: '请填写必要信息' });
    return;
  }

  const result = db.prepare(
    `INSERT INTO wanted (user_id, title, description, category_id, budget, location) 
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(
    userId,
    title,
    description || '',
    categoryId,
    budget || 0,
    location || ''
  );

  const newId = result.lastInsertRowid as number;
  const row = db.prepare(
    `SELECT wanted.*, categories.name as category_name 
     FROM wanted JOIN categories ON wanted.category_id = categories.id 
     WHERE wanted.id = ?`
  ).get(newId) as Record<string, unknown>;

  const userRow = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as Record<string, unknown>;
  const user = formatUser(userRow);
  const wanted = formatWanted(row, user, row.category_name as string);

  res.status(201).json({
    success: true,
    data: wanted,
  });
});

router.put('/:id', authMiddleware, (req: AuthRequest, res) => {
  const userId = req.userId!;
  const { id } = req.params;

  const existing = db.prepare('SELECT user_id FROM wanted WHERE id = ?').get(id) as { user_id: number } | undefined;
  if (!existing) {
    res.status(404).json({ success: false, error: '求购信息不存在' });
    return;
  }

  if (existing.user_id !== userId) {
    res.status(403).json({ success: false, error: '无权修改此求购信息' });
    return;
  }

  const { title, description, categoryId, budget, location, status } = req.body;

  const fields: string[] = [];
  const params: unknown[] = [];

  if (title !== undefined) {
    fields.push('title = ?');
    params.push(title);
  }
  if (description !== undefined) {
    fields.push('description = ?');
    params.push(description);
  }
  if (categoryId !== undefined) {
    fields.push('category_id = ?');
    params.push(categoryId);
  }
  if (budget !== undefined) {
    fields.push('budget = ?');
    params.push(budget);
  }
  if (location !== undefined) {
    fields.push('location = ?');
    params.push(location);
  }
  if (status !== undefined) {
    fields.push('status = ?');
    params.push(status);
  }

  if (fields.length === 0) {
    res.status(400).json({ success: false, error: '没有需要更新的字段' });
    return;
  }

  params.push(id);
  db.prepare(`UPDATE wanted SET ${fields.join(', ')} WHERE id = ?`).run(...params);

  const row = db.prepare(
    `SELECT wanted.*, categories.name as category_name 
     FROM wanted JOIN categories ON wanted.category_id = categories.id 
     WHERE wanted.id = ?`
  ).get(id) as Record<string, unknown>;

  const userRow = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as Record<string, unknown>;
  const user = formatUser(userRow);
  const wanted = formatWanted(row, user, row.category_name as string);

  res.json({
    success: true,
    data: wanted,
  });
});

router.delete('/:id', authMiddleware, (req: AuthRequest, res) => {
  const userId = req.userId!;
  const { id } = req.params;

  const existing = db.prepare('SELECT user_id FROM wanted WHERE id = ?').get(id) as { user_id: number } | undefined;
  if (!existing) {
    res.status(404).json({ success: false, error: '求购信息不存在' });
    return;
  }

  if (existing.user_id !== userId) {
    res.status(403).json({ success: false, error: '无权删除此求购信息' });
    return;
  }

  db.prepare('DELETE FROM wanted WHERE id = ?').run(id);

  res.json({
    success: true,
    message: '删除成功',
  });
});

export default router;
