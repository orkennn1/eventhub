const app = require('./app');
const connectDB = require('./config/db');
const env = require('./config/env');

const startServer = async () => {
  await connectDB();

  const server = app.listen(env.port, () => {
    console.log(`Сервер запущен в режиме ${env.nodeEnv} на порту ${env.port}`);
  });

  // Корректная обработка необработанных отклонений промисов
  process.on('unhandledRejection', (err) => {
    console.error(`Необработанная ошибка: ${err.message}`);
    server.close(() => process.exit(1));
  });
};

startServer();
