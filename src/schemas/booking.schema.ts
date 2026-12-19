import type { Schema } from 'ajv';

const bookingDatesSchema: Schema = {
  type: 'object',
  required: ['checkin', 'checkout'],
  properties: {
    checkin: { type: 'string' },
    checkout: { type: 'string' },
  },
  additionalProperties: true,
};

export const bookingSchema: Schema = {
  type: 'object',
  required: ['firstname', 'lastname', 'totalprice', 'depositpaid', 'bookingdates'],
  properties: {
    firstname: { type: 'string', minLength: 1 },
    lastname: { type: 'string', minLength: 1 },
    totalprice: { type: 'number' },
    depositpaid: { type: 'boolean' },
    bookingdates: bookingDatesSchema,
    additionalneeds: { type: 'string' },
  },
  additionalProperties: true,
};

export const createBookingResponseSchema: Schema = {
  type: 'object',
  required: ['bookingid', 'booking'],
  properties: {
    bookingid: { type: 'integer' },
    booking: bookingSchema,
  },
  additionalProperties: true,
};

export const bookingIdListSchema: Schema = {
  type: 'array',
  items: {
    type: 'object',
    required: ['bookingid'],
    properties: {
      bookingid: { type: 'integer' },
    },
    additionalProperties: true,
  },
};

export const authResponseSchema: Schema = {
  type: 'object',
  properties: {
    token: { type: 'string', minLength: 1 },
    reason: { type: 'string' },
  },
  additionalProperties: true,
};
