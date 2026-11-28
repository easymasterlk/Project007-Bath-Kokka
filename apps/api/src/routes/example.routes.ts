/** Route layer example: HTTP input, status codes, and response only. */
import { Hono } from 'hono';
import { exampleHeaderMiddleware } from '../middleware/example-header.middleware';
import { getExample } from '../modules/example.service';
import { isValidExampleId } from '../schemas/example.schema';
import { fail, ok } from '../utils/api-response';

export const exampleRoutes = new Hono();

exampleRoutes.use('*', exampleHeaderMiddleware);

exampleRoutes.get('/:id', async (context) => {
  const id = context.req.param('id');

  if (!isValidExampleId(id)) {
    return context.json(fail('INVALID_EXAMPLE_ID', 'Use 1-40 lowercase letters, numbers or hyphens.'), 400);
  }

  const record = await getExample(id);
  if (!record) {
    return context.json(fail('EXAMPLE_NOT_FOUND', 'The example was not found.'), 404);
  }

  return context.json(ok(record), 200);
});
