import dotenv from 'dotenv';

dotenv.config();

/**
 * Centralised environment configuration.
 * Values come from `.env` (see `.env.example`); the defaults point at the
 * public Restful Booker demo API so the suite runs out of the box.
 */
export const env = {
  name: process.env.API_ENV ?? 'dev',
  baseURL: process.env.API_BASE_URL ?? 'https://restful-booker.herokuapp.com',
  username: process.env.API_USERNAME ?? 'admin',
  password: process.env.API_PASSWORD ?? 'password123',
} as const;
