import { test, expect } from '../src/fixtures/api.fixture';
import { assertSchema } from '../src/utils/assertSchema';
import { bookingIdListSchema, bookingSchema } from '../src/schemas/booking.schema';
import type { Booking, BookingId } from '../src/types/booking.types';

test.describe('@smoke @booking-read', () => {
  test('GET /booking returns a list of booking ids', async ({ bookingService }) => {
    const response = await bookingService.getAllBookings();

    expect(response.status()).toBe(200);
    await expect(response).toBeOK();

    const body = (await response.json()) as BookingId[];
    assertSchema(bookingIdListSchema, body, 'booking id list');
    expect(Array.isArray(body)).toBe(true);
    expect(body.length).toBeGreaterThan(0);
    expect(body[0]).toHaveProperty('bookingid');
  });

  test('GET /booking/:id returns the booking', async ({ bookingService, testBooking }) => {
    const response = await bookingService.getBooking(testBooking.bookingid);

    expect(response.status()).toBe(200);
    await expect(response).toBeOK();

    const body = (await response.json()) as Booking;
    assertSchema(bookingSchema, body, 'booking response');
    expect(body).toEqual(testBooking.booking);
  });
});
