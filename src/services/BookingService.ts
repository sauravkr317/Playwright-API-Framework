import { type APIRequestContext, type APIResponse } from '@playwright/test';
import type { Booking, PartialBooking } from '../types/booking.types';
import type { TokenManager } from '../utils/tokenManager';
import { logger } from '../utils/logger';

/**
 * Client for the `/booking` endpoints.
 *
 * Every method returns the raw `APIResponse` so tests stay in control of
 * assertions. Authorized methods fetch a cached token from the
 * `TokenManager` unless an explicit `token` is passed — passing a token
 * (e.g. an invalid one) is how negative tests simulate auth failures.
 */
export class BookingService {
  constructor(
    private readonly request: APIRequestContext,
    private readonly tokenManager: TokenManager,
  ) {}

  private async authHeaders(token?: string): Promise<{ Cookie: string }> {
    const resolvedToken = token ?? (await this.tokenManager.getToken());
    return { Cookie: `token=${resolvedToken}` };
  }

  private async send(
    method: string,
    path: string,
    action: () => Promise<APIResponse>,
  ): Promise<APIResponse> {
    logger.request(method, path);
    const startedAt = Date.now();
    const response = await action();
    logger.response(method, path, response.status(), Date.now() - startedAt);
    return response;
  }

  getAllBookings(): Promise<APIResponse> {
    return this.send('GET', '/booking', () => this.request.get('/booking'));
  }

  getBooking(bookingId: number): Promise<APIResponse> {
    return this.send('GET', `/booking/${bookingId}`, () =>
      this.request.get(`/booking/${bookingId}`),
    );
  }

  createBooking(payload: Booking): Promise<APIResponse> {
    return this.send('POST', '/booking', () =>
      this.request.post('/booking', { data: payload }),
    );
  }

  updateBooking(bookingId: number, payload: Booking, token?: string): Promise<APIResponse> {
    return this.send('PUT', `/booking/${bookingId}`, async () =>
      this.request.put(`/booking/${bookingId}`, {
        headers: await this.authHeaders(token),
        data: payload,
      }),
    );
  }

  partialUpdateBooking(
    bookingId: number,
    payload: PartialBooking,
    token?: string,
  ): Promise<APIResponse> {
    return this.send('PATCH', `/booking/${bookingId}`, async () =>
      this.request.patch(`/booking/${bookingId}`, {
        headers: await this.authHeaders(token),
        data: payload,
      }),
    );
  }

  deleteBooking(bookingId: number, token?: string): Promise<APIResponse> {
    return this.send('DELETE', `/booking/${bookingId}`, async () =>
      this.request.delete(`/booking/${bookingId}`, {
        headers: await this.authHeaders(token),
      }),
    );
  }
}
