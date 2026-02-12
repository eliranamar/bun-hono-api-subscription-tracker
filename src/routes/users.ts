import { Hono } from 'hono';

const userRoutes = new Hono();

userRoutes.get('/', (c) => {
  return c.json({ message: 'GET Users route' });
});

userRoutes.post('/', (c) => {
  return c.json({ message: 'POST create new user' });
});

userRoutes.get('/:id', (c) => {
  return c.json({ message: `GET User route ${c.req.param('id')}` });
});

userRoutes.put('/:id', (c) => {
  return c.json({ message: `PUT update user ${c.req.param('id')}` });
});

userRoutes.delete('/:id', (c) => {
  return c.json({ message: `DELETE delete user ${c.req.param('id')}` });
});

export default userRoutes;
