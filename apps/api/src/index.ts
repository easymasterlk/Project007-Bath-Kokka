import { Hono } from 'hono';
import { exampleRoutes } from './routes/example.routes';

type Bindings = { DB: D1Database };

const app = new Hono<{ Bindings: Bindings }>();

app.get('/health', (context) =>
  context.json({ service: 'bath-kokka-api', status: 'ok' } as const)
);

app.get('/health/db', async (context) => {
  try {
    if (!context.env.DB) throw new Error('D1 binding unavailable');
    const row = await context.env.DB.prepare('SELECT 1 AS ok').first<{ ok: number }>();
    if (row?.ok !== 1) throw new Error('D1 health query failed');
    return context.json({ service: 'bath-kokka-api', status: 'ok', database: 'ok' } as const);
  } catch {
    return context.json(
      { error: { code: 'DB_UNAVAILABLE', message: 'Database health check failed' } },
      503
    );
  }
});

// Public, static example only; this route does not use the D1 binding.
app.route('/api/v1/examples', exampleRoutes);

export default app;
