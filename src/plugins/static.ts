import express from "express";
import type { ServeStaticOptions } from "serve-static";
import type { ServerPlugin } from "../types";

/**
 * Static file serving middleware plugin
 * @param root - Root directory to serve static files from
 * @param options - Static file serving options
 * @returns ServerPlugin
 */
const staticPlugin = (
  root: string,
  options?: ServeStaticOptions,
): ServerPlugin => ({
  name: "static",
  setup: (app) => app.use(express.static(root, options)),
});

export { staticPlugin as static };
