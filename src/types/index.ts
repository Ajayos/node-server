import type { Application, RequestHandler } from "express";
import { ServerOptions } from "http";

/**
 * Plugin interface for extending server functionality.
 */
export interface ServerPlugin {
  /** Name of the plugin */
  name: string;
  /** Setup function to initialize the plugin with the server application */
  setup(app: Application): void;
}

/**
 * HTTPS options for secure server
 */
export interface HTTPSOptions {
  /** Private key for HTTPS */
  key: string | Buffer;
  /** Certificate for HTTPS */
  cert: string | Buffer;
}

/**
 * Configuration options for the Server instance.
 */
export interface ServerConfig {
  /** Optional port number. Defaults to process.env.PORT or 8123. */
  port?: number;
  /** List of plugins to register on initialization. */
  plugins?: any[];
  /** Secure server options. If provided, the server will run over HTTPS. */
  https?: ServerOptions | undefined;
  /** Callback to run when the server starts. */
  onServerStart?: ServerCallback;
  /** Callback to handle server errors. */
  onServerError?: (error: NodeJS.ErrnoException) => void;

  /** cors middleware configuration */
  cors?: boolean | any;
  /** json middleware configuration */
  json?: boolean;
  /** urlencoded middleware configuration */
  urlencoded?: boolean;
  /** morgan middleware configuration */
  morgan?: boolean | string;
  /** helmet middleware configuration */
  helmet?: boolean | object;
  /** compression middleware configuration */
  compression?: boolean | object;
  /** rateLimit middleware configuration */
  rateLimit?: boolean | object;
  /** bodyParser middleware configuration */
  bodyParser?: boolean | object;
  /** cookieParser middleware configuration */
  cookieParser?:
    | boolean
    | {
        secret?: string | string[];
        options?: any;
      };

  /** static middleware configuration */
  static?: string;
  /** HTTPS options for secure server */
  options?: HTTPSOptions | false;
}

/** Type alias for Express middleware */
export type Middleware = RequestHandler;

/** Callback type for server events */
export type ServerCallback = () => void;

/** Type alias for built-in plugin factory functions */
export type BuiltinPluginFactory = (options?: any) => ServerPlugin;

/** Type for JSON error handler configuration */
export type JsonErrorHandler =
  | object
  | ((error: SyntaxError, req: any, res: any) => void);

/**
 * Options for the router plugin.
 * - prefix: Optional string to prefix all routes.
 * - extensions: Array of file extensions to consider as route files.
 * - verbose: Boolean flag to enable verbose logging.
 */
export interface RouterPluginOptions {
  prefix?: string;
  extensions?: string[];
  verbose?: boolean;
}
