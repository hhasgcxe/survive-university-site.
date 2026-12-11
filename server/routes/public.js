import express from 'express';
import db from '../db.js';

const router = express.Router();

router.get('/project', (req, res) => {
  const developers = db.data.developers;
  const stages = [...db.data.stages].sort((a, b) => a.number - b.number);
  const sections = db.data.sections;
  
  const files = db.data.files
    .map(f => ({ id: f.id, section_id: f.section_id, title: f.title, uploaded_at: f.uploaded_at }))
    .sort((a, b) => b.id - a.id);

  const entries = db.data.entries
    .sort((a, b) => new Date(a.entry_date) - new Date(b.entry_date));

  const gallery = db.data.gallery
    .map(i => ({ id: i.id, filename: i.filename, caption: i.caption, mimetype: i.mimetype }));

  res.json({
    name: 'Выживи в универе',
    purpose: 'Интерактивная визуальная новелла о студенческих буднях. Вам предстоит пройти новый семестр, закрыть академические хвосты, разобраться с рейтингом и постараться не вылететь. Каждое решение влияет на сюжет.',
    about: '«Выживи в универе» – это визуальная новелла, в которой упор сделан на историю и последствия решений игрока. Главный герой начинает новый семестр, но вместо спокойной учебы сталкивается с необходимостью закрывать долги, разбираться в хитрой системе рейтинга и решать личные проблемы. В игре реализована система ветвления сюжета, где итог зависит от совокупности всех принятых вами решений, а не только от последнего клика перед финалом. Кроме того, в новелле присутствует счётчик жизней, которые списываются при неудачных исходах, а также возможность сохранять прогресс в несколько независимых слотов.',
    technologies: [
      'Frontend сайта: HTML5, CSS3, JavaScript (fetch API)',
      'Backend сайта: Node.js + Express',
      'База данных: lowdb (JSON)',
      'Авторизация: JWT + bcrypt',
      'Система контроля версий: Git / GitHub'
    ],
    developers,
    stages,
    sections,
    files,
    entries,
    gallery
  });
});

router.get('/gallery/image/:id', (req, res) => {
  const image = db.data.gallery.find(i => i.id === parseInt(req.params.id));
  if (!image) return res.status(404).send('Not found');
  
  const buffer = Buffer.from(image.data, 'base64');
  res.setHeader('Content-Type', image.mimetype);
  res.send(buffer);
});

router.get('/files/download/:id', (req, res) => {
  const file = db.data.files.find(f => f.id === parseInt(req.params.id));
  if (!file) {
    return res.status(404).json({ error: 'Файл не найден' });
  }
  
  const buffer = Buffer.from(file.data, 'base64');
  res.setHeader('Content-Disposition', 'attachment; filename="' + encodeURIComponent(file.filename) + '"');
  res.setHeader('Content-Type', file.mimetype);
  res.send(buffer);
});

export default router;