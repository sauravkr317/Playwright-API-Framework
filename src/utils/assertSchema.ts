import { expect } from '@playwright/test';
import Ajv, { type Schema } from 'ajv';

const ajv = new Ajv({ allErrors: true });

/**
 * Validates `data` against a JSON schema and fails the test with a
 * readable diff-style message when the contract is broken.
 */
export function assertSchema(schema: Schema, data: unknown, label = 'response'): void {
  const validate = ajv.compile(schema);
  const valid = validate(data);

  expect(
    valid,
    `${label} does not match schema:\n${JSON.stringify(validate.errors, null, 2)}`,
  ).toBe(true);
}
