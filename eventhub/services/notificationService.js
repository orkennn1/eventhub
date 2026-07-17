const Notification = require('../models/Notification');

// Единая точка создания уведомлений, чтобы формат был одинаковым во всех контроллерах.
const createNotification = async ({ recipient, type, message, relatedEvent = null }) => {
  return Notification.create({ recipient, type, message, relatedEvent });
};

module.exports = { createNotification };
