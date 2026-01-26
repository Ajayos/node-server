import fs from "fs";
import path from "path";
import { pathToFileURL } from "url";
import type { Application } from "express";
import type { RouterPluginOptions, ServerPlugin } from "../types";

const DEFAULT_EXT = [".js", ".ts"];

export const routerPlugin = (
  routesDir: string,
  options: RouterPluginOptions = {},
): ServerPlugin => ({
  name: "router-loader",
  async setup(app: Application) {
    const baseDir = path.resolve(routesDir);
    const prefix = options.prefix ?? "";
    const exts = options.extensions ?? DEFAULT_EXT;

    async function walk(dir: string, baseRoute = "") {
      const files = fs.readdirSync(dir);

      for (const file of files) {
        const fullPath = path.join(dir, file);
        const stat = fs.statSync(fullPath);

        if (stat.isDirectory()) {
          await walk(fullPath, path.join(baseRoute, file));
          continue;
        }

        const ext = path.extname(file);
        if (!exts.includes(ext)) continue;

        const name = path.basename(file, ext);
        const route =
          name === "index" ? baseRoute || "/" : path.join(baseRoute, name);

        const routePath = path.join(prefix, route).replace(/\\/g, "/");

        const mod = await import(pathToFileURL(fullPath).href);
        const router = mod.default;

        if (!router) {
          throw new Error(`Route file ${file} has no default export`);
        }

        app.use(routePath, router);

        if (options.verbose) {
          console.log(`[router] ${routePath} → ${fullPath}`);
        }
      }
    }

    await walk(baseDir);
  },
});
