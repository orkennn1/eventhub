const { body, param } = require('express-validator');

const updateProfileValidator = [
  body('name').optional().trim().isLength({ min: 2, max: 60 }).withMessage('Имя: от 2 до 60 символов'),
  body('email').optional().isEmail().withMessage('Некорректный email').normalizeEmail(),
];

const mongoIdParamValidator = [param('id').isMongoId().withMessage('Некорректный ID')];

module.exports = { updateProfileValidator, mongoIdParamValidator };
