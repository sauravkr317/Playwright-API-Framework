import { test, expect } from '../src/fixtures/api.fixture';
import { buildBookingPayload } from '../src/utils/testData';

const INVALID_TOKEN = 'invalid-token';

test.describe('@negative @booking-negative', () => {
  test('PUT /booking/:id rejects an invalid token', async ({ bookingService, testBooking }) => {
    const response = await bookingService.updateBooking(
      testBooking.bookingid,
      buildBookingPayload(),
      INVALID_TOKEN,
    );

    expect(response.status()).toBe(403);
  });

  test('PATCH /booking/:id rejects an invalid token', async ({ bookingService, testBooking }) => {
    const response = await bookingService.partialUpdateBooking(
      testBooking.bookingid,
      { firstname: 'ShouldNotApply' },
      INVALID_TOKEN,
    );

    expect(response.status()).toBe(403);
  });

  test('DELETE /booking/:id rejects an invalid token and keeps the booking', async ({
    bookingService,
    testBooking,
  }) => {
    const response = await bookingService.deleteBooking(
      testBooking.bookingid,
      INVALID_TOKEN,
    );
    expect(response.status()).toBe(403);

    const getResponse = await bookingService.getBooking(testBooking.bookingid);
    expect(getResponse.status()).toBe(200);
  });

  test('GET /booking/:id returns 404 for a non-existent booking', async ({ bookingService }) => {
    const response = await bookingService.getBooking(999_999_999);

    expect(response.status()).toBe(404);
  });
});
