import { Context } from 'hono';

import Subscription from '../models/subsciption.model';
import workflowClient from '../config/upstash';
import { SERVER_URL } from '../config/env';

export const createSubscription = async (c: Context) => {
  const subsciptionData = await c.req.json();
  console.log({ subsciptionData });
  console.log({ user: c.get('user') });

  const subscription = await Subscription.create({
    ...subsciptionData,
    user: c.get('user')?._id,
  });

  const { workflowRunId } = await workflowClient.trigger({
    url: `${SERVER_URL}/api/v1/workflows/subscription/reminder`,
  });

  return c.json(
    {
      message: 'Subscription created successfully',
      success: true,
      status: 201,
      data: { subscription, workflowRunId },
    },
    201,
  );
};

export const getUserSubscriptions = async (c: Context) => {
  const userId = c.req.param('id');

  if (c.get('user')?._id.toString() !== userId) {
    return c.json(
      {
        message: 'Unauthorized. You are not the owner of this account.',
        success: false,
        status: 401,
      },
      401,
    );
  }

  const subscriptions = await Subscription.find({ user: userId });
  return c.json({
    message: 'User subscriptions fetched successfully',
    success: true,
    status: 200,
    data: subscriptions,
  });
};
