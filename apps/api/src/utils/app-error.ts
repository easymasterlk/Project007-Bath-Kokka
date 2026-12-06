
import type { ContentfulStatusCode } from 'hono/utils/http-status';

/**
 * Custom application error used across backend modules.
 */
export class AppError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly statusCode: ContentfulStatusCode = 500,
    public readonly details?: unknown
  ) {
    super(message);
    this.name = 'AppError';
  }
}
