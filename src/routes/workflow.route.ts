import { Hono } from 'hono';

import { sendReminders } from '../controllers/workflow.controller';

const workflowRoutes = new Hono();

workflowRoutes.post('/subscription/reminder', sendReminders);

export default workflowRoutes;
