// Скрипт заполнения базы данных начальными данными для демонстрации проекта.
// Запуск: npm run seed
require('dotenv').config();
const mongoose = require('mongoose');
const env = require('../config/env');

const User = require('../models/User');
const Category = require('../models/Category');
const Event = require('../models/Event');

const run = async () => {
  await mongoose.connect(env.mongoUri);
  console.log('Подключено к MongoDB, начинаю заполнение...');

  // Очищаем коллекции перед заполнением (только для демо/разработки)
  await Promise.all([User.deleteMany(), Category.deleteMany(), Event.deleteMany()]);

  const admin = await User.create({
    name: 'Admin EventHub',
    email: 'admin@eventhub.com',
    password: 'Admin123!',
    role: 'admin',
  });

  const organizer = await User.create({
    name: 'Иван Организаторов',
    email: 'organizer@eventhub.com',
    password: 'Organizer123!',
    role: 'organizer',
    isApprovedOrganizer: true,
  });

  const user = await User.create({
    name: 'Пётр Пользователь',
    email: 'user@eventhub.com',
    password: 'User123!',
    role: 'user',
  });

  const categories = await Category.insertMany([
    { name: 'Технологии', icon: 'bi-cpu', description: 'IT-конференции, митапы, хакатоны' },
    { name: 'Музыка', icon: 'bi-music-note-beamed', description: 'Концерты и фестивали' },
    { name: 'Спорт', icon: 'bi-trophy', description: 'Спортивные события и турниры' },
    { name: 'Образование', icon: 'bi-mortarboard', description: 'Лекции, курсы, воркшопы' },
  ]);

  await Event.create([
    {
      title: 'IT Meetup: Node.js в продакшене',
      description: 'Обсуждаем лучшие практики построения backend-приложений на Node.js и Express.',
      category: categories[0]._id,
      date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      time: '18:00',
      location: { city: 'Алматы', address: 'ул. Абая, 10' },
      maxSeats: 50,
      freeSeats: 50,
      price: 0,
      organizer: organizer._id,
      tags: ['nodejs', 'backend', 'it'],
    },
    {
      title: 'Летний музыкальный фестиваль',
      description: 'Открытая площадка с живой музыкой, фудкортом и активностями для всей семьи.',
      category: categories[1]._id,
      date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      time: '16:00',
      location: { city: 'Астана', address: 'Центральный парк' },
      maxSeats: 500,
      freeSeats: 500,
      price: 5000,
      organizer: organizer._id,
      tags: ['music', 'festival'],
    },
  ]);

  console.log('Заполнение завершено:');
  console.log(`  Admin:     ${admin.email} / Admin123!`);
  console.log(`  Organizer: ${organizer.email} / Organizer123!`);
  console.log(`  User:      ${user.email} / User123!`);

  await mongoose.disconnect();
  process.exit(0);
};

run().catch((err) => {
  console.error('Ошибка заполнения БД:', err);
  process.exit(1);
});
