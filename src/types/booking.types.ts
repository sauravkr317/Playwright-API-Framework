export interface BookingDates {
  checkin: string;
  checkout: string;
}

export interface Booking {
  firstname: string;
  lastname: string;
  totalprice: number;
  depositpaid: boolean;
  bookingdates: BookingDates;
  additionalneeds?: string;
}

/** Payload for PATCH requests — every field is optional. */
export type PartialBooking = Partial<Booking>;

export interface CreateBookingResponse {
  bookingid: number;
  booking: Booking;
}

export interface BookingId {
  bookingid: number;
}

export interface AuthRequest {
  username: string;
  password: string;
}

export interface AuthResponse {
  token?: string;
  reason?: string;
}
