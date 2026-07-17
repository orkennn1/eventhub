const mongoose = require('mongoose');
const Event = require('../models/Event');
const Review = require('../models/Review');
const ApiError = require('../utils/ApiError');

// Пересчитывает средний рейтинг и количество отзывов события через Aggregation Pipeline
// и сохраняет результат прямо в документе Event (денормализация для быстрого чтения).
const recalculateEventRating = async (eventId) => {
  const stats = await Review.aggregate([
    { $match: { event: new mongoose.Types.ObjectId(eventId) } },
    {
      $group: {
        _id: '$event',
        avgRating: { $avg: '$rating' },
        count: { $sum: 1 },
      },
    },
  ]);

  const ratingAverage = stats.length > 0 ? Math.round(stats[0].avgRating * 10) / 10 : 0;
  const ratingCount = stats.length > 0 ? stats[0].count : 0;

  await Event.findByIdAndUpdate(eventId, { ratingAverage, ratingCount });

  return { ratingAverage, ratingCount };
};

// Атомарно уменьшает количество свободных мест при регистрации.
// Используем findOneAndUpdate с условием freeSeats > 0, чтобы избежать
// гонки состояний (race condition) при одновременных запросах разных пользователей.
const decreaseFreeSeats = async (eventId) => {
  const event = await Event.findOneAndUpdate(
    { _id: eventId, freeSeats: { $gt: 0 }, status: 'published' },
    { $inc: { freeSeats: -1 } },
    { new: true }
  );

  if (!event) {
    throw new ApiError(400, 'Нет свободных мест на данное мероприятие');
  }
  return event;
};

// Атомарно возвращает место обратно при отмене регистрации.
// Используем update-pipeline ($min), чтобы freeSeats никогда не превысил maxSeats
// даже при гонке нескольких одновременных отмен.
const increaseFreeSeats = async (eventId) => {
  return Event.findOneAndUpdate(
    { _id: eventId },
    [
      {
        $set: {
          freeSeats: { $min: [{ $add: ['$freeSeats', 1] }, '$maxSeats'] },
        },
      },
    ],
    { new: true }
  );
};

module.exports = { recalculateEventRating, decreaseFreeSeats, increaseFreeSeats };
