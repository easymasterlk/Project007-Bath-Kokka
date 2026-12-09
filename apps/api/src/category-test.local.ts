import { Hono } from 'hono';
import type { MiddlewareHandler } from 'hono';
import type { AppEnv } from './types/env';
import { FoodCategoryRoutes } from './routes/categories.routes';
import { errorHandler } from './middleware/error-handler.middleware';
import { FoodItemRoutes } from './routes/food-items.routes';
import { IngredientRoutes } from './routes/ingredients.routes';
const app = new Hono<AppEnv>();

app.onError(errorHandler);

// Mock authorization for isolated local testing only
const testGuard: MiddlewareHandler<AppEnv> = async (context, next) => {
        await next();
    };

app.route(
    '/api/v1/admin/categories',
    FoodCategoryRoutes(testGuard)
);

app.route(
    '/api/v1/admin/foods',
    FoodItemRoutes(testGuard)
);

app.route(
    '/api/v1/admin/ingredients',
    IngredientRoutes(testGuard)
);

export default app;