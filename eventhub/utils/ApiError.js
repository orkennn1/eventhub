// Кастомный класс ошибки для предсказуемой обработки в errorMiddleware.
// Позволяет явно задавать HTTP-статус и сообщение в контроллерах/сервисах.
class ApiError extends Error {
  constructor(statusCode, message, errors = []) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors; // Массив деталей ошибки (например, из валидации)
    this.isOperational = true; // Отличаем ожидаемые ошибки от программных багов

    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = ApiError;
