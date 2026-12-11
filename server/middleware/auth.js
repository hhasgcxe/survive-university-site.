import jwt from 'jsonwebtoken';

const SECRET = process.env.JWT_SECRET || 'dev_secret';

export function authRequired(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Не авторизован' });
  try {
    req.user = jwt.verify(token, SECRET);
    next();
  } catch {
    return res.status(401).json({ error: 'Неверный токен' });
  }
}

export function adminRequired(req, res, next) {
  authRequired(req, res, () => {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Доступ только для администратора' });
    }
    next();
  });
}

export function adminOrPmRequired(req, res, next) {
  authRequired(req, res, () => {
    if (req.user.role !== 'admin' && req.user.role !== 'pm') {
      return res.status(403).json({ error: 'Доступ только для администратора или проект-менеджера' });
    }
    next();
  });
}

export function teamMemberRequired(req, res, next) {
  authRequired(req, res, () => {
    const allowedRoles = ['admin', 'pm', 'analyst', 'designer', 'developer', 'tester'];
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Доступ только для участников команды' });
    }
    next();
  });
}

export { SECRET };



