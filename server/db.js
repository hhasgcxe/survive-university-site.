import { JSONFilePreset } from 'lowdb/node';
import bcrypt from 'bcryptjs';

const defaultData = {
  users: [],
  developers: [],
  stages: [],
  visits: [],
  anchor_visits: [],
  sections: [],
  files: [],
  gallery: [],
  entries: []
};

const db = await JSONFilePreset('database.json', defaultData);

if (db.data.users.length === 0) {
  const hash = bcrypt.hashSync('admin123', 10);
  db.data.users.push({
    id: 1,
    username: 'admin',
    password_hash: hash,
    role: 'admin',
    created_at: new Date().toISOString()
  });
}

if (db.data.sections.length === 0) {
  const sectionNames = ['Аналитика', 'Проектировка', 'Разработка', 'Тестирование'];
  sectionNames.forEach((name, index) => {
    db.data.sections.push({ id: index + 1, name });
  });
}

if (db.data.stages.length === 0) {
  const initialStages = [
    { number: 1, title: 'Формирование идеи и требований', status: 'planned', description: 'Описание предметной области, анализ аналогов, спецификация требований.' },
    { number: 2, title: 'Проектирование приложения', status: 'planned', description: 'Проектирование архитектуры, схемы БД, макетов интерфейса.' },
    { number: 3, title: 'Разработка основной функциональности', status: 'planned', description: 'Реализация сюжета, диалогов, разветвлений, счётчика жизней.' },
    { number: 4, title: 'Добавление дополнительных возможностей', status: 'planned', description: 'Музыка, звуки, настройки, дополнительные концовки.' },
    { number: 5, title: 'Тестирование', status: 'planned', description: 'Функциональное, нефункциональное и приёмочное тестирование.' },
    { number: 6, title: 'Развертывание приложения', status: 'planned', description: 'Публикация финального билда игры.' }
  ];
  initialStages.forEach((s, index) => {
    db.data.stages.push({ id: index + 1, ...s });
  });
}

await db.write();

export default db;


