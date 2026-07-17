const mongoose = require('mongoose');

const registrationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: true,
    },
    status: {
      type: String,
      enum: ['confirmed', 'cancelled', 'attended'],
      default: 'confirmed',
    },
    registeredAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Один пользователь не может дважды зарегистрироваться на одно и то же событие.
// Составной уникальный индекс - защита на уровне БД, а не только на уровне логики контроллера.
registrationSchema.index({ user: 1, event: 1 }, { unique: true });

// Ускоряет подсчёт "сколько регистраций по месяцам" и выборку по событию
registrationSchema.index({ event: 1, status: 1 });

module.exports = mongoose.model('Registration', registrationSchema);
