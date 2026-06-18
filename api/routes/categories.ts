import { Router } from 'express';
import { getDb } from '../db/database.js';
import { formatCategory } from '../utils/format.js';

const router = Router();
const db = getDb();

router.get('/', (_req, res) => {
  const rows = db.prepare('SELECT * FROM categories ORDER BY id').all() as Record<string, unknown>[];
  const categories = rows.map(row => formatCategory(row));

  res.json({
    success: true,
    data: categories,
  });
});

router.get('/:id', (req, res) => {
  const { id } = req.params;
  const row = db.prepare('SELECT * FROM categories WHERE id = ?').get(id) as Record<string, unknown> | undefined;

  if (!row) {
    res.status(404).json({ success: false, error: '分类不存在' });
    return;
  }

  res.json({
    success: true,
    data: formatCategory(row),
  });
});

export default router;
