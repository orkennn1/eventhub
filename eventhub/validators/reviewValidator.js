const { body, param } = require('express-validator');

const createReviewValidator = [
  param('eventId').isMongoId().withMessage('Некорректный ID мероприятия'),
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Оценка должна быть от 1 до 5').toInt(),
  body('comment').optional().trim().isLength({ max: 1000 }).withMessage('Комментарий слишком длинный'),
];

module.exports = { createReviewValidator };
