import mongoose from 'mongoose';
import { MONGO_URI, NODE_ENV } from '../config/env';

export const connectToDatabase = async () => {
  if (!MONGO_URI) {
    throw new Error('MONGO_URI is not set');
  }
  try {
    await mongoose.connect(MONGO_URI);
    console.log(`Connected to MongoDB in ${NODE_ENV} mode`);
  } catch (error) {
    console.error('Error connecting to MongoDB', error);
    throw error;
  }
};

export const disconnectFromDatabase = async () => {
  await mongoose.disconnect();
  console.log(`Disconnected from MongoDB in ${NODE_ENV} mode`);
};
