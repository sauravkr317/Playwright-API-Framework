import type { AuthService } from '../services/AuthService';
import { env } from '../config/env';

/**
 * Caches the auth token for the lifetime of a worker/test so the suite
 * does not call `/auth` before every single request.
 *
 * Pass `forceRefresh = true` (or call `clear()`) when a token is rejected
 * with 403 and a fresh one is needed.
 */
export class TokenManager {
  private cachedToken: string | undefined;
  private pendingToken: Promise<string> | undefined;

  constructor(private readonly authService: AuthService) {}

  async getToken(forceRefresh = false): Promise<string> {
    if (forceRefresh) {
      this.clear();
    }

    if (this.cachedToken) {
      return this.cachedToken;
    }

    this.pendingToken ??= this.authService
      .getToken(env.username, env.password)
      .then((token) => {
        this.cachedToken = token;
        return token;
      })
      .finally(() => {
        this.pendingToken = undefined;
      });

    return this.pendingToken;
  }

  clear(): void {
    this.cachedToken = undefined;
    this.pendingToken = undefined;
  }
}
