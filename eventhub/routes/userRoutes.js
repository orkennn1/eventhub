const express = require('express');
const {
  getProfile,
  updateProfile,
  addFavorite,
  removeFavorite,
  getFavorites,
  getAllUsers,
  toggleUserBlock,
  approveOrganizer,
} = require('../controllers/userController');
const { getMyRegistrations } = require('../controllers/registrationController');
const { updateProfileValidator, mongoIdParamValidator } = require('../validators/userValidator');
const validate = require('../middlewares/validateMiddleware');
const { protect } = require('../middlewares/authMiddleware');
const { authorize } = require('../middlewares/roleMiddleware');

const router = express.Router();

// Все роуты этого файла требуют аутентификации
router.use(protect);

router.get('/profile', getProfile);
router.put('/profile', updateProfileValidator, validate, updateProfile);

router.get('/favorites', getFavorites);
router.post('/favorites/:eventId', addFavorite);
router.delete('/favorites/:eventId', removeFavorite);

router.get('/registrations', getMyRegistrations);

// --- Admin only ---
router.get('/', authorize('admin'), getAllUsers);
router.put('/:id/block', authorize('admin'), mongoIdParamValidator, validate, toggleUserBlock);
router.put(
  '/:id/approve-organizer',
  authorize('admin'),
  mongoIdParamValidator,
  validate,
  approveOrganizer
);

module.exports = router;
