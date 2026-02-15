import { Hono } from 'hono';
import { rateLimiter } from 'hono-rate-limiter';

import { connectToDatabase } from './db/mongodb';
import { PORT } from './config/env';
import authRoutes from './routes/auth.route';
import userRoutes from './routes/users.route';
import subscriptionsRoutes from './routes/subscriptions.route';
import workflowRoutes from './routes/workflow.route';
import { errorHandler } from './middlewares/error.handler';
import { logger } from './middlewares/logger.middleware';

const app = new Hono();

const apiV1 = `/api/v1`;

// Todo: migrate to Arcjet rate limiter
app.use(
  rateLimiter({
    windowMs: 15 * 60 * 1000, // 15 minutes
    limit: 100, // Limit each client to 100 requests per window
    keyGenerator: (c) => c.req.header('x-forwarded-for') ?? '', // Use IP address as key
  }),
);

app.use(logger);

app.route(`${apiV1}/auth`, authRoutes); // /api/v1/auth

app.route(`${apiV1}/users`, userRoutes); // /api/v1/users

app.route(`${apiV1}/subscriptions`, subscriptionsRoutes); // /api/v1/subscriptions

app.route(`${apiV1}/workflows`, workflowRoutes); // /api/v1/workflow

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
