const Event = require('../models/Event');
const Review = require('../models/Review');
const Registration = require('../models/Registration');
const ApiError = require('../utils/ApiError');
const catchAsync = require('../utils/catchAsync');
const { success } = require('../utils/apiResponse');
const { recalculateEventRating } = require('../services/eventService');
const { createNotification } = require('../services/notificationService');

// POST /api/events/:eventId/reviews (user, только если посещал мероприятие)
const createReview = catchAsync(async (req, res) => {
  const { eventId } = req.params;
  const { rating, comment } = req.body;

  const event = await Event.findById(eventId);
  if (!event) throw new ApiError(404, 'Мероприятие не найдено');

  // Оставлять отзыв может только тот, кто был зарегистрирован на событие
  const hasAttended = await Registration.findOne({
    user: req.user._id,
    event: eventId,
    status: { $in: ['confirmed', 'attended'] },
  });
  if (!hasAttended) {
    throw new ApiError(403, 'Оставлять отзыв можно только на мероприятия, где вы зарегистрированы');
  }

  const existingReview = await Review.findOne({ user: req.user._id, event: eventId });
  if (existingReview) {
    throw new ApiError(409, 'Вы уже оставили отзыв на это мероприятие');
  }

  const review = await Review.create({ user: req.user._id, event: eventId, rating, comment });

  await recalculateEventRating(eventId);

  await createNotification({
    recipient: event.organizer,
    type: 'new_review',
    message: `Новый отзыв на мероприятие "${event.title}"`,
    relatedEvent: event._id,
  });

  success(res, 201, 'Отзыв добавлен', { review });
});

// GET /api/events/:eventId/reviews
const getEventReviews = catchAsync(async (req, res) => {
  const { eventId } = req.params;

  const reviews = await Review.find({ event: eventId })
    .populate('user', 'name avatar')
    .sort('-createdAt');

  success(res, 200, 'Отзывы мероприятия', { reviews });
});

// PUT /api/reviews/:id (владелец отзыва)
const updateReview = catchAsync(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) throw new ApiError(404, 'Отзыв не найден');
  if (review.user.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'Вы можете редактировать только свои отзывы');
  }

  if (req.body.rating !== undefined) review.rating = req.body.rating;
  if (req.body.comment !== undefined) review.comment = req.body.comment;
  await review.save();

  await recalculateEventRating(review.event);

  success(res, 200, 'Отзыв обновлён', { review });
});

// DELETE /api/reviews/:id (владелец отзыва, admin)
const deleteReview = catchAsync(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) throw new ApiError(404, 'Отзыв не найден');

  const isOwner = review.user.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== 'admin') {
    throw new ApiError(403, 'Доступ запрещён');
  }

  const eventId = review.event;
  await review.deleteOne();
  await recalculateEventRating(eventId);

  success(res, 200, 'Отзыв удалён');
});

module.exports = { createReview, getEventReviews, updateReview, deleteReview };
