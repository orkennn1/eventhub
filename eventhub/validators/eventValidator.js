const { body, param } = require('express-validator');

const createEventValidator = [
  body('title').trim().isLength({ min: 3, max: 120 }).withMessage('Название: от 3 до 120 символов'),
  body('description').trim().isLength({ min: 10, max: 3000 }).withMessage('Описание: минимум 10 символов'),
  body('category').isMongoId().withMessage('Некорректный ID категории'),
  body('date').isISO8601().toDate().withMessage('Некорректный формат даты'),
  body('time')
    .matches(/^([01]\d|2[0-3]):([0-5]\d)$/)
    .withMessage('Время должно быть в формате HH:mm'),
  body('location.city').trim().notEmpty().withMessage('Город обязателен'),
  body('location.address').trim().notEmpty().withMessage('Адрес обязателен'),
  body('maxSeats').isInt({ min: 1 }).withMessage('Максимум мест должен быть положительным числом').toInt(),
  body('price').optional().isFloat({ min: 0 }).withMessage('Цена не может быть отрицательной').toFloat(),
  body('tags').optional().isArray().withMessage('Теги должны быть массивом'),
];

const updateEventValidator = [
  param('id').isMongoId().withMessage('Некорректный ID мероприятия'),
  body('title').optional().trim().isLength({ min: 3, max: 120 }),
  body('description').optional().trim().isLength({ min: 10, max: 3000 }),
  body('category').optional().isMongoId().withMessage('Некорректный ID категории'),
  body('date').optional().isISO8601().toDate(),
  body('maxSeats').optional().isInt({ min: 1 }).toInt(),
  body('price').optional().isFloat({ min: 0 }).toFloat(),
];

const mongoIdParamValidator = [param('id').isMongoId().withMessage('Некорректный ID')];

module.exports = { createEventValidator, updateEventValidator, mongoIdParamValidator };
