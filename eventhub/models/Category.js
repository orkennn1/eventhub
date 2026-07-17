const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Название категории обязательно'],
      unique: true,
      trim: true,
      minlength: 2,
      maxlength: 40,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 200,
      default: '',
    },
    icon: {
      type: String, // например, имя иконки Bootstrap Icons
      default: 'bi-calendar-event',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Category', categorySchema);
