const { validationResult } = require('express-validator');
const ApiError = require('../utils/ApiError');

// Запускается после массива правил express-validator в роуте.
// Если есть ошибки валидации - формирует понятный список сообщений и прерывает запрос.
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const messages = errors.array().map((e) => `${e.path}: ${e.msg}`);
    return next(new ApiError(400, 'Ошибка валидации входных данных', messages));
  }
  next();
};

module.exports = validate;
