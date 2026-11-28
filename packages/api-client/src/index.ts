import type { ApiHealthResponse } from '@bath-kokka/shared-types';

export class ApiClientError extends Error {
  constructor(message: string, public readonly status?: number) {
    super(message);
    this.name = 'ApiClientError';
  }
}

export async function fetchHealth(baseUrl: string, request: typeof fetch = fetch): Promise<ApiHealthResponse> {
  if (!baseUrl) throw new ApiClientError('API base URL is not configured.');

  let url: URL;
  try {
    url = new URL('/health', baseUrl);
  } catch {
    throw new ApiClientError('API base URL is invalid.');
  }

  let response: Response;
  try {
    response = await request(url);
  } catch {
    throw new ApiClientError('Could not reach the API. Check the URL and network connection.');
  }

  if (!response.ok) throw new ApiClientError('API health check failed.', response.status);

  try {
    const body: unknown = await response.json();
    if (
      typeof body === 'object' && body !== null &&
      'service' in body && body.service === 'bath-kokka-api' &&
      'status' in body && body.status === 'ok'
    ) {
      return { service: 'bath-kokka-api', status: 'ok' };
    }
  } catch {
    // Return a controlled error below for invalid JSON or response shape.
  }
  throw new ApiClientError('API returned an invalid health response.');
}
