import { test, expect } from '../src/fixtures/api.fixture';
import { buildBookingPayload } from '../src/utils/testData';
import { assertSchema } from '../src/utils/assertSchema';
import { bookingSchema, createBookingResponseSchema } from '../src/schemas/booking.schema';
import type { Booking, CreateBookingResponse } from '../src/types/booking.types';

test.describe('@smoke @booking-crud', () => {
  test('full lifecycle: create → read → PUT → PATCH → delete → 404', async ({
    bookingService,
  }) => {
    // CREATE
    const initialPayload = buildBookingPayload({
      firstname: 'Jim',
      lastname: 'Brown',
      totalprice: 111,
      depositpaid: true,
      bookingdates: { checkin: '2018-01-01', checkout: '2019-01-01' },
      additionalneeds: 'Breakfast',
    });

    const createResponse = await bookingService.createBooking(initialPayload);
    expect(createResponse.status()).toBe(200);

    const created = (await createResponse.json()) as CreateBookingResponse;
    assertSchema(createBookingResponseSchema, created, 'create booking response');
    const bookingId = created.bookingid;
    expect(created.booking).toEqual(initialPayload);

    try {
      // READ
      const getResponse = await bookingService.getBooking(bookingId);
      expect(getResponse.status()).toBe(200);
      const fetched = (await getResponse.json()) as Booking;
      assertSchema(bookingSchema, fetched, 'GET booking response');
      expect(fetched).toEqual(initialPayload);

      // PUT (full update)
      const putPayload = buildBookingPayload({
        firstname: 'Saurav',
        lastname: 'Gupta',
        totalprice: 222,
        depositpaid: false,
        bookingdates: { checkin: '2024-06-01', checkout: '2024-06-10' },
        additionalneeds: 'Dinner',
      });

      const putResponse = await bookingService.updateBooking(bookingId, putPayload);
      expect(putResponse.status()).toBe(200);
      expect((await putResponse.json()) as Booking).toEqual(putPayload);

      // PATCH (partial update — only the name changes)
      const patchResponse = await bookingService.partialUpdateBooking(bookingId, {
        firstname: 'SAURAV',
        lastname: 'GUPTA',
      });
      expect(patchResponse.status()).toBe(200);

      const patched = (await patchResponse.json()) as Booking;
      expect(patched).toEqual({
        ...putPayload,
        firstname: 'SAURAV',
        lastname: 'GUPTA',
      });
    } finally {
      // DELETE (also exercised as cleanup if an assertion above failed)
      const deleteResponse = await bookingService.deleteBooking(bookingId);
      expect(deleteResponse.status()).toBe(201);
      expect(await deleteResponse.text()).toBe('Created');
    }

    // VERIFY DELETED
    const getAfterDelete = await bookingService.getBooking(bookingId);
    expect(getAfterDelete.status()).toBe(404);
  });
});
