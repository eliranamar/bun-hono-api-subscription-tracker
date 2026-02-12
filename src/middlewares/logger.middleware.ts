// src/middlewares/logger.ts
import type { Context } from 'hono';

export const logger = async (c: Context, next: () => Promise<void>) => {
  const start = Date.now();
  await next();
  console.log(`${c.req.method} ${c.req.path} - ${Date.now() - start}ms`);
  return c.res;
};
