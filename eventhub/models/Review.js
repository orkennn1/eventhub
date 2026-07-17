const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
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
    rating: {
      type: Number,
      required: [true, 'Оценка обязательна'],
      min: 1,
      max: 5,
    },
    comment: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: '',
    },
  },
  { timestamps: true }
);

// Один пользователь может оставить только один отзыв на одно событие
reviewSchema.index({ user: 1, event: 1 }, { unique: true });

// Ускоряет агрегацию "средний рейтинг по событию" и выборку отзывов события
reviewSchema.index({ event: 1, rating: -1 });

module.exports = mongoose.model('Review', reviewSchema);
