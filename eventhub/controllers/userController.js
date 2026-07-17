const User = require('../models/User');
const Event = require('../models/Event');
const Notification = require('../models/Notification');
const ApiError = require('../utils/ApiError');
const catchAsync = require('../utils/catchAsync');
const { success } = require('../utils/apiResponse');
const { createNotification } = require('../services/notificationService');

// GET /api/users/profile
const getProfile = catchAsync(async (req, res) => {
  success(res, 200, 'Профиль пользователя', { user: req.user });
});

// PUT /api/users/profile
const updateProfile = catchAsync(async (req, res) => {
  const { name, email } = req.body;

  const updated = await User.findByIdAndUpdate(
    req.user._id,
    { $set: { ...(name && { name }), ...(email && { email }) } },
    { new: true, runValidators: true }
  );

  success(res, 200, 'Профиль обновлён', { user: updated });
});

// POST /api/users/favorites/:eventId - добавить событие в избранное
const addFavorite = catchAsync(async (req, res) => {
  const { eventId } = req.params;

  const event = await Event.findById(eventId);
  if (!event) throw new ApiError(404, 'Мероприятие не найдено');

  // $addToSet вместо $push - гарантирует отсутствие дублей в массиве избранного
  await User.findByIdAndUpdate(req.user._id, { $addToSet: { favorites: eventId } });

  success(res, 200, 'Добавлено в избранное');
});

// DELETE /api/users/favorites/:eventId - убрать из избранного
const removeFavorite = catchAsync(async (req, res) => {
  const { eventId } = req.params;

  // $pull удаляет конкретный элемент массива по значению
  await User.findByIdAndUpdate(req.user._id, { $pull: { favorites: eventId } });

  success(res, 200, 'Удалено из избранного');
});

// GET /api/users/favorites
const getFavorites = catchAsync(async (req, res) => {
  const user = await User.findById(req.user._id).populate({
    path: 'favorites',
    match: { status: 'published' },
    populate: { path: 'category', select: 'name icon' },
  });

  success(res, 200, 'Избранные мероприятия', { favorites: user.favorites });
});

// GET /api/users/notifications
const getNotifications = catchAsync(async (req, res) => {
  const notifications = await Notification.find({ recipient: req.user._id })
    .sort({ createdAt: -1 })
    .limit(50);

  success(res, 200, 'Уведомления пользователя', { notifications });
});

// PUT /api/users/notifications/:id/read
const markNotificationRead = catchAsync(async (req, res) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: req.params.id, recipient: req.user._id },
    { $set: { isRead: true } },
    { new: true }
  );
  if (!notification) throw new ApiError(404, 'Уведомление не найдено');

  success(res, 200, 'Уведомление отмечено как прочитанное', { notification });
});

// --- Admin: управление пользователями ---

// GET /api/users (admin)
const getAllUsers = catchAsync(async (req, res) => {
  const { role, page = 1, limit = 20 } = req.query;
  const filter = role ? { role } : {};

  const users = await User.find(filter)
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit));

  const total = await User.countDocuments(filter);

  success(res, 200, 'Список пользователей', { users }, { total, page: Number(page), limit: Number(limit) });
});

// PUT /api/users/:id/block (admin) - блокировка/разблокировка
const toggleUserBlock = catchAsync(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'Пользователь не найден');

  user.isActive = !user.isActive;
  await user.save();

  success(res, 200, `Пользователь ${user.isActive ? 'разблокирован' : 'заблокирован'}`, { user });
});

// PUT /api/users/:id/approve-organizer (admin)
const approveOrganizer = catchAsync(async (req, res) => {
  const user = await User.findOneAndUpdate(
    { _id: req.params.id, role: 'organizer' },
    { $set: { isApprovedOrganizer: true } },
    { new: true }
  );
  if (!user) throw new ApiError(404, 'Организатор не найден');

  await createNotification({
    recipient: user._id,
    type: 'organizer_approved',
    message: 'Ваша заявка организатора одобрена администратором',
  });

  success(res, 200, 'Организатор подтверждён', { user });
});

module.exports = {
  getProfile,
  updateProfile,
  addFavorite,
  removeFavorite,
  getFavorites,
  getNotifications,
  markNotificationRead,
  getAllUsers,
  toggleUserBlock,
  approveOrganizer,
};
