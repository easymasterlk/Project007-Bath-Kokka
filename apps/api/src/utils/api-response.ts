
/**
 * Standard API response utilities.
 * Used across all Bath Kokka backend modules.
 */

export function ok<T>(
  data: T,
  message = 'Request successful'
) {
  return {
    success: true as const,
    message,
    data,
  };
}

export function fail(
  code: string,
  message: string,
  details?: unknown
) {
  return {
    success: false as const,
    error: {
      code,
      message,
      ...(details !== undefined ? { details } : {}),
    },
  };
}
