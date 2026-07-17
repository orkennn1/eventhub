const express = require('express');
const {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} = require('../controllers/categoryController');
const { mongoIdParamValidator } = require('../validators/userValidator');
const validate = require('../middlewares/validateMiddleware');
const { protect } = require('../middlewares/authMiddleware');
const { authorize } = require('../middlewares/roleMiddleware');

const router = express.Router();

router.get('/', getCategories);

router.post('/', protect, authorize('admin'), createCategory);
router.put('/:id', protect, authorize('admin'), mongoIdParamValidator, validate, updateCategory);
router.delete('/:id', protect, authorize('admin'), mongoIdParamValidator, validate, deleteCategory);

module.exports = router;
