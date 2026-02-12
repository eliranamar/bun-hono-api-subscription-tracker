import { Hono } from 'hono';

import { connectToDatabase } from './db/mongodb';
import { PORT } from './config/env';
import authRoutes from './routes/auth';
import userRoutes from './routes/users';
import subscriptionsRoutes from './routes/subscriptions';
import { errorHandler } from './middlewares/error.handler';
import { logger } from './middlewares/logger.middleware';

const app = new Hono();

const apiV1 = `/api/v1`;

app.use(logger);

app.route(`${apiV1}/auth`, authRoutes); // /api/v1/auth

app.route(`${apiV1}/users`, userRoutes); // /api/v1/users

app.route(`${apiV1}/subscriptions`, subscriptionsRoutes); // /api/v1/subscriptions

app.get('/', (c) => {
  return c.json({ message: 'Hello Hono!' });
});

app.onError(errorHandler);

connectToDatabase()
  .then(() => {
    console.log(`Database connected successfully`);
  })
  .catch((error) => {
    console.error('Error connecting to database', error);
    process.exit(1);
  });

export default {
  port: PORT,
  fetch: app.fetch,
};
