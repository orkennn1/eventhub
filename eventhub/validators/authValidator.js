const { body } = require('express-validator');

const registerValidator = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 60 })
    .withMessage('Имя должно содержать от 2 до 60 символов'),
  body('email').isEmail().withMessage('Некорректный email').normalizeEmail(),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Пароль должен содержать минимум 6 символов'),
  body('role')
    .optional()
    .isIn(['user', 'organizer'])
    .withMessage('Роль может быть только user или organizer'),
];

const loginValidator = [
  body('email').isEmail().withMessage('Некорректный email').normalizeEmail(),
  body('password').notEmpty().withMessage('Пароль обязателен'),
];

module.exports = { registerValidator, loginValidator };
