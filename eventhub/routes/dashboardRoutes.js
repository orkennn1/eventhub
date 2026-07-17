const express = require('express');
const {
  getPopularEvents,
  getEventsByCategory,
  getAverageRating,
  getTopOrganizers,
  getRegistrationsByMonth,
  getAdminStats,
} = require('../controllers/dashboardController');
const { protect } = require('../middlewares/authMiddleware');
const { authorize } = require('../middlewares/roleMiddleware');

const router = express.Router();

// Публичная статистика площадки (может использоваться на главной странице)
router.get('/popular-events', getPopularEvents);
router.get('/events-by-category', getEventsByCategory);
router.get('/average-rating', getAverageRating);
router.get('/top-organizers', getTopOrganizers);

// Только для админа
router.get('/registrations-by-month', protect, authorize('admin'), getRegistrationsByMonth);
router.get('/admin-stats', protect, authorize('admin'), getAdminStats);

module.exports = router;
