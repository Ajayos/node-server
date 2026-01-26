import type { ServerPlugin } from "../types";
import { json, OptionsJson, urlencoded } from "body-parser";

/**
 * Body Parser middleware plugin
 * @param options - Body Parser JSON configuration options
 * @returns ServerPlugin
 */
export const bodyParser = (
  options?: OptionsJson | undefined,
): ServerPlugin => ({
  name: "body-parser",
  setup: (app) => app.use(json(options), urlencoded({ extended: true })),
});
