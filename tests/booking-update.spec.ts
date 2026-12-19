import { test, expect } from '../src/fixtures/api.fixture';
import { buildBookingPayload } from '../src/utils/testData';
import { assertSchema } from '../src/utils/assertSchema';
import { bookingSchema } from '../src/schemas/booking.schema';
import type { Booking } from '../src/types/booking.types';

test.describe('@booking-update', () => {
  test('@smoke PUT /booking/:id fully replaces a booking', async ({
    bookingService,
    testBooking,
  }) => {
    const payload = buildBookingPayload({
      firstname: 'Saurav',
      lastname: 'Gupta',
      totalprice: 111,
      depositpaid: true,
      bookingdates: { checkin: '2018-01-01', checkout: '2019-01-01' },
      additionalneeds: 'Dinner',
    });

    const response = await bookingService.updateBooking(testBooking.bookingid, payload);

    expect(response.status()).toBe(200);
    await expect(response).toBeOK();

    const body = (await response.json()) as Booking;
    assertSchema(bookingSchema, body, 'PUT booking response');
    expect(body).toEqual(payload);
  });

  test('@smoke PATCH /booking/:id partially updates a booking', async ({
    bookingService,
    testBooking,
  }) => {
    const patchPayload = { firstname: 'SAURAV', lastname: 'GUPTA' };

    const response = await bookingService.partialUpdateBooking(
      testBooking.bookingid,
      patchPayload,
    );

    expect(response.status()).toBe(200);
    await expect(response).toBeOK();

    const body = (await response.json()) as Booking;
    assertSchema(bookingSchema, body, 'PATCH booking response');
    expect(body.firstname).toBe(patchPayload.firstname);
    expect(body.lastname).toBe(patchPayload.lastname);

    // Fields not sent in the PATCH must remain unchanged.
    expect(body.totalprice).toBe(testBooking.booking.totalprice);
    expect(body.depositpaid).toBe(testBooking.booking.depositpaid);
    expect(body.bookingdates).toEqual(testBooking.booking.bookingdates);
    expect(body.additionalneeds).toBe(testBooking.booking.additionalneeds);
  });
});
