import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'User name is required'],
      trim: true,
      minLength: [2, 'User name must be at least 2 characters long'],
      maxLength: [50, 'User name must be less than 50 characters long'],
    },
    email: {
      type: String,
      required: [true, 'User email is required'],
      trim: true,
      unique: true,
      lowercase: true,
      minLength: 5,
      maxLength: 255,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },
    password: {
      type: String,
      required: [true, 'User password is required'],
      minlength: [8, 'User password must be at least 8 characters long'],
      maxlength: [255, 'User password must be less than 255 characters long'],
    },
  },
  {
    timestamps: true,
  },
);

export type UserType = mongoose.InferSchemaType<typeof userSchema>;

const User = mongoose.model<UserType>('User', userSchema);

export default User;

// {
//   "name": "John Doe",
//   "email": "john.doe@example.com",
//   "password": "password"
// }
