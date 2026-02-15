import { Hono } from 'hono';
import { login, logout, signup } from '../controllers/auth.controller';

const authRoutes = new Hono();

authRoutes.post('/login', login);

authRoutes.post('/logout', logout);

authRoutes.post('/signup', signup);

export default authRoutes;
