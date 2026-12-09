
import { Hono } from 'hono';
import { exampleRoutes } from './routes/example.routes';
import { FoodItemRoutes } from './routes/food-items.routes';
import { ok, fail } from './utils/api-response';
import { errorHandler } from './middleware/error-handler.middleware';
import type { AppEnv } from './types/env';
import type { MiddlewareHandler } from 'hono';
import { FoodCategoryRoutes } from './routes/categories.routes';
import { IngredientRoutes } from './routes/ingredients.routes';
const app = new Hono<AppEnv>();

////////////////////////////// temp until complete authentication middleware ///////////////////////////////////
const adminGuard: MiddlewareHandler<AppEnv> =
    async (context) => {
        return context.json(
            fail(
                'AUTH_UNAVAILABLE',
                'Admin authorization is not configured yet.'
            ),
            503
        );
    };

app.route(
    '/api/v1/admin/categories',
    FoodCategoryRoutes(adminGuard)
);

app.route(
    '/api/v1/admin/foods',
    FoodItemRoutes(adminGuard)
);

app.route(
    '/api/v1/admin/ingredients',
    IngredientRoutes(adminGuard)
);
////////////////////////////// temp until complete authentication middleware ///////////////////////////////////

// Centralized error handling
app.onError(errorHandler);

// Handle undefined API routes
app.notFound((context) => {
  return context.json(
    fail('ROUTE_NOT_FOUND', 'The requested route was not found.'), 404
  );
});

// API health check
app.get('/health', (context) => {
  return context.json(
    ok(
      {
        service: 'bath-kokka-api',
        status: 'ok',
      },
      'API is running successfully'
    ),
    200
  );
});

// Database health check
app.get('/health/db', async (context) => {
  try {
    if (!context.env.DB) {
      throw new Error('D1 binding unavailable');
    }

    const row = await context.env.DB
      .prepare('SELECT 1 AS ok')
      .first<{ ok: number }>();

    if (row?.ok !== 1) {
      throw new Error('D1 health query failed');
    }

    return context.json(
      ok(
        {
          service: 'bath-kokka-api',
          status: 'ok',
          database: 'ok',
        },
        'Database connection successful'
      ),
      200
    );
  } catch {
    return context.json(
      fail(
        'DB_UNAVAILABLE',
        'Database health check failed'
      ),
      503
    );
  }
});

// Public, static example only; this route does not use the D1 binding.
app.route('/api/v1/examples', exampleRoutes);

export default app;

app.route('/api/v1/admin/categories', FoodCategoryRoutes(adminGuard));