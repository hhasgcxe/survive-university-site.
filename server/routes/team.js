import express from 'express';
import multer from 'multer';
import db from '../db.js';
import { teamMemberRequired } from '../middleware/auth.js';

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

router.use(teamMemberRequired);

function canEditSection(userRole, sectionId) {
  if (userRole === 'admin' || userRole === 'pm') return true;
  
  const roleMap = {
    1: 'analyst',
    2: 'designer',
    3: 'developer',
    4: 'tester'
  };
  
  return roleMap[sectionId] === userRole;
}

router.get('/my-sections', (req, res) => {
  if (req.user.role === 'admin' || req.user.role === 'pm') {
    return res.json(db.data.sections);
  }
  
  const roleMap = { 'analyst': 1, 'designer': 2, 'developer': 3, 'tester': 4 };
  const allowedId = roleMap[req.user.role];
  const filtered = db.data.sections.filter(s => s.id === allowedId);
  res.json(filtered);
});

router.post('/files', upload.single('file'), async (req, res) => {
  const { section_id, title } = req.body;
  const secId = parseInt(section_id);
  
  if (!req.file || !secId || !title) {
    return res.status(400).json({ error: 'Выберите файл, укажите раздел и название' });
  }

  if (!canEditSection(req.user.role, secId)) {
    return res.status(403).json({ error: 'У вас нет прав на редактирование этого раздела' });
  }

  const fileData = req.file.buffer.toString('base64');
  const newFile = {
    id: db.data.files.length > 0 ? Math.max(...db.data.files.map(f => f.id)) + 1 : 1,
    section_id: secId,
    title,
    filename: req.file.originalname,
    mimetype: req.file.mimetype,
    data: fileData,
    uploaded_at: new Date().toISOString()
  };
  
  db.data.files.push(newFile);
  await db.write();
  res.json({ ok: true });
});

router.delete('/files/:id', async (req, res) => {
  const file = db.data.files.find(f => f.id === parseInt(req.params.id));
  if (!file) return res.status(404).json({ error: 'Файл не найден' });
  
  if (!canEditSection(req.user.role, file.section_id)) {
    return res.status(403).json({ error: 'У вас нет прав на редактирование этого раздела' });
  }

  db.data.files = db.data.files.filter(f => f.id !== file.id);
  await db.write();
  res.json({ ok: true });
});

router.post('/entries', async (req, res) => {
  const { section_id, text, entry_date } = req.body;
  const secId = parseInt(section_id);
  
  if (!secId || !text || !entry_date) {
    return res.status(400).json({ error: 'Заполните текст и дату' });
  }

  if (!canEditSection(req.user.role, secId)) {
    return res.status(403).json({ error: 'У вас нет прав на редактирование этого раздела' });
  }

  const newEntry = {
    id: db.data.entries.length > 0 ? Math.max(...db.data.entries.map(e => e.id)) + 1 : 1,
    section_id: secId,
    author: req.user.username,
    text,
    entry_date,
    created_at: new Date().toISOString()
  };
  
  db.data.entries.push(newEntry);
  await db.write();
  res.json({ ok: true });
});

// Новый маршрут для редактирования записи
router.put('/entries/:id', async (req, res) => {
  const entry = db.data.entries.find(e => e.id === parseInt(req.params.id));
  if (!entry) return res.status(404).json({ error: 'Запись не найдена' });

  if (!canEditSection(req.user.role, entry.section_id)) {
    return res.status(403).json({ error: 'У вас нет прав на редактирование этого раздела' });
  }

  const { text, entry_date } = req.body;
  if (text) entry.text = text;
  if (entry_date) entry.entry_date = entry_date;
  
  await db.write();
  res.json({ ok: true });
});

router.delete('/entries/:id', async (req, res) => {
  const entry = db.data.entries.find(e => e.id === parseInt(req.params.id));
  if (!entry) return res.status(404).json({ error: 'Запись не найдена' });
  
  if (!canEditSection(req.user.role, entry.section_id)) {
    return res.status(403).json({ error: 'У вас нет прав на редактирование этого раздела' });
  }

  db.data.entries = db.data.entries.filter(e => e.id !== entry.id);
  await db.write();
  res.json({ ok: true });
});

router.get('/content/:sectionId', (req, res) => {
  const secId = parseInt(req.params.sectionId);
  if (!canEditSection(req.user.role, secId)) {
    return res.status(403).json({ error: 'Доступ запрещен' });
  }
  
  const files = db.data.files.filter(f => f.section_id === secId);
  const entries = db.data.entries.filter(e => e.section_id === secId).sort((a, b) => new Date(a.entry_date) - new Date(b.entry_date));
  res.json({ files, entries });
});

export default router;


