// Minimal runtime typings to keep TypeScript happy without generating/committing
// `worker-configuration.d.ts`. Wrangler will supply the real types at runtime.
declare global {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  type D1Database = any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  type R2Bucket = any;
}

export {};
