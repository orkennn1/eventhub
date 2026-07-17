const Notification = require('../models/Notification');
const ApiError = require('../utils/ApiError');
const catchAsync = require('../utils/catchAsync');
const { success } = require('../utils/apiResponse');

// GET /api/notifications (user)
const getNotifications = catchAsync(async (req, res) => {
  const notifications = await Notification.find({ recipient: req.user._id })
    .populate('relatedEvent', 'title date')
    .sort('-createdAt')
    .limit(50);

  success(res, 200, 'Уведомления', { notifications });
});

// PUT /api/notifications/read-all (user) - отметить все как прочитанные
const markAllRead = catchAsync(async (req, res) => {
  // updateMany - продвинутая операция обновления сразу нескольких документов
  const result = await Notification.updateMany(
    { recipient: req.user._id, isRead: false },
    { $set: { isRead: true } }
  );

  success(res, 200, 'Все уведомления отмечены как прочитанные', {
    modifiedCount: result.modifiedCount,
  });
});

// DELETE /api/notifications/:id (user)
const deleteNotification = catchAsync(async (req, res) => {
  const notification = await Notification.findOneAndDelete({
    _id: req.params.id,
    recipient: req.user._id,
  });
  if (!notification) throw new ApiError(404, 'Уведомление не найдено');

  success(res, 200, 'Уведомление удалено');
});

module.exports = { getNotifications, markAllRead, deleteNotification };
