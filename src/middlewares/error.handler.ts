import type { Context } from 'hono';
import { HTTPException } from 'hono/http-exception';
import mongoose from 'mongoose';

export const errorHandler = (err: unknown, c: Context) => {
  console.error(err);

  // Hono HTTPException (e.g. from throw new HTTPException(401, { message: 'Unauthorized' }))
  if (err instanceof HTTPException) {
    return err.getResponse();
  }

  // Mongoose CastError (invalid ObjectId)
  if (err instanceof Error && err.name === 'CastError') {
    return c.json({ message: 'Resource not found', success: false }, 404);
  }

  // Mongoose/MongoDB duplicate key (E11000)
  const mongoErr = err as { code?: number };
  if (typeof mongoErr.code === 'number' && mongoErr.code === 11000) {
    return c.json(
      { message: 'Duplicate field value entered', success: false },
      400,
    );
  }

  // Mongoose validation error
  if (err instanceof Error && err.name === 'ValidationError') {
    const validationErrors = (err as mongoose.Error.ValidationError).errors;
    const errorMessages = Object.values(validationErrors).map(
      (err) => err.message,
    );
    return c.json(
      { message: 'Validation error', errors: errorMessages, success: false },
      400,
    );
  }

  return c.json({ message: 'Internal server error', success: false }, 500);
};
