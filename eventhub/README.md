# EventHub

**Live Demo:** [https://eventhub-fh68.onrender.com](https://eventhub-fh68.onrender.com)

> Проект развёрнут на бесплатном тарифе Render, поэтому при первом заходе после периода неактивности сервер может "просыпаться" до ~50 секунд — это нормально для free-инстанса.

EventHub — веб-приложение для поиска, создания и управления мероприятиями. Пользователи могут просматривать мероприятия, регистрироваться на них, оставлять отзывы и добавлять события в избранное. Организаторы создают и управляют своими мероприятиями, администратор управляет пользователями, категориями и всей системой.

Учебный финальный проект курса **NoSQL (MongoDB)**.

---

## Содержание

- [Технологии](#технологии)
- [Функциональные возможности](#функциональные-возможности)
- [Архитектура проекта](#архитектура-проекта)
- [Структура проекта](#структура-проекта)
- [Установка](#установка)
- [Настройка .env](#настройка-env)
- [Подключение MongoDB Atlas](#подключение-mongodb-atlas)
- [Запуск проекта](#запуск-проекта)
- [Тестовые данные (seed)](#тестовые-данные-seed)
- [Описание REST API](#описание-rest-api)
- [Реализация тем курса MongoDB](#реализация-тем-курса-mongodb)
- [Безопасность](#безопасность)

---

## Технологии

**Frontend:** HTML5, CSS3, Vanilla JavaScript, Bootstrap 5

**Backend:** Node.js, Express.js

**База данных:** MongoDB Atlas, Mongoose ODM

**Авторизация:** JWT, bcrypt, Role-Based Access Control

**Безопасность:** Helmet, express-rate-limit, express-mongo-sanitize, xss-clean, express-validator

---

## Функциональные возможности

### Роль: User (участник)
- Регистрация и авторизация
- Просмотр, поиск и фильтрация мероприятий (по категории, городу, цене, дате, тегам)
- Регистрация на мероприятие / отмена регистрации
- Добавление мероприятий в избранное
- Оставление отзывов и оценок
- Редактирование профиля
- Просмотр уведомлений

### Роль: Organizer (организатор)
- Создание, редактирование и удаление своих мероприятий
- Загрузка изображения мероприятия
- Просмотр списка зарегистрированных участников
- Управление количеством свободных мест (автоматически)
- Получение уведомлений (новый отзыв и т.д.)

### Роль: Admin (администратор)
- Панель со статистикой платформы
- Управление пользователями (блокировка/разблокировка)
- Подтверждение организаторов
- Управление категориями мероприятий
- Просмотр аналитики (популярные события, лучшие организаторы, регистрации по месяцам)

---

## Архитектура проекта

Проект построен по принципу **MVC + Service Layer**:

```
Route → Middleware (auth/role/validate) → Controller → Service → Model
```

- **Controller** отвечает только за обработку HTTP-запроса и формирование ответа.
- **Service** содержит переиспользуемую бизнес-логику (например, атомарное изменение количества мест, пересчёт рейтинга).
- **Model** описывает схему данных, индексы и связи между коллекциями.

---

## Структура проекта

```
eventhub/
├── config/            # Подключение к MongoDB, переменные окружения
├── models/             # Схемы Mongoose (User, Event, Category, Registration, Review, Notification)
├── controllers/        # Обработчики запросов
├── routes/              # Маршрутизация REST API
├── middlewares/        # Аутентификация, роли, валидация, ошибки, загрузка файлов
├── services/            # Бизнес-логика (места на мероприятиях, рейтинг, уведомления)
├── utils/                # Вспомогательные модули (JWT, обёртки, seed-скрипт)
├── validators/          # Правила валидации (express-validator)
├── uploads/events/      # Загруженные изображения мероприятий (отдаются как /uploads/events/...)
├── frontend/             # Клиентская часть (Vanilla JS + Bootstrap 5), отдаётся как статика
├── app.js                # Настройка Express-приложения
├── server.js             # Точка входа
└── package.json
```

---

## Установка

```bash
git clone <ссылка-на-репозиторий>
cd eventhub
npm install
```

## Настройка .env

Скопируйте `.env.example` в `.env` и заполните реальными значениями:

```bash
cp .env.example .env
```

```env
NODE_ENV=development
PORT=5000

MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/eventhub?retryWrites=true&w=majority

JWT_SECRET=long_random_string_change_this
JWT_EXPIRES_IN=7d

RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

CLIENT_URL=http://localhost:5000
```

**Важно:** файл `.env` никогда не должен попадать в Git (он уже указан в `.gitignore`).

## Подключение MongoDB Atlas

1. Зарегистрируйтесь на [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas).
2. Создайте бесплатный кластер (M0).
3. В разделе **Database Access** создайте пользователя базы данных с паролем.
4. В разделе **Network Access** добавьте IP-адрес `0.0.0.0/0` (для разработки) или конкретный IP сервера.
5. Нажмите **Connect → Drivers**, скопируйте строку подключения.
6. Вставьте строку в `MONGO_URI` в файле `.env`, подставив своё имя пользователя, пароль и название базы (`eventhub`).

## Запуск проекта

```bash
npm run dev     # с автоперезапуском (nodemon)
npm start        # обычный запуск
```

После запуска:
- API доступен на `http://localhost:5000/api`
- Frontend доступен на `http://localhost:5000`
- Проверка работоспособности: `GET http://localhost:5000/api/health`

## Тестовые данные (seed)

Для быстрой демонстрации проекта можно заполнить базу тестовыми данными:

```bash
npm run seed
```

Скрипт очищает коллекции `users`, `categories`, `events` и создаёт:

| Роль | Email | Пароль |
|---|---|---|
| Admin | admin@eventhub.com | Admin123! |
| Organizer | organizer@eventhub.com | Organizer123! |
| User | user@eventhub.com | User123! |

плюс 4 категории и 2 демо-мероприятия.

---

## Описание REST API

Базовый URL: `/api`

Все ответы возвращаются в формате:
```json
{ "success": true, "message": "...", "data": { ... } }
```

### Аутентификация
| Метод | Путь | Доступ | Описание |
|---|---|---|---|
| POST | `/auth/register` | Публичный | Регистрация пользователя |
| POST | `/auth/login` | Публичный | Вход, получение JWT |
| GET | `/auth/me` | Auth | Текущий пользователь |

### Мероприятия
| Метод | Путь | Доступ | Описание |
|---|---|---|---|
| GET | `/events` | Публичный | Список с фильтрацией/поиском/пагинацией |
| GET | `/events/:id` | Публичный | Детали мероприятия |
| GET | `/events/organizer/my` | Organizer | Мои мероприятия |
| POST | `/events` | Organizer/Admin | Создать мероприятие (multipart/form-data) |
| PUT | `/events/:id` | Organizer(владелец)/Admin | Обновить мероприятие |
| DELETE | `/events/:id` | Organizer(владелец)/Admin | Удалить мероприятие |
| GET | `/events/:id/participants` | Organizer(владелец)/Admin | Список участников |
| POST | `/events/:id/register` | User | Регистрация на мероприятие |
| DELETE | `/events/:id/register` | User | Отмена регистрации |

### Категории
| Метод | Путь | Доступ | Описание |
|---|---|---|---|
| GET | `/categories` | Публичный | Список категорий |
| POST | `/categories` | Admin | Создать категорию |
| PUT | `/categories/:id` | Admin | Обновить категорию |
| DELETE | `/categories/:id` | Admin | Удалить категорию |

### Отзывы
| Метод | Путь | Доступ | Описание |
|---|---|---|---|
| GET | `/events/:eventId/reviews` | Публичный | Отзывы мероприятия |
| POST | `/events/:eventId/reviews` | User | Оставить отзыв |
| PUT | `/reviews/:id` | Владелец отзыва | Обновить отзыв |
| DELETE | `/reviews/:id` | Владелец отзыва/Admin | Удалить отзыв |

### Пользователи
| Метод | Путь | Доступ | Описание |
|---|---|---|---|
| GET | `/users/profile` | Auth | Профиль |
| PUT | `/users/profile` | Auth | Обновить профиль |
| GET | `/users/favorites` | Auth | Избранные мероприятия |
| POST | `/users/favorites/:eventId` | Auth | Добавить в избранное |
| DELETE | `/users/favorites/:eventId` | Auth | Убрать из избранного |
| GET | `/users/registrations` | Auth | Мои регистрации |
| GET | `/users` | Admin | Список всех пользователей |
| PUT | `/users/:id/block` | Admin | Блокировка/разблокировка |
| PUT | `/users/:id/approve-organizer` | Admin | Подтверждение организатора |

### Уведомления
| Метод | Путь | Доступ | Описание |
|---|---|---|---|
| GET | `/notifications` | Auth | Мои уведомления |
| PUT | `/notifications/read-all` | Auth | Отметить все прочитанными |
| DELETE | `/notifications/:id` | Auth | Удалить уведомление |

### Дашборд / Аналитика
| Метод | Путь | Доступ | Описание |
|---|---|---|---|
| GET | `/dashboard/popular-events` | Публичный | Самые популярные мероприятия |
| GET | `/dashboard/events-by-category` | Публичный | Количество мероприятий по категориям |
| GET | `/dashboard/average-rating` | Публичный | Средний рейтинг по площадке |
| GET | `/dashboard/top-organizers` | Публичный | Лучшие организаторы |
| GET | `/dashboard/registrations-by-month` | Admin | Регистрации по месяцам |
| GET | `/dashboard/admin-stats` | Admin | Общая статистика платформы |

---

## Реализация тем курса MongoDB

| Тема | Где реализовано |
|---|---|
| **CRUD** | Все контроллеры (`eventController`, `categoryController`, `reviewController` и др.) |
| **Моделирование данных** | 6 коллекций (`User`, `Event`, `Category`, `Registration`, `Review`, `Notification`), связи через `ObjectId` + вложенные документы (`Event.location`, `User.favorites`) |
| **Продвинутые операции** | `$set`, `$push`/`$addToSet`, `$pull`, `$inc` через update-pipeline, `findOneAndUpdate()` (атомарное занятие мест), `updateMany()` (массовое прочтение уведомлений), `deleteMany()` (каскадное удаление регистраций) |
| **Составные индексы** | `Event`: `{title,date}`, `{category, location.city}`, `{organizer,status}`; `Registration`: `{user,event}` unique, `{event,status}`; `Review`: `{user,event}` unique, `{event,rating}`; `Notification`: `{recipient,isRead,createdAt}` — назначение каждого описано в комментариях в моделях |
| **Aggregation Pipelines** | Популярные мероприятия, мероприятия по категориям, средний рейтинг, топ организаторов, регистрации по месяцам (`dashboardController.js`), пересчёт рейтинга события (`eventService.js`) |
| **Аутентификация/авторизация** | JWT (`authMiddleware.js`) + RBAC (`roleMiddleware.js`) с тремя ролями |
| **Безопасность** | bcrypt, Helmet, CORS, rate limiting, express-mongo-sanitize (NoSQL Injection), xss-clean (XSS), express-validator, `.env` для секретов |

---

## Безопасность

- Пароли хешируются через `bcryptjs` (never stored in plain text)
- JWT с ограниченным сроком действия
- Ролевая модель доступа (Admin / Organizer / User) на уровне middleware
- Rate limiting: общий лимит на `/api/*` + отдельный, более строгий лимит на `/api/auth/login` и `/api/auth/register`
- `express-mongo-sanitize` удаляет операторы MongoDB (`$`, `.`) из входных данных
- `xss-clean` очищает входные данные от вредоносного HTML/JS
- `helmet` устанавливает защитные HTTP-заголовки
- Все секреты — только в `.env`, никогда не в коде

---

## Деплой

Проект готов к деплою на любой Node.js-хостинг (Render, Railway, Vercel + отдельный сервер, VPS) при условии, что переменные окружения (`MONGO_URI`, `JWT_SECRET` и др.) заданы на стороне хостинга, а MongoDB Atlas настроен на приём подключений с IP хостинга.
