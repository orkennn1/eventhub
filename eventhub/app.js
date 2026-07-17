const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const mongoSanitize = require('express-mongo-sanitize');
const xss = require('xss-clean');
const rateLimit = require('express-rate-limit');
const path = require('path');

const env = require('./config/env');
const { notFound, errorHandler } = require('./middlewares/errorMiddleware');
const apiRoutes = require('./routes');

const app = express();

// --- Безопасность ---
// helmet() по умолчанию ставит строгий Content-Security-Policy, который блокирует
// загрузку Bootstrap с CDN и инлайн-скрипты на страницах фронтенда.
// Разрешаем конкретно то, что реально использует наш фронтенд.
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'", 'https://cdn.jsdelivr.net'],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://cdn.jsdelivr.net', 'https://fonts.googleapis.com'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com', 'https://cdn.jsdelivr.net'],
        imgSrc: ["'self'", 'data:', 'blob:'],
        connectSrc: ["'self'"],
      },
    },
  })
);
app.use(
  cors({
    origin: env.clientUrl === '*' ? true : env.clientUrl,
    credentials: true,
  })
);
app.use(mongoSanitize()); // Удаляет операторы MongoDB ($, .) из req.body/query/params
app.use(xss()); // Очищает входные данные от вредоносного HTML/JS

// Ограничение частоты запросов - защита от брутфорса и DDoS
const limiter = rateLimit({
  windowMs: env.rateLimitWindowMs,
  max: env.rateLimitMaxRequests,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Слишком много запросов с этого IP, попробуйте позже' },
});
app.use('/api', limiter);

// Более строгий лимит на аутентификацию - защита от подбора пароля
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Слишком много попыток входа, попробуйте позже' },
});
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);

// --- Парсинг тела запроса ---
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// --- Логирование ---
if (env.nodeEnv === 'development') {
  app.use(morgan('dev'));
}

// --- Статические файлы ---
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use(express.static(path.join(__dirname, 'frontend')));

// --- Health check ---
app.get('/api/health', (req, res) => {
  res.status(200).json({ success: true, message: 'EventHub API работает' });
});

// --- API роуты ---
app.use('/api', apiRoutes);

// --- Обработка ошибок (всегда в конце) ---
app.use(notFound);
app.use(errorHandler);

module.exports = app;