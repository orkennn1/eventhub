// Оборачивает async-контроллеры, чтобы не писать try/catch в каждом из них.
// Любая ошибка автоматически передаётся в централизованный errorMiddleware через next().
const catchAsync = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = catchAsync;
