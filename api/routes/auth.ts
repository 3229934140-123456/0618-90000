import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { getDb } from '../db/database.js';
import { generateToken, type AuthRequest } from '../middleware/auth.js';
import { formatUser } from '../utils/format.js';

const router = Router();
const db = getDb();

router.post('/register', (req, res) => {
  const { username, password, nickname } = req.body;

  if (!username || !password || !nickname) {
    res.status(400).json({ success: false, error: '请填写完整信息' });
    return;
  }

  const existingUser = db.prepare('SELECT id FROM users WHERE username = ?').get(username);
  if (existingUser) {
    res.status(400).json({ success: false, error: '用户名已存在' });
    return;
  }

  const hashedPassword = bcrypt.hashSync(password, 10);
  const avatar = `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`;

  const result = db.prepare(
    'INSERT INTO users (username, password, nickname, avatar) VALUES (?, ?, ?, ?)'
  ).run(username, hashedPassword, nickname, avatar);

  const userRow = db.prepare('SELECT * FROM users WHERE id = ?').get(result.lastInsertRowid) as Record<string, unknown>;
  const user = formatUser(userRow);
  const token = generateToken(user.id, user.username);

  res.json({
    success: true,
    data: {
      user,
      token,
    },
  });
});

router.post('/login', (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    res.status(400).json({ success: false, error: '请输入用户名和密码' });
    return;
  }

  const userRow = db.prepare('SELECT * FROM users WHERE username = ?').get(username) as Record<string, unknown> | undefined;
  if (!userRow) {
    res.status(401).json({ success: false, error: '用户名或密码错误' });
    return;
  }

  const isValidPassword = bcrypt.compareSync(password, userRow.password as string);
  if (!isValidPassword) {
    res.status(401).json({ success: false, error: '用户名或密码错误' });
    return;
  }

  const user = formatUser(userRow);
  const token = generateToken(user.id, user.username);

  res.json({
    success: true,
    data: {
      user,
      token,
    },
  });
});

router.get('/me', (req: AuthRequest, res) => {
  if (!req.userId) {
    res.status(401).json({ success: false, error: '未登录' });
    return;
  }

  const userRow = db.prepare('SELECT * FROM users WHERE id = ?').get(req.userId) as Record<string, unknown> | undefined;
  if (!userRow) {
    res.status(404).json({ success: false, error: '用户不存在' });
    return;
  }

  const user = formatUser(userRow);
  res.json({
    success: true,
    data: user,
  });
});

export default router;
