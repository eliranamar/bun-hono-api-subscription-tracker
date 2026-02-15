import { Hono } from 'hono';

import { authorize } from '../middlewares/auth.middleware';
import { createSubscription } from '../controllers/subsciption.controller';

const subscriptionsRoutes = new Hono();

subscriptionsRoutes.get('/', (c) => {
  return c.json({ message: 'GET Subscriptions route' });
});

subscriptionsRoutes.post('/', authorize, createSubscription);

subscriptionsRoutes.get('/:id', (c) => {
  return c.json({ message: `GET Subscription route ${c.req.param('id')}` });
});

subscriptionsRoutes.put('/:id', (c) => {
  return c.json({ message: `PUT update subscription ${c.req.param('id')}` });
});

subscriptionsRoutes.delete('/:id', (c) => {
  return c.json({ message: `DELETE delete subscription ${c.req.param('id')}` });
});

subscriptionsRoutes.get('/user/:userId', (c) => {
  return c.json({
    message: `GET Subscriptions for user ${c.req.param('userId')}`,
  });
});

subscriptionsRoutes.get('/upcoming-renewals', (c) => {
  return c.json({ message: 'GET Upcoming renewals' });
});

export default subscriptionsRoutes;
