import { ServerPlugin } from "../types";
import helmetObject from "helmet";

/**
 * Helmet middleware plugin
 * @param options - Helmet configuration options
 * @returns ServerPlugin
 */
export const helmet = (
  options?: Parameters<typeof helmetObject>[0],
): ServerPlugin => ({
  name: "helmet",
  setup: (app) => app.use(helmetObject(options)),
});
