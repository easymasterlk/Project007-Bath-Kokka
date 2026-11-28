/** Middleware example: add a harmless header around the route handler. */
import { createMiddleware } from 'hono/factory';

export const exampleHeaderMiddleware = createMiddleware(async (context, next) => {
  await next();
  context.header('X-Bath-Kokka-Example', 'true');
});
