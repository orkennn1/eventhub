const ApiError = require('../utils/ApiError');

// Обработка запросов на несуществующие маршруты
const notFound = (req, res, next) => {
  const error = new ApiError(404, `Маршрут не найден: ${req.originalUrl}`);
  next(error);
};

// Централизованный обработчик ошибок - последний middleware в цепочке
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Внутренняя ошибка сервера';
  let errors = err.errors || [];

  // Некорректный ObjectId в Mongoose (например, GET /api/events/123)
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Некорректный идентификатор: ${err.value}`;
  }

  // Дубликат уникального поля (например, email уже занят)
  if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyValue || {})[0] || 'поле';
    message = `Значение поля "${field}" уже используется`;
  }

  // Ошибки валидации схемы Mongoose
  if (err.name === 'ValidationError') {
    statusCode = 400;
    errors = Object.values(err.errors).map((e) => e.message);
    message = 'Ошибка валидации данных';
  }

  // Некорректный или просроченный JWT
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Недействительный токен';
  }
  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Срок действия токена истёк';
  }

  if (statusCode === 500) {
    console.error(err);
  }

  res.status(statusCode).json({
    success: false,
    message,
    errors,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
  });
};

module.exports = { notFound, errorHandler };
