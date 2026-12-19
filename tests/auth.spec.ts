import { test, expect } from '../src/fixtures/api.fixture';
import { env } from '../src/config/env';
import { assertSchema } from '../src/utils/assertSchema';
import { authResponseSchema } from '../src/schemas/booking.schema';
import type { AuthResponse } from '../src/types/booking.types';

test.describe('@smoke @auth', () => {
  test('POST /auth returns a token for valid credentials', async ({ authService }) => {
    const response = await authService.login(env.username, env.password);

    expect(response.status()).toBe(200);
    await expect(response).toBeOK();

    const body = (await response.json()) as AuthResponse;
    assertSchema(authResponseSchema, body, 'auth response');
    expect(body.token).toBeTruthy();
  });

  test('@negative POST /auth rejects invalid credentials', async ({ authService }) => {
    const response = await authService.login(env.username, 'wrong-password');

    // Restful Booker returns 200 with a reason instead of a token.
    expect(response.status()).toBe(200);

    const body = (await response.json()) as AuthResponse;
    expect(body.token).toBeUndefined();
    expect(body.reason).toBe('Bad credentials');
  });
});
