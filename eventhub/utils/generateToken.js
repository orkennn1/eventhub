const jwt = require('jsonwebtoken');
const env = require('../config/env');

// Генерирует JWT, содержащий id пользователя и его роль.
// Роль кладём в токен, чтобы roleMiddleware мог проверять доступ без похода в БД.
const generateToken = (userId, role) => {
  return jwt.sign({ id: userId, role }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
};

module.exports = generateToken;
