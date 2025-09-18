import { apiRequest } from './http';

export type LoginRequest = { email: string; password: string; role: 'recruiter' | 'hr' | 'both' };
export type LoginResponse = { _id: string; name: string; email: string; role: string; token: string };

export async function loginBackend(payload: LoginRequest): Promise<LoginResponse> {
  return apiRequest<LoginResponse>('/api/v1/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}


