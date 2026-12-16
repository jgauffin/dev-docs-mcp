import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import type { SourceConfig } from "./source.js";

export interface LibraryConfig {
  name: string;
  description?: string;
  sources: SourceConfig[];
}

export interface ServerConfig {
  name?: string;
  description?: string;
  cacheDir?: string;
  updateInterval?: number;
  /** Seconds before a url source re-fetches its spec. Defaults to 10. */
  refreshInterval?: number;
  port?: number;

  /** New multi-library config. */
  libraries?: LibraryConfig[];

  /** @deprecated Legacy single-library fields. */
  sources?: SourceConfig[];
  /** @deprecated Use libraries instead. */
  docs?: string;
  /** @deprecated Use libraries instead. */
  api?: string;
}

export function loadConfig(argv: string[]): ServerConfig {
  const args = argv.slice(2);
  const config: ServerConfig = {};

  for (let i = 0; i < args.length; i++) {
    const arg = args[i]!;
    if (arg === "--config" && i + 1 < args.length) {
      const configPath = args[++i]!;
      const fromFile = JSON.parse(readFileSync(configPath, "utf-8")) as ServerConfig;
      // The server is started from whatever folder the client runs in, so a relative cache
      // folder in the config file belongs to the config, not to that folder.
      if (fromFile.cacheDir) fromFile.cacheDir = resolve(dirname(configPath), fromFile.cacheDir);
      Object.assign(config, fromFile);
    } else if (arg === "--name" && i + 1 < args.length) {
      config.name = args[++i];
    } else if (arg === "--description" && i + 1 < args.length) {
      config.description = args[++i];
    } else if (arg === "--cache-dir" && i + 1 < args.length) {
      config.cacheDir = args[++i];
    } else if (arg === "--update-interval" && i + 1 < args.length) {
      config.updateInterval = parseInt(args[++i]!, 10);
    } else if (arg === "--refresh-interval" && i + 1 < args.length) {
      config.refreshInterval = parseInt(args[++i]!, 10);
    } else if (arg === "--port" && i + 1 < args.length) {
      config.port = parseInt(args[++i]!, 10);
    } else if (arg === "--api" && i + 1 < args.length) {
      config.api = args[++i];
    } else if (!arg.startsWith("--")) {
      config.docs = arg;
    }
  }

  return config;
}
