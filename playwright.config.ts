import { defineConfig } from '@playwright/test';
import { env } from './src/config/env';

/**
 * Production-style Playwright configuration for API testing.
 * API tests use the built-in `request` fixture only — no browser project
 * is required, which keeps runs fast and parallel-safe.
 *
 * @see https://playwright.dev/docs/test-configuration
 */
export default defineConfig({
  testDir: './tests',
  outputDir: 'test-results',

  /* Tests create and clean up their own bookings, so they can run in parallel. */
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 1,
  workers: process.env.CI ? 1 : undefined,

  timeout: 60_000,
  expect: { timeout: 10_000 },

  reporter: process.env.CI
    ? [['list'], ['html', { open: 'never' }]]
    : [['list'], ['html', { open: 'never' }]],

  use: {
    baseURL: env.baseURL,
    extraHTTPHeaders: {
      Accept: 'application/json',
    },
    trace: 'on-first-retry',
  },

  projects: [
    {
      name: 'api',
    },
  ],
});
