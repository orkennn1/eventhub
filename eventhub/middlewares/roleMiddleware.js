const ApiError = require('../utils/ApiError');

// Фабрика middleware для проверки ролей (Role Based Access Control).
// Использование: authorize('admin'), authorize('admin', 'organizer')
const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      throw new ApiError(401, 'Нет доступа: пользователь не аутентифицирован');
    }
    if (!allowedRoles.includes(req.user.role)) {
      throw new ApiError(
        403,
        `Доступ запрещён: требуется роль [${allowedRoles.join(', ')}]`
      );
    }
    next();
  };
};

module.exports = { authorize };
