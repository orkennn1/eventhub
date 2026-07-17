const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Название мероприятия обязательно'],
      trim: true,
      minlength: 3,
      maxlength: 120,
    },
    description: {
      type: String,
      required: [true, 'Описание обязательно'],
      trim: true,
      maxlength: 3000,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Категория обязательна'],
    },
    date: {
      type: Date,
      required: [true, 'Дата мероприятия обязательна'],
    },
    time: {
      type: String, // формат "HH:mm", хранится отдельно от date для простоты отображения
      required: [true, 'Время мероприятия обязательно'],
    },
    location: {
      // Вложенный документ - местоположение всегда живёт только внутри события,
      // отдельная коллекция для него избыточна
      city: { type: String, required: true, trim: true },
      address: { type: String, required: true, trim: true },
      coordinates: {
        lat: { type: Number, default: null },
        lng: { type: Number, default: null },
      },
    },
    maxSeats: {
      type: Number,
      required: [true, 'Максимальное количество мест обязательно'],
      min: [1, 'Минимум 1 место'],
    },
    freeSeats: {
      type: Number,
      required: true,
    },
    price: {
      type: Number,
      default: 0,
      min: [0, 'Цена не может быть отрицательной'],
    },
    image: {
      type: String,
      default: null,
    },
    organizer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    status: {
      type: String,
      enum: ['draft', 'published', 'cancelled', 'completed'],
      default: 'published',
    },
    tags: [
      {
        type: String,
        trim: true,
        lowercase: true,
      },
    ],
    // Денормализованные агрегаты - обновляются при добавлении отзыва,
    // чтобы не пересчитывать средний рейтинг на каждый GET /events
    ratingAverage: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    ratingCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

// --- Составные индексы ---

// 1. title + date: ускоряет поиск/сортировку мероприятий по названию в пределах даты
//    (типичный сценарий: "показать все события с похожим названием, отсортированные по дате")
eventSchema.index({ title: 1, date: 1 });

// 2. category + location.city: ускоряет самый частый пользовательский сценарий -
//    фильтрацию каталога событий по категории и городу одновременно
eventSchema.index({ category: 1, 'location.city': 1 });

// 3. organizer + status: ускоряет личный кабинет организатора
//    ("мои опубликованные события", "мои отменённые события" и т.д.)
eventSchema.index({ organizer: 1, status: 1 });

// Текстовый индекс для полнотекстового поиска по названию и описанию
eventSchema.index({ title: 'text', description: 'text' });

module.exports = mongoose.model('Event', eventSchema);
