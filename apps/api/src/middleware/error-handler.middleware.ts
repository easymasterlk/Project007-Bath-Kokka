
import type { ErrorHandler } from 'hono';
import { HTTPException } from 'hono/http-exception';
import { AppError } from '../utils/app-error';
import { fail } from '../utils/api-response';

export const errorHandler: ErrorHandler = (error, context) => {
  // Handle known application errors
  if (error instanceof AppError) {
    return context.json(
      fail(error.code, error.message, error.details),
      error.statusCode
    );
  }

  // Handle Hono HTTP exceptions
  if (error instanceof HTTPException && error.status < 500) {
    const response = error.getResponse();

    return new Response(
      JSON.stringify(
        fail(
          error.status === 400 ? 'BAD_REQUEST' : 'HTTP_ERROR',
          error.status === 400
            ? 'Invalid request format.'
            : 'The request could not be processed.'
        )
      ),
      {
        status: error.status,
        headers: new Headers({
          ...Object.fromEntries(response.headers),
          'Content-Type': 'application/json',
        }),
      }
    );
  }

  // Log unexpected server errors
  console.error('Unhandled API error:', error);

  return context.json(
    fail(
      'INTERNAL_SERVER_ERROR',
      'An unexpected error occurred.'
    ),
    500
  );
};
