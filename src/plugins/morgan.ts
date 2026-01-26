import morganObject from "morgan";
import type { ServerPlugin } from "../types";

/**
 * Morgan middleware plugin for request logging
 * @param format - Morgan log format (default: 'dev')
 * @returns ServerPlugin
 */
export const morgan = (format: string = "dev"): ServerPlugin => ({
  name: "request-logger",
  setup: (app) => app.use(morganObject(format)),
});
