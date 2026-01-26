import type { JsonErrorHandler, ServerPlugin } from "../types";

/**
 * JSON Error middleware plugin
 * @param handler - Custom error handler or error response object
 * @returns ServerPlugin
 */
export const jsonError = (handler?: JsonErrorHandler): ServerPlugin => ({
  name: "json-error",
  setup: (app) => {
    app.use((err: any, req: any, res: any, next: any) => {
      // Only JSON parse errors from body-parser
      if (
        err instanceof SyntaxError &&
        "body" in err &&
        req.headers["content-type"]?.includes("application/json")
      ) {
        if (typeof handler === "function") {
          return handler(err, req, res);
        }

        return res
          .status(400)
          .json(handler ?? { error: "Invalid JSON payload" });
      }

      // Not a JSON parse error → pass through
      next(err);
    });
  },
});
