const mongoose = require('mongoose');
const Event = require('../models/Event');
const Registration = require('../models/Registration');
const User = require('../models/User');
const catchAsync = require('../utils/catchAsync');
const { success } = require('../utils/apiResponse');

// GET /api/dashboard/popular-events
// Самые популярные мероприятия = у которых больше всего подтверждённых регистраций
const getPopularEvents = catchAsync(async (req, res) => {
  const popularEvents = await Registration.aggregate([
    { $match: { status: 'confirmed' } },
    { $group: { _id: '$event', registrationsCount: { $sum: 1 } } },
    { $sort: { registrationsCount: -1 } },
    { $limit: 10 },
    // Подтягиваем данные самого события
    {
      $lookup: {
        from: 'events',
        localField: '_id',
        foreignField: '_id',
        as: 'event',
      },
    },
    { $unwind: '$event' },
    {
      $project: {
        _id: 0,
        eventId: '$event._id',
        title: '$event.title',
        date: '$event.date',
        registrationsCount: 1,
        ratingAverage: '$event.ratingAverage',
      },
    },
  ]);

  success(res, 200, 'Самые популярные мероприятия', { popularEvents });
});

// GET /api/dashboard/events-by-category
// Количество мероприятий по каждой категории
const getEventsByCategory = catchAsync(async (req, res) => {
  const eventsByCategory = await Event.aggregate([
    { $match: { status: 'published' } },
    { $group: { _id: '$category', count: { $sum: 1 } } },
    {
      $lookup: {
        from: 'categories',
        localField: '_id',
        foreignField: '_id',
        as: 'category',
      },
    },
    { $unwind: '$category' },
    {
      $project: {
        _id: 0,
        categoryId: '$category._id',
        categoryName: '$category.name',
        count: 1,
      },
    },
    { $sort: { count: -1 } },
  ]);

  success(res, 200, 'Мероприятия по категориям', { eventsByCategory });
});

// GET /api/dashboard/average-rating
// Средний рейтинг по всем мероприятиям (общая метрика площадки)
const getAverageRating = catchAsync(async (req, res) => {
  const [result] = await Event.aggregate([
    { $match: { ratingCount: { $gt: 0 } } },
    {
      $group: {
        _id: null,
        overallAverage: { $avg: '$ratingAverage' },
        ratedEventsCount: { $sum: 1 },
      },
    },
  ]);

  success(res, 200, 'Средний рейтинг мероприятий', {
    overallAverage: result ? Math.round(result.overallAverage * 10) / 10 : 0,
    ratedEventsCount: result ? result.ratedEventsCount : 0,
  });
});

// GET /api/dashboard/top-organizers
// Лучшие организаторы по среднему рейтингу их мероприятий (минимум 1 оцененное событие)
const getTopOrganizers = catchAsync(async (req, res) => {
  const topOrganizers = await Event.aggregate([
    { $match: { ratingCount: { $gt: 0 } } },
    {
      $group: {
        _id: '$organizer',
        avgRating: { $avg: '$ratingAverage' },
        totalEvents: { $sum: 1 },
      },
    },
    { $sort: { avgRating: -1 } },
    { $limit: 5 },
    {
      $lookup: {
        from: 'users',
        localField: '_id',
        foreignField: '_id',
        as: 'organizer',
      },
    },
    { $unwind: '$organizer' },
    {
      $project: {
        _id: 0,
        organizerId: '$organizer._id',
        name: '$organizer.name',
        avgRating: { $round: ['$avgRating', 1] },
        totalEvents: 1,
      },
    },
  ]);

  success(res, 200, 'Лучшие организаторы', { topOrganizers });
});

// GET /api/dashboard/registrations-by-month
// Количество регистраций по месяцам за последний год
const getRegistrationsByMonth = catchAsync(async (req, res) => {
  const oneYearAgo = new Date();
  oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);

  const registrationsByMonth = await Registration.aggregate([
    { $match: { status: 'confirmed', registeredAt: { $gte: oneYearAgo } } },
    {
      $group: {
        _id: {
          year: { $year: '$registeredAt' },
          month: { $month: '$registeredAt' },
        },
        count: { $sum: 1 },
      },
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
    {
      $project: {
        _id: 0,
        year: '$_id.year',
        month: '$_id.month',
        count: 1,
      },
    },
  ]);

  success(res, 200, 'Регистрации по месяцам', { registrationsByMonth });
});

// GET /api/dashboard/admin-stats (admin)
// Общая статистика для главной панели администратора
const getAdminStats = catchAsync(async (req, res) => {
  const [totalUsers, totalOrganizers, totalEvents, totalRegistrations, pendingOrganizers] =
    await Promise.all([
      User.countDocuments({ role: 'user' }),
      User.countDocuments({ role: 'organizer' }),
      Event.countDocuments(),
      Registration.countDocuments({ status: 'confirmed' }),
      User.countDocuments({ role: 'organizer', isApprovedOrganizer: false }),
    ]);

  success(res, 200, 'Общая статистика платформы', {
    totalUsers,
    totalOrganizers,
    totalEvents,
    totalRegistrations,
    pendingOrganizers,
  });
});

module.exports = {
  getPopularEvents,
  getEventsByCategory,
  getAverageRating,
  getTopOrganizers,
  getRegistrationsByMonth,
  getAdminStats,
};
