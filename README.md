# API_Framework

A production-style Playwright API test framework for the [Restful Booker](https://restful-booker.herokuapp.com) API, evolved from the endpoint tests in `Project_2`.

## Endpoints covered

| Method | Endpoint | Service method |
|---|---|---|
| POST | `/auth` | `AuthService.login()` / `getToken()` |
| GET | `/booking` | `BookingService.getAllBookings()` |
| GET | `/booking/:id` | `BookingService.getBooking(id)` |
| POST | `/booking` | `BookingService.createBooking(payload)` |
| PUT | `/booking/:id` | `BookingService.updateBooking(id, payload)` |
| PATCH | `/booking/:id` | `BookingService.partialUpdateBooking(id, payload)` |
| DELETE | `/booking/:id` | `BookingService.deleteBooking(id)` |

## Structure

```
API_Framework/
├── playwright.config.ts          # envs, retries, timeouts, reporters, tags
├── .env.example                  # copy to .env (base URL + credentials per environment)
├── src/
│   ├── config/env.ts             # centralised env config (dotenv)
│   ├── types/booking.types.ts    # Booking, CreateBookingResponse, AuthRequest/Response...
│   ├── schemas/booking.schema.ts # JSON Schemas for contract validation (AJV)
│   ├── services/
│   │   ├── AuthService.ts        # /auth client
│   │   └── BookingService.ts     # /booking client (returns raw APIResponse)
│   ├── fixtures/api.fixture.ts   # test.extend(): authService, bookingService, authToken, testBooking
│   └── utils/
│       ├── tokenManager.ts       # cached auth token (one /auth call, reused)
│       ├── testData.ts           # buildBookingPayload() factory (Faker + overrides)
│       ├── assertSchema.ts       # expect-style JSON-schema assertion
│       └── logger.ts             # request/response logging (secrets never logged)
└── tests/
    ├── auth.spec.ts              # @smoke @auth (+ @negative bad credentials)
    ├── booking-create.spec.ts    # POST /booking (+ data-driven depositpaid true/false)
    ├── booking-read.spec.ts      # GET all ids, GET by id
    ├── booking-update.spec.ts    # PUT full update, PATCH partial update
    ├── booking-delete.spec.ts    # DELETE + verify 404
    ├── booking-crud.spec.ts      # full lifecycle: create → read → PUT → PATCH → delete → 404
    └── booking-negative.spec.ts  # @negative invalid token (403), unknown id (404)
```

## Setup

```bash
npm install
copy .env.example .env   # Windows; on macOS/Linux: cp .env.example .env
```

`.env` defaults point at the public Restful Booker demo API, so it runs out of the box. Point `API_BASE_URL` / `API_USERNAME` / `API_PASSWORD` at any environment.

## Running

```bash
npm test               # whole suite
npm run test:smoke      # --grep @smoke
npm run test:negative   # --grep @negative
npm run test:auth
npm run test:booking
npm run typecheck       # tsc --noEmit
npm run show-report     # open the HTML report from the last run
```

## Key design points

- **Service layer over raw requests** — tests assert business behaviour; URL/header mechanics live in `BookingService`/`AuthService`.
- **Token caching** — `TokenManager` calls `/auth` once per worker and reuses the token (`Cookie: token=...`), instead of repeating the login call in every test. Call `tokenManager.clear()` / `getToken(true)` to force a refresh.
- **Isolated test data** — the `testBooking` fixture creates a fresh booking per test and deletes it afterwards, so tests are parallel-safe and never depend on shared ids like `/booking/1`.
- **Contract validation** — responses are checked against JSON Schemas (`src/schemas`) in addition to value assertions.
- **Typed payloads** — factories (`buildBookingPayload(overrides)`) generate valid bookings with Faker; override any field, including nested `bookingdates`.

## Adding a new endpoint/test

1. Add a method to the relevant service (return the raw `APIResponse`).
2. Add/extend a JSON schema if the response shape is new.
3. Write the test in `tests/` using the fixtures from `src/fixtures/api.fixture.ts` — import `test`/`expect` from there, not from `@playwright/test`.
4. Tag it (`@smoke`, `@negative`, …) in the `describe` title.

## Notes

- Restful Booker is a public shared demo API: data is shared with other users, so cleanup is best-effort and ids are never assumed.
- API quirks encoded in the tests: `POST /auth` with bad credentials returns `200 { reason: "Bad credentials" }` (no token); `DELETE` returns `201` with plain-text body `Created`; unauthorized PUT/PATCH/DELETE return `403`.

## CI

`.github/workflows/api-tests.yml` runs the full suite on pushes/PRs (and daily), with the HTML report uploaded as an artifact.

Manual dispatch (`workflow_dispatch`) lets you pick a tagged suite via the `tag` input: `all` (full suite), `smoke`, `negative`, `auth`, `booking-create`, `booking-read`, `booking-update`, `booking-delete`, `booking-crud`, or `booking-negative` — each matching a `@<tag>` in test titles. Scheduled runs (daily) execute the smoke suite. A `workers` input (default `1`) controls parallelism for tag runs.
