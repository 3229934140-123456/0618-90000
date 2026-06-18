import { Router } from 'express';
import { getDb } from '../db/database.js';
import { authMiddleware, type AuthRequest } from '../middleware/auth.js';
import { formatOrder, formatItem, formatUser, formatCategory } from '../utils/format.js';

const router = Router();
const db = getDb();

router.get('/', authMiddleware, (req: AuthRequest, res) => {
  const userId = req.userId!;
  const { role = 'buyer', status } = req.query as { role?: 'buyer' | 'seller'; status?: string };

  let query = `SELECT orders.* FROM orders WHERE ${role === 'seller' ? 'seller_id' : 'buyer_id'} = ?`;
  const params: unknown[] = [userId];

  if (status) {
    query += ' AND status = ?';
    params.push(status);
  }

  query += ' ORDER BY created_at DESC';

  const rows = db.prepare(query).all(...params) as Record<string, unknown>[];

  const orders = rows.map(row => {
    const itemRow = db.prepare(
      `SELECT items.*, categories.name as category_name 
       FROM items JOIN categories ON items.category_id = categories.id 
       WHERE items.id = ?`
    ).get(row.item_id) as Record<string, unknown>;

    const sellerRow = db.prepare('SELECT * FROM users WHERE id = ?').get(row.seller_id) as Record<string, unknown>;
    const buyerRow = db.prepare('SELECT * FROM users WHERE id = ?').get(row.buyer_id) as Record<string, unknown>;

    const seller = formatUser(sellerRow);
    const buyer = formatUser(buyerRow);
    const item = formatItem(itemRow, seller, itemRow.category_name as string);

    return formatOrder(row, item, buyer, seller);
  });

  res.json({
    success: true,
    data: orders,
  });
});

router.get('/:id', authMiddleware, (req: AuthRequest, res) => {
  const userId = req.userId!;
  const { id } = req.params;

  const row = db.prepare('SELECT * FROM orders WHERE id = ?').get(id) as Record<string, unknown> | undefined;

  if (!row) {
    res.status(404).json({ success: false, error: '订单不存在' });
    return;
  }

  if (row.buyer_id !== userId && row.seller_id !== userId) {
    res.status(403).json({ success: false, error: '无权查看此订单' });
    return;
  }

  const itemRow = db.prepare(
    `SELECT items.*, categories.name as category_name 
     FROM items JOIN categories ON items.category_id = categories.id 
     WHERE items.id = ?`
  ).get(row.item_id) as Record<string, unknown>;

  const sellerRow = db.prepare('SELECT * FROM users WHERE id = ?').get(row.seller_id) as Record<string, unknown>;
  const buyerRow = db.prepare('SELECT * FROM users WHERE id = ?').get(row.buyer_id) as Record<string, unknown>;

  const seller = formatUser(sellerRow);
  const buyer = formatUser(buyerRow);
  const item = formatItem(itemRow, seller, itemRow.category_name as string);
  const order = formatOrder(row, item, buyer, seller);

  res.json({
    success: true,
    data: order,
  });
});

router.post('/', authMiddleware, (req: AuthRequest, res) => {
  const buyerId = req.userId!;
  const { itemId, price, tradeType, meetupLocation, meetupTime, address } = req.body;

  if (!itemId || !price || !tradeType) {
    res.status(400).json({ success: false, error: '请填写必要信息' });
    return;
  }

  const itemRow = db.prepare('SELECT * FROM items WHERE id = ?').get(itemId) as Record<string, unknown> | undefined;
  if (!itemRow) {
    res.status(404).json({ success: false, error: '物品不存在' });
    return;
  }

  if (itemRow.status !== 'active') {
    res.status(400).json({ success: false, error: '物品已售出或已下架' });
    return;
  }

  if (itemRow.seller_id === buyerId) {
    res.status(400).json({ success: false, error: '不能购买自己的物品' });
    return;
  }

  const result = db.prepare(
    `INSERT INTO orders (item_id, buyer_id, seller_id, price, trade_type, 
     meetup_location, meetup_time, address, status) 
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending')`
  ).run(
    itemId,
    buyerId,
    itemRow.seller_id,
    price,
    tradeType,
    meetupLocation || null,
    meetupTime || null,
    address || null
  );

  const newOrderId = result.lastInsertRowid as number;
  const orderRow = db.prepare('SELECT * FROM orders WHERE id = ?').get(newOrderId) as Record<string, unknown>;

  const categoryRow = db.prepare('SELECT name FROM categories WHERE id = ?').get(itemRow.category_id) as { name: string };
  const sellerRow = db.prepare('SELECT * FROM users WHERE id = ?').get(itemRow.seller_id) as Record<string, unknown>;
  const buyerRow = db.prepare('SELECT * FROM users WHERE id = ?').get(buyerId) as Record<string, unknown>;

  const seller = formatUser(sellerRow);
  const buyer = formatUser(buyerRow);
  const item = formatItem(itemRow, seller, categoryRow.name);
  const order = formatOrder(orderRow, item, buyer, seller);

  res.status(201).json({
    success: true,
    data: order,
  });
});

