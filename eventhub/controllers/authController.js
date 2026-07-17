const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const catchAsync = require('../utils/catchAsync');
const { success } = require('../utils/apiResponse');
const generateToken = require('../utils/generateToken');

// POST /api/auth/register
const register = catchAsync(async (req, res) => {
  const { name, email, password, role } = req.body;

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new ApiError(409, 'Пользователь с таким email уже зарегистрирован');
  }

  // Роль organizer создаётся неподтверждённой - admin должен одобрить её отдельно
  const user = await User.create({
    name,
    email,
    password,
    role: role === 'organizer' ? 'organizer' : 'user',
    isApprovedOrganizer: false,
  });

  const token = generateToken(user._id, user.role);

  success(res, 201, 'Регистрация прошла успешно', { user, token });
});

// POST /api/auth/login
const login = catchAsync(async (req, res) => {
  const { email, password } = req.body;

  // Явно запрашиваем password, т.к. в схеме стоит select:false
  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Неверный email или пароль');
  }
  if (!user.isActive) {
    throw new ApiError(403, 'Учётная запись заблокирована');
  }

  const token = generateToken(user._id, user.role);

  success(res, 200, 'Вход выполнен успешно', { user, token });
});

// GET /api/auth/me
const getMe = catchAsync(async (req, res) => {
  success(res, 200, 'Текущий пользователь', { user: req.user });
});

module.exports = { register, login, getMe };
