import compressionObject, { CompressionOptions } from "compression";
import type { ServerPlugin } from "../types";

/**
 * Compression middleware plugin
 * @param options - Compression configuration options
 * @returns ServerPlugin
 */
export const compression = (options?: CompressionOptions): ServerPlugin => ({
  name: "compression",
  setup: (app) => app.use(compressionObject(options)),
});
