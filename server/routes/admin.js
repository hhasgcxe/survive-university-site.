import express from 'express';
import multer from 'multer';
import db from '../db.js';
import { adminRequired, adminOrPmRequired } from '../middleware/auth.js';

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

router.get('/users', adminRequired, (req, res) => {
  const users = db.data.users.map(u => ({
    id: u.id,
    username: u.username,
    role: u.role,
    created_at: u.created_at
  }));
  res.json(users);
});

router.put('/users/:id/role', adminRequired, async (req, res) => {
  const { role } = req.body;
  const allowedRoles = ['user', 'pm', 'analyst', 'designer', 'developer', 'tester', 'admin'];
  if (!allowedRoles.includes(role)) {
    return res.status(400).json({ error: 'Неверная роль' });
  }
  const user = db.data.users.find(u => u.id === parseInt(req.params.id));
  if (user) {
    user.role = role;
    await db.write();
  }
  res.json({ ok: true });
});

router.delete('/users/:id', adminRequired, async (req, res) => {
  db.data.users = db.data.users.filter(u => u.id !== parseInt(req.params.id));
  await db.write();
  res.json({ ok: true });
});

router.get('/developers', adminRequired, (req, res) => {
  res.json(db.data.developers);
});

router.post('/developers', adminRequired, async (req, res) => {
  const { last_name, first_name, group_name, role } = req.body;
  const newDev = {
    id: db.data.developers.length > 0 ? Math.max(...db.data.developers.map(d => d.id)) + 1 : 1,
    last_name, first_name, group_name, role
  };
  db.data.developers.push(newDev);
  await db.write();
  res.json({ id: newDev.id });
});

router.delete('/developers/:id', adminRequired, async (req, res) => {
  db.data.developers = db.data.developers.filter(d => d.id !== parseInt(req.params.id));
  await db.write();
  res.json({ ok: true });
});

router.get('/stages', adminOrPmRequired, (req, res) => {
  const stages = [...db.data.stages].sort((a, b) => a.number - b.number);
  res.json(stages);
});

router.put('/stages/:id', adminOrPmRequired, async (req, res) => {
  const { title, status, description, number } = req.body;
  const stage = db.data.stages.find(s => s.id === parseInt(req.params.id));
  if (stage) {
    stage.title = title;
    stage.status = status;
    stage.description = description;
    stage.number = number;
    await db.write();
  }
  res.json({ ok: true });
});

// Галерея (Только админ). Добавлено поле caption.
router.post('/gallery', adminRequired, upload.single('image'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Выберите изображение' });
  
  const imageData = req.file.buffer.toString('base64');
  const newImage = {
    id: db.data.gallery.length > 0 ? Math.max(...db.data.gallery.map(i => i.id)) + 1 : 1,
    filename: req.file.originalname,
    caption: req.body.caption || '',
    mimetype: req.file.mimetype,
    data: imageData,
    uploaded_at: new Date().toISOString()
  };
  
  db.data.gallery.push(newImage);
  await db.write();
  res.json({ ok: true });
});

router.get('/gallery', adminRequired, (req, res) => {
  res.json(db.data.gallery.map(i => ({ id: i.id, filename: i.filename, caption: i.caption })));
});

router.delete('/gallery/:id', adminRequired, async (req, res) => {
  db.data.gallery = db.data.gallery.filter(i => i.id !== parseInt(req.params.id));
  await db.write();
  res.json({ ok: true });
});

export default router;

