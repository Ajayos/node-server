import cookieParserObject, { CookieParseOptions } from "cookie-parser";
import type { ServerPlugin } from "../types";

/**
 * Cookie Parser middleware plugin
 * @param secret - Optional secret for signed cookies
 * @param options - Cookie parser options
 * @returns ServerPlugin
 */
export const cookieParser = (
  secret?: string | string[] | undefined,
  options?: CookieParseOptions | undefined,
): ServerPlugin => ({
  name: "cookieParser",
 async  setup(app) {
    app.use(cookieParserObject(secret, options));
  },
});
