import { faker } from '@faker-js/faker';
import type { Booking } from '../types/booking.types';

const ADDITIONAL_NEEDS = ['Breakfast', 'Dinner', 'Breakfast, Lunch, Dinner', 'Late checkout'];

/**
 * Booking payload factory (builder pattern).
 *
 * Generates a valid booking by default; pass overrides to vary any field,
 * including nested `bookingdates`:
 *
 *   buildBookingPayload({ firstname: 'Saurav', bookingdates: { checkin: '2024-01-01' } })
 */
export function buildBookingPayload(overrides: Partial<Booking> = {}): Booking {
  const defaults: Booking = {
    firstname: faker.person.firstName(),
    lastname: faker.person.lastName(),
    totalprice: faker.number.int({ min: 50, max: 5000 }),
    depositpaid: faker.datatype.boolean(),
    bookingdates: {
      checkin: '2024-01-01',
      checkout: '2024-01-05',
    },
    additionalneeds: faker.helpers.arrayElement(ADDITIONAL_NEEDS),
  };

  return {
    ...defaults,
    ...overrides,
    bookingdates: {
      ...defaults.bookingdates,
      ...overrides.bookingdates,
    },
  };
}
