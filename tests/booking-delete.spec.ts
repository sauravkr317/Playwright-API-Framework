import { test, expect } from '../src/fixtures/api.fixture';

test.describe('@smoke @booking-delete', () => {
  test('DELETE /booking/:id deletes the booking', async ({ bookingService, testBooking }) => {
    const response = await bookingService.deleteBooking(testBooking.bookingid);

    // Restful Booker returns 201 with plain-text body "Created" on DELETE.
    expect(response.status()).toBe(201);
    await expect(response).toBeOK();
    expect(await response.text()).toBe('Created');

    const getResponse = await bookingService.getBooking(testBooking.bookingid);
    expect(getResponse.status()).toBe(404);
  });
});
