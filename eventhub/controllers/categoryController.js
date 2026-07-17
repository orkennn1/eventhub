const Category = require('../models/Category');
const Event = require('../models/Event');
const ApiError = require('../utils/ApiError');
const catchAsync = require('../utils/catchAsync');
const { success } = require('../utils/apiResponse');

// GET /api/categories
const getCategories = catchAsync(async (req, res) => {
  const categories = await Category.find().sort('name');
  success(res, 200, 'Список категорий', { categories });
});

// POST /api/categories (admin)
const createCategory = catchAsync(async (req, res) => {
  const category = await Category.create(req.body);
  success(res, 201, 'Категория создана', { category });
});

// PUT /api/categories/:id (admin)
const updateCategory = catchAsync(async (req, res) => {
  const category = await Category.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!category) throw new ApiError(404, 'Категория не найдена');

  success(res, 200, 'Категория обновлена', { category });
});

// DELETE /api/categories/:id (admin)
const deleteCategory = catchAsync(async (req, res) => {
  const eventsUsingCategory = await Event.countDocuments({ category: req.params.id });
  if (eventsUsingCategory > 0) {
    throw new ApiError(400, 'Нельзя удалить категорию, которая используется в мероприятиях');
  }

  const category = await Category.findByIdAndDelete(req.params.id);
  if (!category) throw new ApiError(404, 'Категория не найдена');

  success(res, 200, 'Категория удалена');
});

module.exports = { getCategories, createCategory, updateCategory, deleteCategory };
