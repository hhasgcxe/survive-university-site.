import express from 'express';
import db from '../db.js';
import { adminRequired } from '../middleware/auth.js';

const router = express.Router();

router.post('/visit', async (req, res) => {
  const { path } = req.body;
  db.data.visits.push({ path: path || '/', visited_at: new Date().toISOString() });
  await db.write();
  res.json({ ok: true });
});

router.post('/anchor', async (req, res) => {
  const { anchor } = req.body;
  if (anchor) {
    db.data.anchor_visits.push({ anchor, visited_at: new Date().toISOString() });
    await db.write();
  }
  res.json({ ok: true });
});

router.get('/summary', adminRequired, (req, res) => {
  const totalUsers = db.data.users.length;
  const totalVisits = db.data.visits.length;

  const visitsByDayMap = {};
  db.data.visits.forEach(v => {
    const day = v.visited_at.split('T')[0];
    visitsByDayMap[day] = (visitsByDayMap[day] || 0) + 1;
  });
  const visitsByDay = Object.entries(visitsByDayMap)
    .map(([day, count]) => ({ day, count }))
    .sort((a, b) => b.day.localeCompare(a.day))
    .slice(0, 14);

  const visitsByPathMap = {};
  db.data.visits.forEach(v => {
    visitsByPathMap[v.path] = (visitsByPathMap[v.path] || 0) + 1;
  });
  const visitsByPath = Object.entries(visitsByPathMap)
    .map(([path, count]) => ({ path, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  const visitsByAnchorMap = {};
  db.data.anchor_visits.forEach(v => {
    visitsByAnchorMap[v.anchor] = (visitsByAnchorMap[v.anchor] || 0) + 1;
  });
  const visitsByAnchor = Object.entries(visitsByAnchorMap)
    .map(([anchor, count]) => ({ anchor, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  res.json({ totalUsers, totalVisits, visitsByDay, visitsByPath, visitsByAnchor });
});

export default router;

