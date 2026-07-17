// Единый формат JSON-ответа для всего API.
// Гарантирует, что фронтенд всегда получает предсказуемую структуру.
const success = (res, statusCode, message, data = null, meta = undefined) => {
  const body = { success: true, message, data };
  if (meta) body.meta = meta;
  return res.status(statusCode).json(body);
};

module.exports = { success };
