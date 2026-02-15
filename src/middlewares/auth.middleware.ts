import { Context } from 'hono';
import * as jwt from 'jsonwebtoken';

import { JWT_SECRET } from '../config/env';
import User from '../models/user.model';

/**
 * Middleware to authorize requests
//  * It checks if the request has a valid JWT token in the Authorization header
 */
export const authorize = async (c: Context, next: () => Promise<void>) => {
  const token = c.req.header('Authorization')?.split(' ')?.[1];

  if (!token) {
    return c.json({ message: 'Unauthorized', success: false }, 401);
  }

  const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };

  if (!decoded) {
    return c.json({ message: 'Unauthorized', success: false }, 401);
  }

  const user = await User.findById(decoded.userId);

  if (!user) {
    return c.json({ message: 'Unauthorized', success: false }, 401);
  }

  c.set('user', user);

  await next();
};
