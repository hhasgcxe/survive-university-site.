import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import db from '../db.js';
import { SECRET, authRequired } from '../middleware/auth.js';

const router = express.Router();

router.post('/register', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: 'Заполните все поля' });
  }
  const existingUser = db.data.users.find(u => u.username === username);
  if (existingUser) {
    return res.status(400).json({ error: 'Такой логин уже занят' });
  }

  const hash = bcrypt.hashSync(password, 10);
  const newUser = {
    id: db.data.users.length > 0 ? Math.max(...db.data.users.map(u => u.id)) + 1 : 1,
    username,
    password_hash: hash,
    role: 'user',
    created_at: new Date().toISOString()
  };
  
  db.data.users.push(newUser);
  await db.write();

  const user = { id: newUser.id, username: newUser.username, role: newUser.role };
  const token = jwt.sign(user, SECRET, { expiresIn: '7d' });
  res.json({ token, user });
});

router.post('/login', (req, res) => {
  const { username, password } = req.body;
  const user = db.data.users.find(u => u.username === username);

  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    return res.status(401).json({ error: 'Неверный логин или пароль' });
  }
  
  const payload = { id: user.id, username: user.username, role: user.role };
  const token = jwt.sign(payload, SECRET, { expiresIn: '7d' });
  res.json({ token, user: payload });
});

router.get('/me', authRequired, (req, res) => {
  const user = db.data.users.find(u => u.id === req.user.id);
  if (!user) return res.status(404).json({ error: 'Пользователь не найден' });
  res.json({ id: user.id, username: user.username, role: user.role });
});

export default router;



