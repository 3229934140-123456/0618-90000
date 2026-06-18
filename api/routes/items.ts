import { Router } from 'express';
import { getDb } from '../db/database.js';
import { authMiddleware, optionalAuthMiddleware, type AuthRequest } from '../middleware/auth.js';
import { formatItem, formatUser, formatCategory, calculateDistance } from '../utils/format.js';
import type { ItemListParams } from '../../shared/types.js';

const router = Router();
const db = getDb();

router.get('/', optionalAuthMiddleware, (req: AuthRequest, res) => {
  const {
    categoryId,
    keyword,
    minPrice,
    maxPrice,
    condition,
    tradeType,
    distance,
    sortBy = 'latest',
    page = '1',
    pageSize = '20',
    lat,
    lng,
  } = req.query as Record<string, string | undefined>;

  const pageNum = parseInt(page as string, 10);
  const pageSizeNum = parseInt(pageSize as string, 10);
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

  if (minPrice) {
    conditions.push('price >= ?');
    params.push(minPrice);
  }

  if (maxPrice) {
    conditions.push('price <= ?');
    params.push(maxPrice);
  }

  if (condition) {
    conditions.push('condition = ?');
    params.push(condition);
  }

  if (tradeType && tradeType !== 'both') {
    conditions.push('(trade_type = ? OR trade_type = ?)');
    params.push(tradeType, 'both');
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  let orderBy = 'created_at DESC';
  if (sortBy === 'price-asc') {
    orderBy = 'price ASC';
  } else if (sortBy === 'price-desc') {
    orderBy = 'price DESC';
  } else if (sortBy === 'distance' && lat && lng) {
    orderBy = 'distance ASC';
  }

  let selectSql = `SELECT items.*, categories.name as category_name`;
  let fromSql = `FROM items JOIN categories ON items.category_id = categories.id ${whereClause}`;

  if (sortBy === 'distance' && lat && lng) {
    const userLat = parseFloat(lat as string);
    const userLng = parseFloat(lng as string);
    
    if (distance) {
      const distanceKm = parseFloat(distance as string);
      const distCondition = `(6371 * acos(cos(radians(?)) * cos(radians(latitude)) * cos(radians(longitude) - radians(?)) + sin(radians(?)) * sin(radians(latitude)))) <= ?`;
      
      if (whereClause) {
        fromSql = `FROM items JOIN categories ON items.category_id = categories.id ${whereClause} AND ${distCondition}`;
      } else {
        fromSql = `FROM items JOIN categories ON items.category_id = categories.id WHERE ${distCondition}`;
      }
      params.push(userLat, userLng, userLat, distanceKm);
    }

    selectSql += `, (6371 * acos(cos(radians(${userLat})) * cos(radians(latitude)) * cos(radians(longitude) - radians(${userLng})) + sin(radians(${userLat})) * sin(radians(latitude)))) as distance`;
  }

  const countSql = `SELECT COUNT(*) as total ${fromSql}`;
  const countResult = db.prepare(countSql).get(...params) as { total: number };

  const querySql = `${selectSql} ${fromSql} ORDER BY ${orderBy} LIMIT ? OFFSET ?`;
  const rows = db.prepare(querySql).all(...params, pageSizeNum, offset) as Record<string, unknown>[];

  const items = rows.map(row => {
    const sellerRow = db.prepare('SELECT * FROM users WHERE id = ?').get(row.seller_id) as Record<string, unknown>;
    const seller = formatUser(sellerRow);
    const item = formatItem(row, seller, row.category_name as string, row.distance as number);
    return item;
  });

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

router.get('/:id', optionalAuthMiddleware, (req: AuthRequest, res) => {
  const { id } = req.params;

  const row = db.prepare(
    `SELECT items.*, categories.name as category_name 
     FROM items JOIN categories ON items.category_id = categories.id 
     WHERE items.id = ?`
  ).get(id) as Record<string, unknown> | undefined;

  if (!row) {
    res.status(404).json({ success: false, error: '物品不存在' });
    return;
  }

  db.prepare('UPDATE items SET view_count = view_count + 1 WHERE id = ?').run(id);

  const sellerRow = db.prepare('SELECT * FROM users WHERE id = ?').get(row.seller_id) as Record<string, unknown>;
  const seller = formatUser(sellerRow);

  const item = formatItem(row, seller, row.category_name as string);

  let isFavorited = false;
  if (req.userId) {
    const favRow = db.prepare(
      'SELECT id FROM favorites WHERE user_id = ? AND item_id = ?'
    ).get(req.userId, id);
    isFavorited = !!favRow;
  }

  res.json({
    success: true,
    data: {
      ...item,
      isFavorited,
    },
  });
});

router.post('/', authMiddleware, (req: AuthRequest, res) => {
  const {
    title,
    description,
    price,
    originalPrice,
    condition,
    categoryId,
    images,
    tradeType,
    location,
    latitude,
    longitude,
  } = req.body;

  if (!title || !price || !condition || !categoryId || !images || !tradeType) {
    res.status(400).json({ success: false, error: '请填写必要信息' });
    return;
  }

  const result = db.prepare(
    `INSERT INTO items (title, description, price, original_price, condition, category_id, 
     images, seller_id, trade_type, location, latitude, longitude) 
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    title,
    description || '',
    price,
    originalPrice || null,
    condition,
    categoryId,
    JSON.stringify(images),
    req.userId,
    tradeType,
    location || '',
    latitude || null,
    longitude || null
  );

  const newItemId = result.lastInsertRowid as number;
  const row = db.prepare(
    `SELECT items.*, categories.name as category_name 
     FROM items JOIN categories ON items.category_id = categories.id 
     WHERE items.id = ?`
  ).get(newItemId) as Record<string, unknown>;

  const sellerRow = db.prepare('SELECT * FROM users WHERE id = ?').get(req.userId) as Record<string, unknown>;
  const seller = formatUser(sellerRow);
  const item = formatItem(row, seller, row.category_name as string);

  res.status(201).json({
    success: true,
    data: item,
  });
});

router.put('/:id', authMiddleware, (req: AuthRequest, res) => {
  const { id } = req.params;

  const existingItem = db.prepare('SELECT seller_id FROM items WHERE id = ?').get(id) as { seller_id: number } | undefined;
  if (!existingItem) {
    res.status(404).json({ success: false, error: '物品不存在' });
    return;
  }

  if (existingItem.seller_id !== req.userId) {
    res.status(403).json({ success: false, error: '无权修改此物品' });
    return;
  }

  const {
    title,
    description,
    price,
    originalPrice,
    condition,
    categoryId,
    images,
    tradeType,
    location,
    status,
  } = req.body;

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
  if (price !== undefined) {
    fields.push('price = ?');
    params.push(price);
  }
  if (originalPrice !== undefined) {
    fields.push('original_price = ?');
    params.push(originalPrice);
  }
  if (condition !== undefined) {
    fields.push('condition = ?');
    params.push(condition);
  }
  if (categoryId !== undefined) {
    fields.push('category_id = ?');
    params.push(categoryId);
  }
  if (images !== undefined) {
    fields.push('images = ?');
    params.push(JSON.stringify(images));
  }
  if (tradeType !== undefined) {
    fields.push('trade_type = ?');
    params.push(tradeType);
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
  db.prepare(`UPDATE items SET ${fields.join(', ')} WHERE id = ?`).run(...params);

  const updatedRow = db.prepare(
    `SELECT items.*, categories.name as category_name 
     FROM items JOIN categories ON items.category_id = categories.id 
     WHERE items.id = ?`
  ).get(id) as Record<string, unknown>;

  const sellerRow = db.prepare('SELECT * FROM users WHERE id = ?').get(existingItem.seller_id) as Record<string, unknown>;
  const seller = formatUser(sellerRow);
  const item = formatItem(updatedRow, seller, updatedRow.category_name as string);

  res.json({
    success: true,
    data: item,
  });
});

router.delete('/:id', authMiddleware, (req: AuthRequest, res) => {
  const { id } = req.params;

  const existingItem = db.prepare('SELECT seller_id FROM items WHERE id = ?').get(id) as { seller_id: number } | undefined;
  if (!existingItem) {
    res.status(404).json({ success: false, error: '物品不存在' });
    return;
  }

  if (existingItem.seller_id !== req.userId) {
    res.status(403).json({ success: false, error: '无权删除此物品' });
    return;
  }

  db.prepare('DELETE FROM items WHERE id = ?').run(id);

  res.json({
    success: true,
    message: '删除成功',
  });
});

router.post('/:id/favorite', authMiddleware, (req: AuthRequest, res) => {
  const { id } = req.params;
  const userId = req.userId!;

  const item = db.prepare('SELECT id FROM items WHERE id = ?').get(id);
  if (!item) {
    res.status(404).json({ success: false, error: '物品不存在' });
    return;
  }

  const existingFav = db.prepare(
    'SELECT id FROM favorites WHERE user_id = ? AND item_id = ?'
  ).get(userId, id);

  if (existingFav) {
    db.prepare('DELETE FROM favorites WHERE user_id = ? AND item_id = ?').run(userId, id);
    res.json({ success: true, data: { isFavorited: false } });
  } else {
    db.prepare('INSERT INTO favorites (user_id, item_id) VALUES (?, ?)').run(userId, id);
    res.json({ success: true, data: { isFavorited: true } });
  }
});

router.get('/favorites/list', authMiddleware, (req: AuthRequest, res) => {
  const userId = req.userId!;
  const { page = '1', pageSize = '20' } = req.query;

  const pageNum = parseInt(page as string, 10);
  const pageSizeNum = parseInt(pageSize as string, 10);
  const offset = (pageNum - 1) * pageSizeNum;

  const countResult = db.prepare(
    'SELECT COUNT(*) as total FROM favorites WHERE user_id = ?'
  ).get(userId) as { total: number };

  const rows = db.prepare(
    `SELECT items.*, categories.name as category_name
     FROM favorites 
     JOIN items ON favorites.item_id = items.id
     JOIN categories ON items.category_id = categories.id
     WHERE favorites.user_id = ?
     ORDER BY favorites.created_at DESC
     LIMIT ? OFFSET ?`
  ).all(userId, pageSizeNum, offset) as Record<string, unknown>[];

  const items = rows.map(row => {
    const sellerRow = db.prepare('SELECT * FROM users WHERE id = ?').get(row.seller_id) as Record<string, unknown>;
    const seller = formatUser(sellerRow);
    return formatItem(row, seller, row.category_name as string);
  });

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

export default router;
