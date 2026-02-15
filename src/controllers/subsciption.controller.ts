import { Context } from 'hono';

import Subscription from '../models/subsciption.model';

export const createSubscription = async (c: Context) => {
  const subsciptionData = await c.req.json();
  console.log({ subsciptionData });

  const subscription = await Subscription.create({
    ...subsciptionData,
    user: c.get('user')?._id,
  });

  return c.json(
    {
      message: 'Subscription created successfully',
      success: true,
      status: 201,
      data: subscription,
    },
    201,
  );
};
