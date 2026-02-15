import type { Context } from 'hono';
import mongoose from 'mongoose';
import * as bcrypt from 'bcryptjs';
import * as jwt from 'jsonwebtoken';
import type { SignOptions } from 'jsonwebtoken';
import User from '../models/user.model';
import { JWT_SECRET, JWT_EXPIRES_IN } from '../config/env';

const MESSAGES = {
  USER_NOT_FOUND: 'User not found',
  INVALID_CREDENTIALS: 'Invalid credentials',
  USER_ALREADY_EXISTS: 'User already exists',
  LOGIN_SUCCESSFUL: 'Login successful',
  LOGOUT_SUCCESSFUL: 'Logout successful',
  USER_CREATED_SUCCESSFULLY: 'User created successfully',
};

export const login = async (c: Context) => {
  try {
    const { email, password } = await c.req.json();

    // Check if user exists
    const user = await User.findOne({ email });

    if (!user) {
      return c.json({ message: MESSAGES.USER_NOT_FOUND, success: false }, 404);
    }

    // Check if password is correct
    const isPasswordCorrect = await bcrypt.compare(password, user.password);

    if (!isPasswordCorrect) {
      return c.json(
        { message: MESSAGES.INVALID_CREDENTIALS, success: false },
        401,
      );
    }

    const token = jwt.sign({ userId: user._id }, JWT_SECRET, {
      expiresIn: JWT_EXPIRES_IN,
    } as SignOptions);

    return c.json(
      {
        message: MESSAGES.LOGIN_SUCCESSFUL,
        success: true,
        status: 200,
        data: { user, token },
      },
      200,
    );
  } catch (error) {
    return c.json(
      { message: MESSAGES.INVALID_CREDENTIALS, success: false },
      401,
    );
  }
};

export const logout = async (c: Context) => {
  return c.json({ message: MESSAGES.LOGOUT_SUCCESSFUL, success: true }, 200);
};

export const signup = async (c: Context) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { name, email, password } = await c.req.json();

    // Check if user already exists
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return c.json(
        { message: MESSAGES.USER_ALREADY_EXISTS, success: false },
        409,
      );
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user
    const user = await User.create(
      [{ name, email, password: hashedPassword }],
      { session },
    );

    const token = jwt.sign({ userId: user[0]._id }, JWT_SECRET, {
      expiresIn: JWT_EXPIRES_IN,
    } as SignOptions);

    await session.commitTransaction();
    await session.endSession();

    return c.json(
      {
        message: MESSAGES.USER_CREATED_SUCCESSFULLY,
        success: true,
        status: 201,
        data: {
          user,
          token,
        },
      },
      201,
    );
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    throw error;
  }
};
