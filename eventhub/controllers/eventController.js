const Event = require('../models/Event');
const Registration = require('../models/Registration');
const ApiError = require('../utils/ApiError');
const catchAsync = require('../utils/catchAsync');
const { success } = require('../utils/apiResponse');

// POST /api/events (organizer, admin)
const createEvent = catchAsync(async (req, res) => {
  const payload = { ...req.body };

  // Организатор без подтверждения не может публиковать события
  if (req.user.role === 'organizer' && !req.user.isApprovedOrganizer) {
    throw new ApiError(403, 'Ваша учётная запись организатора ещё не подтверждена администратором');
  }

  payload.organizer = req.user._id;
  payload.freeSeats = payload.maxSeats; // изначально все места свободны

  if (req.file) {
    payload.image = `/uploads/events/${req.file.filename}`;
  }

  const event = await Event.create(payload);

  success(res, 201, 'Мероприятие создано', { event });
});

// GET /api/events - список с фильтрацией, поиском, пагинацией
const getEvents = catchAsync(async (req, res) => {
  const {
    category,
    city,
    search,
    minPrice,
    maxPrice,
    dateFrom,
    dateTo,
    tags,
    page = 1,
    limit = 12,
    sort = '-createdAt',
  } = req.query;

  const filter = { status: 'published' };

  if (category) filter.category = category;
  if (city) filter['location.city'] = new RegExp(`^${city}$`, 'i');
  if (tags) filter.tags = { $in: tags.split(',').map((t) => t.trim().toLowerCase()) };

  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }

  if (dateFrom || dateTo) {
    filter.date = {};
    if (dateFrom) filter.date.$gte = new Date(dateFrom);
    if (dateTo) filter.date.$lte = new Date(dateTo);
  }

  // Полнотекстовый поиск использует текстовый индекс, объявленный в модели Event
  if (search) {
    filter.$text = { $search: search };
  }

  const events = await Event.find(filter)
    .populate('category', 'name icon')
    .populate('organizer', 'name email')
    .sort(sort)
    .skip((page - 1) * limit)
    .limit(Number(limit));

  const total = await Event.countDocuments(filter);

  success(res, 200, 'Список мероприятий', { events }, {
    total,
    page: Number(page),
    limit: Number(limit),
    pages: Math.ceil(total / limit),
  });
});

// GET /api/events/:id
const getEventById = catchAsync(async (req, res) => {
  const event = await Event.findById(req.params.id)
    .populate('category', 'name icon description')
    .populate('organizer', 'name email avatar');

  if (!event) throw new ApiError(404, 'Мероприятие не найдено');

  success(res, 200, 'Детали мероприятия', { event });
});

// PUT /api/events/:id (organizer-владелец, admin)
const updateEvent = catchAsync(async (req, res) => {
  const event = await Event.findById(req.params.id);
  if (!event) throw new ApiError(404, 'Мероприятие не найдено');

  const isOwner = event.organizer.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== 'admin') {
    throw new ApiError(403, 'Вы можете редактировать только свои мероприятия');
  }

  const updatableFields = [
    'title',
    'description',
    'category',
    'date',
    'time',
    'location',
    'price',
    'tags',
    'status',
  ];

  updatableFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      event[field] = req.body[field];
    }
  });

  // Изменение maxSeats требует пересчёта freeSeats пропорционально уже занятым местам
  if (req.body.maxSeats !== undefined) {
    const takenSeats = event.maxSeats - event.freeSeats;
    if (req.body.maxSeats < takenSeats) {
      throw new ApiError(400, `Нельзя установить меньше мест, чем уже занято (${takenSeats})`);
    }
    event.freeSeats = req.body.maxSeats - takenSeats;
    event.maxSeats = req.body.maxSeats;
  }

  if (req.file) {
    event.image = `/uploads/events/${req.file.filename}`;
  }

  await event.save();

  success(res, 200, 'Мероприятие обновлено', { event });
});

// DELETE /api/events/:id (organizer-владелец, admin)
const deleteEvent = catchAsync(async (req, res) => {
  const event = await Event.findById(req.params.id);
  if (!event) throw new ApiError(404, 'Мероприятие не найдено');

  const isOwner = event.organizer.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== 'admin') {
    throw new ApiError(403, 'Вы можете удалять только свои мероприятия');
  }

  await event.deleteOne();
  // Удаляем также все регистрации, связанные с этим событием
  await Registration.deleteMany({ event: event._id });

  success(res, 200, 'Мероприятие удалено');
});

// GET /api/events/organizer/my (organizer)
const getMyEvents = catchAsync(async (req, res) => {
  const events = await Event.find({ organizer: req.user._id })
    .populate('category', 'name icon')
    .sort('-createdAt');

  success(res, 200, 'Мои мероприятия', { events });
});

// GET /api/events/:id/participants (organizer-владелец, admin)
const getEventParticipants = catchAsync(async (req, res) => {
  const event = await Event.findById(req.params.id);
  if (!event) throw new ApiError(404, 'Мероприятие не найдено');

  const isOwner = event.organizer.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== 'admin') {
    throw new ApiError(403, 'Доступ запрещён');
  }

  const registrations = await Registration.find({ event: event._id, status: 'confirmed' })
    .populate('user', 'name email')
    .sort('-registeredAt');

  success(res, 200, 'Список участников', { registrations });
});

module.exports = {
  createEvent,
  getEvents,
  getEventById,
  updateEvent,
  deleteEvent,
  getMyEvents,
  getEventParticipants,
};
