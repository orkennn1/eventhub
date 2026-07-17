const Event = require('../models/Event');
const Registration = require('../models/Registration');
const ApiError = require('../utils/ApiError');
const catchAsync = require('../utils/catchAsync');
const { success } = require('../utils/apiResponse');
const { decreaseFreeSeats, increaseFreeSeats } = require('../services/eventService');
const { createNotification } = require('../services/notificationService');

// POST /api/events/:id/register (user)
const registerForEvent = catchAsync(async (req, res) => {
  const eventId = req.params.id;

  const event = await Event.findById(eventId);
  if (!event) throw new ApiError(404, 'Мероприятие не найдено');
  if (event.status !== 'published') {
    throw new ApiError(400, 'Регистрация на это мероприятие недоступна');
  }

  const existing = await Registration.findOne({ user: req.user._id, event: eventId });
  if (existing && existing.status === 'confirmed') {
    throw new ApiError(409, 'Вы уже зарегистрированы на это мероприятие');
  }

  // Атомарно занимаем место - защищает от превышения вместимости при гонке запросов
  await decreaseFreeSeats(eventId);

  let registration;
  if (existing) {
    // Пользователь ранее отменял регистрацию - переиспользуем документ
    existing.status = 'confirmed';
    existing.registeredAt = new Date();
    registration = await existing.save();
  } else {
    registration = await Registration.create({ user: req.user._id, event: eventId });
  }

  await createNotification({
    recipient: req.user._id,
    type: 'registration_confirmed',
    message: `Вы успешно зарегистрированы на "${event.title}"`,
    relatedEvent: event._id,
  });

  success(res, 201, 'Регистрация на мероприятие прошла успешно', { registration });
});

// DELETE /api/events/:id/register (user) - отмена регистрации
const cancelRegistration = catchAsync(async (req, res) => {
  const eventId = req.params.id;

  const registration = await Registration.findOne({
    user: req.user._id,
    event: eventId,
    status: 'confirmed',
  });
  if (!registration) throw new ApiError(404, 'Активная регистрация не найдена');

  registration.status = 'cancelled';
  await registration.save();

  await increaseFreeSeats(eventId);

  await createNotification({
    recipient: req.user._id,
    type: 'registration_cancelled',
    message: 'Ваша регистрация отменена',
    relatedEvent: eventId,
  });

  success(res, 200, 'Регистрация отменена');
});

// GET /api/users/registrations (user) - мои регистрации
const getMyRegistrations = catchAsync(async (req, res) => {
  const registrations = await Registration.find({
    user: req.user._id,
    status: 'confirmed',
  })
    .populate({
      path: 'event',
      populate: { path: 'category', select: 'name icon' },
    })
    .sort('-registeredAt');

  success(res, 200, 'Мои регистрации', { registrations });
});

module.exports = { registerForEvent, cancelRegistration, getMyRegistrations };
