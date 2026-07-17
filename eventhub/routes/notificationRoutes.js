const express = require('express');
const {
  getNotifications,
  markAllRead,
  deleteNotification,
} = require('../controllers/notificationController');
const { mongoIdParamValidator } = require('../validators/userValidator');
const validate = require('../middlewares/validateMiddleware');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/', getNotifications);
router.put('/read-all', markAllRead);
router.delete('/:id', mongoIdParamValidator, validate, deleteNotification);

module.exports = router;
