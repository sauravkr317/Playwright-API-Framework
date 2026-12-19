import { test, expect } from '../src/fixtures/api.fixture';
import { buildBookingPayload } from '../src/utils/testData';
import { assertSchema } from '../src/utils/assertSchema';
import { createBookingResponseSchema } from '../src/schemas/booking.schema';
import type { CreateBookingResponse } from '../src/types/booking.types';

test.describe('@smoke @booking-create', () => {
  test('POST /booking creates a booking and echoes the payload', async ({ bookingService }) => {
    const payload = buildBookingPayload({
      firstname: 'Saurav',
      lastname: 'Gupta',
      totalprice: 1000,
      depositpaid: true,
      bookingdates: { checkin: '2018-01-01', checkout: '2019-01-01' },
      additionalneeds: 'Breakfast, Lunch, Dinner',
    });

    let bookingId: number | undefined;
    try {
      const response = await bookingService.createBooking(payload);

      expect(response.status()).toBe(200);
      await expect(response).toBeOK();

      const body = (await response.json()) as CreateBookingResponse;
      bookingId = body.bookingid;

      assertSchema(createBookingResponseSchema, body, 'create booking response');
      expect(body.bookingid).toBeGreaterThan(0);
      expect(body.booking).toEqual(payload);
    } finally {
      if (bookingId !== undefined) {
        await bookingService.deleteBooking(bookingId);
      }
    }
  });

  for (const depositpaid of [true, false]) {
    test(`POST /booking accepts depositpaid=${depositpaid}`, async ({ bookingService }) => {
      const payload = buildBookingPayload({ depositpaid });

      let bookingId: number | undefined;
      try {
        const response = await bookingService.createBooking(payload);
        expect(response.status()).toBe(200);

        const body = (await response.json()) as CreateBookingResponse;
        bookingId = body.bookingid;

        expect(body.booking.depositpaid).toBe(depositpaid);
      } finally {
        if (bookingId !== undefined) {
          await bookingService.deleteBooking(bookingId);
        }
      }
    });
  }
});
