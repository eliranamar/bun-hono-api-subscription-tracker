import mongoose from 'mongoose';
import type { UserType } from './user.model';

const subscriptionSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Subscription name is required'],
      trim: true,
      minLength: [2, 'Subscription name must be at least 2 characters long'],
      maxLength: [
        100,
        'Subscription name must be less than 100 characters long',
      ],
    },
    price: {
      type: Number,
      required: [true, 'Subscription price is required'],
      min: [0, 'Subscription price must be greater than 0'],
      max: [1000000, 'Subscription price must be less than 1000000'],
    },
    currency: {
      type: String,
      enum: ['USD', 'EUR'],
      default: 'USD',
    },
    frequency: {
      type: String,
      enum: ['daily', 'weekly', 'monthly', 'yearly'],
      default: 'monthly',
    },
    category: {
      type: String,
      enum: ['sports', 'music', 'movies', 'games', 'finance', 'other'],
      default: 'other',
    },
    paymentMethod: {
      type: String,
      enum: ['credit_card', 'debit_card', 'paypal', 'bank_transfer'],
      default: 'credit_card',
    },
    status: {
      type: String,
      enum: ['active', 'expired', 'cancelled'],
      default: 'active',
    },
    startDate: {
      type: Date,
      required: [true, 'Subscription start date is required'],
      validate: {
        validator: function (value: Date) {
          return value <= new Date();
        },
        message: 'Subscription start date must be before or equal to today',
      },
    },
    renewalDate: {
      type: Date,
      // required: [true, 'Subscription renewal date is required'],
      validate: {
        validator: function (value: Date) {
          return value > this.startDate;
        },
        message: 'Subscription renewal date must be after the start date',
      },
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Subscription user is required'],
      index: true,
      validate: {
        validator: function (value: mongoose.Types.ObjectId) {
          return mongoose.Types.ObjectId.isValid(value);
        },
        message: 'Invalid user ID',
      },
    },
  },
  {
    timestamps: true,
  },
);

subscriptionSchema.pre('save', async function () {
  // If the renewal date is not set, set it based on the frequency
  if (!this.renewalDate) {
    const renewalPeriods = {
      daily: 1,
      weekly: 7,
      monthly: 30,
      yearly: 365,
    };

    this.renewalDate = new Date(this.startDate);
    // Add the renewal period to the start date
    this.renewalDate.setDate(
      this.renewalDate.getDate() + renewalPeriods[this.frequency],
    );
  }
  // Automatically update the status if renewal date has passed
  if (this.renewalDate < new Date()) {
    this.status = 'expired';
  }
});

const Subscription = mongoose.model('Subscription', subscriptionSchema);

export type SubscriptionType = mongoose.InferSchemaType<
  typeof subscriptionSchema
> & {
  user: UserType;
};

export default Subscription;
