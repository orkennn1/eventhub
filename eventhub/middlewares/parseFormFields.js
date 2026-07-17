// multer не умеет разбирать вложенные объекты/массивы из multipart/form-data
// (в отличие от express.urlencoded с extended:true). Поэтому фронтенд отправляет
// поля location и tags как JSON-строки, а этот middleware превращает их обратно
// в обычные JS-объект/массив до того, как отработают валидаторы и контроллер.
const parseFormFields = (fields) => (req, res, next) => {
  fields.forEach((field) => {
    if (typeof req.body[field] === 'string' && req.body[field].length > 0) {
      try {
        req.body[field] = JSON.parse(req.body[field]);
      } catch (e) {
        // Если строка не является валидным JSON - оставляем как есть,
        // дальше её отклонит соответствующий валидатор
      }
    }
  });
  next();
};

module.exports = parseFormFields;
