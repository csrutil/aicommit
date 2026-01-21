import { homedir } from "node:os";
import { join } from "node:path";

export interface Config {
  provider: "anthropic" | "openai" | "openrouter" | "ollama";
  model: string;
  token?: string;
  prompt: string;
  confirm?: boolean;
  baseUrl?: string;
  maxTokens?: number;
}

const CONFIG_PATH = join(homedir(), ".aicommit.json");

export async function loadConfig(): Promise<Config> {
  const file = Bun.file(CONFIG_PATH);

  if (!(await file.exists())) {
    throw new Error(`Config not found: ${CONFIG_PATH}`);
  }

  const config = (await file.json()) as Config;

  if (!config.provider) {
    throw new Error("Missing 'provider' in config");
  }
  if (!config.model) {
    throw new Error("Missing 'model' in config");
  }
  if (!config.prompt) {
    throw new Error("Missing 'prompt' in config");
  }
  if (config.provider !== "ollama" && !config.token) {
    throw new Error(
      "Missing 'token' in config (required for non-Ollama providers)",
    );
  }

  return config;
}
