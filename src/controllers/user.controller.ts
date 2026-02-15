import type { Context } from 'hono';
import mongoose from 'mongoose';
import * as bcrypt from 'bcryptjs';
import * as jwt from 'jsonwebtoken';
import type { SignOptions } from 'jsonwebtoken';

import User from '../models/user.model';

export const getUsers = async (c: Context) => {
  try {
    const users = await User.find();

    return c.json(
      {
        message: 'Users fetched successfully',
        success: true,
        status: 200,
        data: users,
      },
      200,
    );
  } catch (error) {
    return c.json({ message: 'Failed to fetch users', success: false }, 500);
  }
};

export const getUser = async (c: Context) => {
  try {
    const id = c.req.param('id');

    const user = await User.findById(id);

    if (!user) {
      return c.json({ message: 'User not found', success: false }, 404);
    }

    return c.json(
      {
        message: 'User fetched successfully',
        success: true,
        status: 200,
        data: user,
      },
      200,
    );
  } catch (error) {
    return c.json({ message: 'Failed to fetch user', success: false }, 500);
  }
};
