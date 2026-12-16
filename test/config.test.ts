import { describe, it, expect, beforeEach, afterEach } from "vitest";
import fs from "fs/promises";
import os from "os";
import path from "path";
import { loadConfig } from "../src/config.js";

// The server is started from whichever folder the client runs in, so the cache of
// downloaded specs must stay with the config, not land in every project.

let configFolder: string;

beforeEach(async () => {
  configFolder = await fs.mkdtemp(path.join(os.tmpdir(), "mcp-config-"));
});

afterEach(async () => {
  await fs.rm(configFolder, { recursive: true, force: true });
});

async function writeConfig(content: object): Promise<string> {
  const configPath = path.join(configFolder, "server-config.json");
  await fs.writeFile(configPath, JSON.stringify(content));
  return configPath;
}

describe("loadConfig", () => {
  it("relative_cache_folder_in_config_file_lives_beside_the_config_not_in_the_working_folder", async () => {
    const configPath = await writeConfig({ cacheDir: "./cache" });

    const config = loadConfig(["node", "index.js", "--config", configPath]);

    expect(config.cacheDir).toBe(path.join(configFolder, "cache"));
  });

  it("absolute_cache_folder_in_config_file_is_kept_as_written", async () => {
    const elsewhere = path.join(os.tmpdir(), "somewhere-else");
    const configPath = await writeConfig({ cacheDir: elsewhere });

    const config = loadConfig(["node", "index.js", "--config", configPath]);

    expect(config.cacheDir).toBe(elsewhere);
  });

  it("cache_folder_given_on_the_command_line_wins_over_the_config_file", async () => {
    const configPath = await writeConfig({ cacheDir: "./cache" });

    const config = loadConfig(["node", "index.js", "--config", configPath, "--cache-dir", "cli-cache"]);

    expect(config.cacheDir).toBe("cli-cache");
  });
});
