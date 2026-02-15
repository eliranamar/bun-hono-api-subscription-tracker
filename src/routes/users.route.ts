import { Hono } from 'hono';
import { getUsers, getUser } from '../controllers/user.controller';
import { authorize } from '../middlewares/auth.middleware';

const userRoutes = new Hono();

userRoutes.get('/', authorize, getUsers);

userRoutes.post('/', (c) => {
  return c.json({ message: 'POST create new user' });
});

userRoutes.get('/:id', authorize, getUser);

userRoutes.put('/:id', (c) => {
  return c.json({ message: `PUT update user ${c.req.param('id')}` });
});

userRoutes.delete('/:id', (c) => {
  return c.json({ message: `DELETE delete user ${c.req.param('id')}` });
});

export default userRoutes;
