import express, { Application, RequestHandler } from "express";

import * as http from "http";
import * as https from "https";
import * as os from "os";
import "dotenv/config";

import type {
  ServerConfig,
  ServerCallback,
  ServerPlugin,
  BuiltinPluginFactory,
} from "./types";
import {
  bodyParser,
  compression,
  cors,
  helmet,
  jsonError,
  morgan,
  rateLimit,
  static as static_,
} from "./plugins";

const BUILTIN_PLUGINS: Record<string, BuiltinPluginFactory> = {
  cors,
  helmet,
  morgan,
  static: static_,
  jsonError,
  rateLimit,
  bodyParser,
  compression,
};

/**
 * A robust wrapper class for an Express application.
 * * This class simplifies the initialization of an Express server by handling:
 * - HTTP vs HTTPS configuration
 * - Plugin management
 * - Argument normalization for flexible constructors
 * - Built-in middleware application
 */
export class SERVER {
  /** The underlying Express application instance. */
  public app: Application;

  /** The Node.js HTTP or HTTPS server instance. */
  public server!: http.Server | https.Server;

  /** The port the server is listening on. */
  public port: number;

  /** Callback executed when the server starts listening. */
  public onServerStart: ServerCallback = () => {};

  /** Callback executed when a server error occurs. */
  public onServerError: (error: any) => void = () => {};

  /** Manager instance for handling server plugins. */
  private plugins: ServerPlugin[] = [];

  /** Configuration object for the server. */
  private config: ServerConfig = {};

  constructor();
  constructor(port: number);
  constructor(port: number, cb: ServerCallback);
  constructor(port: number, config: ServerConfig);
  constructor(port: number, config: ServerConfig, cb: ServerCallback);
  constructor(config: ServerConfig);
  constructor(config: ServerConfig, cb: ServerCallback);

  /**
   * Initializes the SERVER instance.
   * Supports flexible arguments to allow instantiation via Port, Config, or Callbacks in various orders.
   * * @param arg1 - Port number OR Configuration object.
   * @param arg2 - Configuration object OR Callback function.
   * @param arg3 - Callback function.
   */
  constructor(
    arg1?: number | ServerConfig,
    arg2?: ServerConfig | ServerCallback,
    arg3?: ServerCallback,
  ) {
    this.app = express();

    // ---------------- normalize args ----------------

    let callback: ServerCallback | undefined;

    if (typeof arg1 === "number") {
      this.port = arg1;
      if (typeof arg2 === "function") callback = arg2;
      if (typeof arg2 === "object") this.config = arg2;
      if (arg3) callback = arg3;
    } else if (typeof arg1 === "object") {
      this.config = arg1;
      this.port = arg1.port ?? Number(process.env.PORT) ?? 8123;
      if (typeof arg2 === "function") callback = arg2;
    } else {
      this.port = Number(process.env.PORT) ?? 8123;
    }

    // ---------------- Initialize Plugins ----------------
    // Register plugins defined in the configuration immediately
    for (const plugin of this.config.plugins ?? []) {
      this.plugins.push(plugin);
    }

    // ---------------- Setup Callbacks ----------------
    if (callback) {
      this.onServerStart = callback;
    } else if (this.config.onServerStart) {
      this.onServerStart = this.config.onServerStart;
    }

    if (this.config.onServerError) {
      this.onServerError = this.config.onServerError;
    }
  }

  /**
   * Starts the server.
   * * 1. Applies built-in middleware (CORS, BodyParser, etc.).
   * 2. Applies registered plugins.
   * 3. Creates the HTTP or HTTPS server.
   * 4. Listens on the specified port.
   * * @throws {Error} If HTTPS is enabled but SSL options are missing.
   */
  public start(callback?: Function) {
    // 1️⃣ apply built-in middleware from config
    this.applyBuiltins();

    // 2️⃣ apply plugins
    for (const plugin of this.plugins) {
      plugin.setup(this.app);
    }

    // 3️⃣ create server (http / https)
    if (this.config.https) {
      const httpsOptions =
        typeof this.config.https === "object" ? this.config.https : undefined;

      if (!httpsOptions) {
        throw new Error("HTTPS enabled but no SSL options provided (key/cert)");
      }

      this.server = https.createServer(httpsOptions, this.app);
    } else {
      this.server = http.createServer(this.app);
    }
    this.server.listen(this.port, this.onServerStart);

    this.server.on("error", this.onServerError);
    callback?.();
  }

  /**
   * Closes the server and exits the process.
   */
  public close() {
    this.server?.close(() => {
      process.exit(0);
    });
  }

  /**
   * Registers a new plugin to the server.
   * Plugins are applied to the Express app when `start()` is called.
   * * @param plugin - The plugin instance or function to register.
   */
  public usePlugin(plugin: ServerPlugin) {
    this.plugins.push(plugin);
  }

