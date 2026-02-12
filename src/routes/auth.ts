import { Hono } from 'hono';

const authRoutes = new Hono();

authRoutes.get('/login', (c) => {
  return c.json({ message: 'Login' });
});

authRoutes.post('/logout', (c) => {
  return c.json({ message: 'Logout' });
});

authRoutes.get('/signup', (c) => {
  return c.json({ message: 'Signup' });
});

export default authRoutes;
