export type UserRole = 'customer' | 'owner' | 'admin' | 'kitchen_staff' | 'pickup_staff';

export interface ApiHealthResponse {
  service: 'bath-kokka-api';
  status: 'ok';
}

export interface ApiErrorResponse {
  error: {
    code: string;
    message: string;
  };
}