router.put('/:id/status', authMiddleware, (req: AuthRequest, res) => {
  const userId = req.userId!;
  const { id } = req.params;
  const { status, trackingNumber, meetupLocation, meetupTime } = req.body;

  const orderRow = db.prepare('SELECT * FROM orders WHERE id = ?').get(id) as Record<string, unknown> | undefined;
  if (!orderRow) {
    res.status(404).json({ success: false, error: '订单不存在' });
    return;
  }

  const isBuyer = orderRow.buyer_id === userId;
  const isSeller = orderRow.seller_id === userId;

  if (!isBuyer && !isSeller) {
    res.status(403).json({ success: false, error: '无权操作此订单' });
    return;
  }

  const validTransitions: Record<string, { next: string[]; actor: 'buyer' | 'seller' | 'both' }> = {
    pending: { next: ['paid', 'cancelled'], actor: 'buyer' },
    paid: { next: ['shipped', 'refunding'], actor: 'seller' },
    shipped: { next: ['delivered', 'refunding'], actor: 'both' },
    delivered: { next: ['completed', 'refunding'], actor: 'buyer' },
    refunding: { next: ['refunded', 'paid'], actor: 'seller' },
  };

  const currentStatus = orderRow.status as string;
  const transition = validTransitions[currentStatus];

  if (!transition || !transition.next.includes(status)) {
    res.status(400).json({ success: false, error: '无效的状态变更' });
    return;
  }

  if (transition.actor !== 'both') {
    if (transition.actor === 'buyer' && !isBuyer) {
      res.status(403).json({ success: false, error: '无权限执行此操作' });
      return;
    }
    if (transition.actor === 'seller' && !isSeller) {
      res.status(403).json({ success: false, error: '无权限执行此操作' });
      return;
    }
  }

  const updateFields: string[] = ['status = ?'];
  const params: unknown[] = [status];

  if (status === 'paid') {
    updateFields.push('paid_at = ?');
    params.push(new Date().toISOString());
  }
  if (status === 'shipped') {
    updateFields.push('shipped_at = ?');
    params.push(new Date().toISOString());
    if (trackingNumber) {
      updateFields.push('tracking_number = ?');
      params.push(trackingNumber);
    }
  }
  if (status === 'delivered') {
    updateFields.push('delivered_at = ?');
    params.push(new Date().toISOString());
  }
  if (status === 'completed') {
    updateFields.push('completed_at = ?');
    params.push(new Date().toISOString());
    db.prepare("UPDATE items SET status = 'sold' WHERE id = ?").run(orderRow.item_id);
    db.prepare('UPDATE users SET trade_count = trade_count + 1 WHERE id IN (?, ?)').run(orderRow.buyer_id, orderRow.seller_id);
  }
  if (meetupLocation) {
    updateFields.push('meetup_location = ?');
    params.push(meetupLocation);
  }
  if (meetupTime) {
    updateFields.push('meetup_time = ?');
    params.push(meetupTime);
  }

  params.push(id);
  db.prepare(`UPDATE orders SET ${updateFields.join(', ')} WHERE id = ?`).run(...params);

  const updatedRow = db.prepare('SELECT * FROM orders WHERE id = ?').get(id) as Record<string, unknown>;
  const itemRow = db.prepare(
    `SELECT items.*, categories.name as category_name 
     FROM items JOIN categories ON items.category_id = categories.id 
     WHERE items.id = ?`
  ).get(orderRow.item_id) as Record<string, unknown>;

  const sellerRow = db.prepare('SELECT * FROM users WHERE id = ?').get(orderRow.seller_id) as Record<string, unknown>;
  const buyerRow = db.prepare('SELECT * FROM users WHERE id = ?').get(orderRow.buyer_id) as Record<string, unknown>;

  const seller = formatUser(sellerRow);
  const buyer = formatUser(buyerRow);
  const item = formatItem(itemRow, seller, itemRow.category_name as string);
  const order = formatOrder(updatedRow, item, buyer, seller);

  res.json({
    success: true,
    data: order,
  });
});

router.post('/:id/refund', authMiddleware, (req: AuthRequest, res) => {
  const userId = req.userId!;
  const { id } = req.params;

  const orderRow = db.prepare('SELECT * FROM orders WHERE id = ?').get(id) as Record<string, unknown> | undefined;
  if (!orderRow) {
    res.status(404).json({ success: false, error: '订单不存在' });
    return;
  }

  if (orderRow.buyer_id !== userId) {
    res.status(403).json({ success: false, error: '只有买家可以申请退款' });
    return;
  }

  if (!['paid', 'shipped', 'delivered'].includes(orderRow.status as string)) {
    res.status(400).json({ success: false, error: '当前状态不支持退款申请' });
    return;
  }

  db.prepare("UPDATE orders SET status = 'refunding' WHERE id = ?").run(id);

  const updatedRow = db.prepare('SELECT * FROM orders WHERE id = ?').get(id) as Record<string, unknown>;
  const itemRow = db.prepare(
    `SELECT items.*, categories.name as category_name 
     FROM items JOIN categories ON items.category_id = categories.id 
     WHERE items.id = ?`
  ).get(orderRow.item_id) as Record<string, unknown>;

  const sellerRow = db.prepare('SELECT * FROM users WHERE id = ?').get(orderRow.seller_id) as Record<string, unknown>;
  const buyerRow = db.prepare('SELECT * FROM users WHERE id = ?').get(orderRow.buyer_id) as Record<string, unknown>;

  const seller = formatUser(sellerRow);
  const buyer = formatUser(buyerRow);
  const item = formatItem(itemRow, seller, itemRow.category_name as string);
  const order = formatOrder(updatedRow, item, buyer, seller);

  res.json({
    success: true,
    data: order,
    message: '退款申请已提交，等待卖家处理',
  });
});

export default router;
