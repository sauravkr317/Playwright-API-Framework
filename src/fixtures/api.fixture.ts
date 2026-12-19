import { test as base, expect } from '@playwright/test';
import { AuthService } from '../services/AuthService';
import { BookingService } from '../services/BookingService';
import { TokenManager } from '../utils/tokenManager';
import { buildBookingPayload } from '../utils/testData';
import type { CreateBookingResponse } from '../types/booking.types';

interface ApiFixtures {
  authService: AuthService;
  tokenManager: TokenManager;
  authToken: string;
  bookingService: BookingService;
  /**
   * A freshly created booking for the test. It is automatically deleted
   * after the test, so tests never depend on shared/global data.
   */
  testBooking: CreateBookingResponse;
}

export const test = base.extend<ApiFixtures>({
  authService: async ({ request }, use) => {
    await use(new AuthService(request));
  },

  tokenManager: async ({ authService }, use) => {
    await use(new TokenManager(authService));
  },

  authToken: async ({ tokenManager }, use) => {
    await use(await tokenManager.getToken());
  },

  bookingService: async ({ request, tokenManager }, use) => {
    await use(new BookingService(request, tokenManager));
  },

  testBooking: async ({ bookingService }, use) => {
    const payload = buildBookingPayload();
    const response = await bookingService.createBooking(payload);
    expect(response.status(), 'testBooking setup: create booking').toBe(200);

    const created = (await response.json()) as CreateBookingResponse;
    await use(created);

    // Best-effort cleanup — ignore failures if the test already deleted it.
    await bookingService.deleteBooking(created.bookingid).catch(() => undefined);
  },
});

export { expect };
