const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    type: {
      type: String,
      enum: [
        'registration_confirmed',
        'registration_cancelled',
        'event_updated',
        'event_cancelled',
        'organizer_approved',
        'new_review',
      ],
      required: true,
    },
    message: {
      type: String,
      required: true,
      trim: true,
    },
    // Опциональная ссылка на связанное событие, чтобы фронтенд мог сделать переход
    relatedEvent: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      default: null,
    },
    isRead: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// Ускоряет самый частый запрос: "непрочитанные уведомления пользователя, новые сверху"
notificationSchema.index({ recipient: 1, isRead: 1, createdAt: -1 });

module.exports = mongoose.model('Notification', notificationSchema);
