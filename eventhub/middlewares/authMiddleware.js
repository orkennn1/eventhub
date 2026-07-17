const jwt = require('jsonwebtoken');
const catchAsync = require('../utils/catchAsync');
const ApiError = require('../utils/ApiError');
const env = require('../config/env');
const User = require('../models/User');

// Проверяет наличие и валидность JWT в заголовке Authorization: Bearer <token>.
// При успехе кладёт полного пользователя в req.user (без пароля).
const protect = catchAsync(async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    throw new ApiError(401, 'Нет доступа: токен не предоставлен');
  }

  const decoded = jwt.verify(token, env.jwtSecret);

  const user = await User.findById(decoded.id);
  if (!user) {
    throw new ApiError(401, 'Пользователь, связанный с токеном, не найден');
  }
  if (!user.isActive) {
    throw new ApiError(403, 'Учётная запись заблокирована');
  }

  req.user = user;
  next();
});

module.exports = { protect };
