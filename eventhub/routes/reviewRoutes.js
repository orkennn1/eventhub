const express = require('express');
const { updateReview, deleteReview } = require('../controllers/reviewController');
const { mongoIdParamValidator } = require('../validators/userValidator');
const validate = require('../middlewares/validateMiddleware');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

// Создание отзыва живёт в /api/events/:eventId/reviews (см. eventRoutes.js),
// т.к. отзыв концептуально принадлежит событию. Здесь - точечные операции по id отзыва.
router.put('/:id', protect, mongoIdParamValidator, validate, updateReview);
router.delete('/:id', protect, mongoIdParamValidator, validate, deleteReview);

module.exports = router;
