import rateLimitObject, { Options } from "express-rate-limit";
import type { ServerPlugin } from "../types";

/**
 * Rate Limiting middleware plugin
 * @param options - Rate limiting configuration options
 * @returns ServerPlugin
 */
export const rateLimit = (options?: Options): ServerPlugin => ({
  name: "rate-limit",
  setup: (app) => app.use(rateLimitObject(options)),
});
