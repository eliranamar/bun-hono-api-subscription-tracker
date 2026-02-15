import { Context } from 'hono';
import * as jwt from 'jsonwebtoken';
import type { JsonWebTokenError } from 'jsonwebtoken';

import { JWT_SECRET } from '../config/env';
import User from '../models/user.model';

const ERROR_MESSAGES = {
  TOKEN_EXPIRED: 'Token expired',
  INVALID_TOKEN: 'Invalid token',
  UNAUTHORIZED: 'Unauthorized',
};
/**
 * Middleware to authorize requests
//  * It checks if the request has a valid JWT token in the Authorization header
 */
export const authorize = async (c: Context, next: () => Promise<void>) => {
  try {
    const token = c.req.header('Authorization')?.split(' ')?.[1];

    if (!token) {
      return c.json(
        { message: ERROR_MESSAGES.UNAUTHORIZED, success: false },
        401,
      );
    }

    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };

    console.log({ decoded });

    if (!decoded) {
      return c.json(
        { message: ERROR_MESSAGES.UNAUTHORIZED, success: false },
        401,
      );
    }

    const user = await User.findById(decoded.userId);

    if (!user) {
      return c.json(
        { message: ERROR_MESSAGES.UNAUTHORIZED, success: false },
        401,
      );
    }

    c.set('user', user);

    await next();
  } catch (e) {
    const error = e as JsonWebTokenError;
    console.error('Error in authorize middleware', error);
    if (error.name === 'TokenExpiredError') {
      return c.json(
        { message: ERROR_MESSAGES.TOKEN_EXPIRED, success: false },
        401,
      );
    }

    if (error.name === 'JsonWebTokenError') {
      return c.json(
        { message: ERROR_MESSAGES.INVALID_TOKEN, success: false },
        401,
      );
    }

    return c.json(
      { message: ERROR_MESSAGES.UNAUTHORIZED, success: false },
      401,
    );
  }
};
