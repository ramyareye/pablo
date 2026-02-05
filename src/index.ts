import { Hono } from 'hono';
import { reportsApi } from './routes/reports';
import type { Bindings } from './types/env';

const app = new Hono<{ Bindings: Bindings }>();

app.get('/', (c) => c.json({ ok: true, service: 'pablo-api' }));

app.route('/api/reports', reportsApi);

export default app;
