import type { ServerPlugin } from "../types";
import corsObject, { CorsOptions } from "cors";

/**
 * CORS middleware plugin
 * @param options - CORS configuration options
 * @returns ServerPlugin
 */
export const cors = (options?: CorsOptions | undefined): ServerPlugin => ({
  name: "cors",
  setup: (app) => app.use(corsObject(options)),
});
