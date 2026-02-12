import type { Context } from 'hono';
import { MongooseError } from 'mongoose';

export const errorMiddleware = (err: MongooseError, c: Context) => {
  console.error(err);

  try {
    let error = { ...err };
    error.message = err.message;

    // Log to console for dev
    console.error(err);

    // Mongoose bad ObjectId
    if (err.name === 'CastError') {
      const message = `Resource not found`;
      error = new Error(message);

      return c.json({ message: error.message }, 404 as const);
    }

    // @ts-ignore
    if (err.code === 11000) {
      const message = `Duplicate field value entered`;
      error = new Error(message);

      return c.json({ message: error.message }, 400 as const);
    }
  } catch (error) {
    console.error('Error in error middleware', error);
    return c.json({ message: 'Internal server error' }, 500);
  }
};
