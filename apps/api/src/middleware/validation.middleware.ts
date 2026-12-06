
import { zValidator } from '@hono/zod-validator';
import type { ZodType } from 'zod';
import { fail } from '../utils/api-response';

export function validateJson<T extends ZodType>(schema: T) {
  return zValidator('json', schema, (result, context) => {
    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      }));

      return context.json(
        fail(
          'VALIDATION_ERROR',
          'Invalid request data.',
          details
        ),
        400
      );
    }
  });
}
