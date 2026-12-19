/**
 * Minimal API logger. Secrets (tokens/passwords) are never logged —
 * callers pass only method, path and status.
 */
export const logger = {
  request(method: string, path: string): void {
    console.log(`[API] → ${method.toUpperCase()} ${path}`);
  },

  response(method: string, path: string, status: number, durationMs: number): void {
    console.log(`[API] ← ${method.toUpperCase()} ${path} ${status} (${durationMs}ms)`);
  },

  info(message: string): void {
    console.log(`[API] ${message}`);
  },
};

/** Times an async call and logs its duration once it resolves. */
export async function timed<T>(label: string, action: () => Promise<T>): Promise<T> {
  const start = Date.now();
  const result = await action();
  logger.info(`${label} completed in ${Date.now() - start}ms`);
  return result;
}
