const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Имя обязательно'],
      trim: true,
      minlength: 2,
      maxlength: 60,
    },
    email: {
      type: String,
      required: [true, 'Email обязателен'],
      unique: true, // Создаёт уникальный индекс автоматически
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Некорректный формат email'],
    },
    password: {
      type: String,
      required: [true, 'Пароль обязателен'],
      minlength: 6,
      select: false, // Пароль никогда не возвращается в запросах по умолчанию
    },
    role: {
      type: String,
      enum: ['user', 'organizer', 'admin'],
      default: 'user',
    },
    // Для роли organizer: подтверждён ли администратором
    isApprovedOrganizer: {
      type: Boolean,
      default: false,
    },
    avatar: {
      type: String,
      default: null,
    },
    // Вложенные документы: избранные события хранятся как массив ObjectId
    // (не как отдельная коллекция, т.к. это простая связь many-to-many без доп. атрибутов)
    favorites: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Event',
      },
    ],
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true } // createdAt / updatedAt автоматически
);

// Хеширование пароля перед сохранением - выполняется только если пароль изменён
userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Метод сравнения введённого пароля с хешем в БД
userSchema.methods.comparePassword = async function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

// Не отдаём пароль даже случайно при res.json(user)
userSchema.methods.toJSON = function toJSON() {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
