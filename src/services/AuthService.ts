import { type APIRequestContext, type APIResponse } from '@playwright/test';
import type { AuthResponse } from '../types/booking.types';
import { logger } from '../utils/logger';

/**
 * Client for the `/auth` endpoint.
 * Methods return the raw `APIResponse` so tests can assert on status/body;
 * `getToken` is the convenience wrapper used by the token manager.
 */
export class AuthService {
  constructor(private readonly request: APIRequestContext) {}

  async login(username: string, password: string): Promise<APIResponse> {
    logger.request('POST', '/auth');
    const startedAt = Date.now();
    const response = await this.request.post('/auth', {
      data: { username, password },
    });
    logger.response('POST', '/auth', response.status(), Date.now() - startedAt);
    return response;
  }

  async getToken(username: string, password: string): Promise<string> {
    const response = await this.login(username, password);

    if (!response.ok()) {
      throw new Error(`Authentication failed with status ${response.status()}`);
    }

    const body = (await response.json()) as AuthResponse;
    if (!body.token) {
      throw new Error(`Authentication failed: ${body.reason ?? 'no token returned'}`);
    }

    return body.token;
  }
}
