const express = require('express');
const {
  createEvent,
  getEvents,
  getEventById,
  updateEvent,
  deleteEvent,
  getMyEvents,
  getEventParticipants,
} = require('../controllers/eventController');
const { registerForEvent, cancelRegistration } = require('../controllers/registrationController');
const {
  createReview,
  getEventReviews,
} = require('../controllers/reviewController');
const {
  createEventValidator,
  updateEventValidator,
  mongoIdParamValidator,
} = require('../validators/eventValidator');
const { createReviewValidator } = require('../validators/reviewValidator');
const validate = require('../middlewares/validateMiddleware');
const { protect } = require('../middlewares/authMiddleware');
const { authorize } = require('../middlewares/roleMiddleware');
const upload = require('../middlewares/upload');
const parseFormFields = require('../middlewares/parseFormFields');

const router = express.Router();

// --- Публичные роуты ---
router.get('/', getEvents);

// Личный кабинет организатора - должен идти раньше "/:id", иначе Express
// попробует интерпретировать "organizer" как ObjectId
router.get('/organizer/my', protect, authorize('organizer', 'admin'), getMyEvents);

router.get('/:id', mongoIdParamValidator, validate, getEventById);
router.get('/:eventId/reviews', getEventReviews);

// --- Защищённые роуты ---
router.post(
  '/',
  protect,
  authorize('organizer', 'admin'),
  upload.single('image'),
  parseFormFields(['location', 'tags']),
  createEventValidator,
  validate,
  createEvent
);

router.put(
  '/:id',
  protect,
  authorize('organizer', 'admin'),
  upload.single('image'),
  parseFormFields(['location', 'tags']),
  updateEventValidator,
  validate,
  updateEvent
);

router.delete('/:id', protect, authorize('organizer', 'admin'), mongoIdParamValidator, validate, deleteEvent);

router.get(
  '/:id/participants',
  protect,
  authorize('organizer', 'admin'),
  mongoIdParamValidator,
  validate,
  getEventParticipants
);

router.post('/:id/register', protect, authorize('user'), mongoIdParamValidator, validate, registerForEvent);
router.delete('/:id/register', protect, authorize('user'), mongoIdParamValidator, validate, cancelRegistration);

router.post(
  '/:eventId/reviews',
  protect,
  authorize('user'),
  createReviewValidator,
  validate,
  createReview
);

module.exports = router;