  /**
   * Applies built-in middleware based on the server configuration.
   * Supported built-ins include CORS, Helmet, BodyParser, CookieParser, and Static file serving.
   */
  public applyBuiltins() {
    for (const key in BUILTIN_PLUGINS) {
      const value = this.config[key as keyof ServerConfig];
      if (!value) continue;

      const pluginFactory =
        BUILTIN_PLUGINS[key as keyof typeof BUILTIN_PLUGINS];

      if (value === true) {
        this.plugins.push(pluginFactory());
      } else {
        this.plugins.push(pluginFactory(value));
      }
    }
  }

  /**
   * Retrieves a list of active IPv4 network interfaces (excluding internal localhost).
   * Useful for displaying access URLs in the console (e.g., http://192.168.1.5:8080).
   * * @returns A record where keys are interface names and values are arrays of IP addresses.
   */
  public getActiveNetworkInterfaces() {
    const nets = os.networkInterfaces();
    const result: Record<string, string[]> = {};

    for (const name in nets) {
      for (const net of nets[name] ?? []) {
        if (net.family === "IPv4" && !net.internal) {
          result[name] ??= [];
          result[name].push(net.address);
        }
      }
    }
    return result;
  }

  /**
   * Mounts specified middleware function(s) at the specified path.
   * If the path is not specified, it defaults to "/".
   * * @param handlers - Request handlers (middleware).
   */
  public use(...handlers: RequestHandler[]): void {
    this.app.use(...handlers);
  }

  /**
   * Routes HTTP GET requests to the specified path with the specified callback functions.
   * * @param path - The route path.
   * @param handlers - Callback functions to handle the request.
   */
  public get(path: string, ...handlers: RequestHandler[]): void {
    this.app.get(path, ...handlers);
  }

  /**
   * Routes HTTP POST requests to the specified path with the specified callback functions.
   * * @param path - The route path.
   * @param handlers - Callback functions to handle the request.
   */
  public post(path: string, ...handlers: RequestHandler[]): void {
    this.app.post(path, ...handlers);
  }

  /**
   * Routes HTTP PUT requests to the specified path with the specified callback functions.
   * * @param path - The route path.
   * @param handlers - Callback functions to handle the request.
   */
  public put(path: string, ...handlers: RequestHandler[]): void {
    this.app.put(path, ...handlers);
  }

  /**
   * Routes HTTP DELETE requests to the specified path with the specified callback functions.
   * * @param path - The route path.
   * @param handlers - Callback functions to handle the request.
   */
  public delete(path: string, ...handlers: RequestHandler[]): void {
    this.app.delete(path, ...handlers);
  }

  /**
   * Routes HTTP PATCH requests to the specified path with the specified callback functions.
   * * @param path - The route path.
   * @param handlers - Callback functions to handle the request.
   */
  public patch(path: string, ...handlers: RequestHandler[]): void {
    this.app.patch(path, ...handlers);
  }

  /**
   * Routes HTTP requests (all methods) to the specified path with the specified callback functions.
   * * @param path - The route path.
   * @param handlers - Callback functions to handle the request.
   */
  public all(path: string, ...handlers: RequestHandler[]): void {
    this.app.all(path, ...handlers);
  }

  /**
   * Registers an event listener on the underlying Express application.
   * * @param event - The event name.
   * @param listener - The callback function to execute when the event is emitted.
   */
  public on(event: string, listener: (...args: any[]) => void) {
    this.server.on(event, listener);
  }

  /**
   * Removes an event listener from the underlying Express application.
   * @param event - The event name.
   * @param listener - The callback function to remove.
   */
  public off(event: string, listener: (...args: any[]) => void) {
    this.server.off(event, listener);
  }

  /**
   * Registers a one-time event listener on the underlying Express application.
   * @param event - The event name.
   * @param listener - The callback function to execute when the event is emitted.
   */
  public once(event: string, listener: (...args: any[]) => void) {
    this.server.once(event, listener);
  }

  /**
   * Registers an event listener on the underlying Express application.
   * @param event - The event name.
   * @param listener - The callback function to execute when the event is emitted.
   */
  public onApp(event: string, listener: (...args: any[]) => void) {
    this.app.on(event, listener);
  }

  /**
   * Removes an event listener from the underlying Express application.
   * @param event - The event name.
   * @param listener - The callback function to remove.
   */
  public offApp(event: string, listener: (...args: any[]) => void) {
    this.app.off(event, listener);
  }

  /**
   * Registers a one-time event listener on the underlying Express application.
   * @param event - The event name.
   * @param listener - The callback function to execute when the event is emitted.
   */
  public onceApp(event: string, listener: (...args: any[]) => void) {
    this.app.once(event, listener);
  }
}
