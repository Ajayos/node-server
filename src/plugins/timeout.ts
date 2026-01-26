import timeoutObject, { TimeoutOptions } from "connect-timeout";
import type { ServerPlugin } from "../types";

/**
 * Timeout middleware plugin
 * @param time - Timeout duration (e.g., '5s', '2m')
 * @param options - Timeout configuration options
 * @returns ServerPlugin
 */
export const timeout = (
  time: string | number,
  options?: TimeoutOptions | undefined,
): ServerPlugin => ({
  name: "timeout",
  setup: (app) => app.use(timeoutObject(time, options)),
});
