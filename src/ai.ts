import type { Config } from "./config";

interface Provider {
  generate(prompt: string): Promise<string>;
}

function createAnthropicProvider(config: Config): Provider {
  return {
    async generate(prompt: string): Promise<string> {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": config.token as string,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({
          model: config.model,
          max_tokens: config.maxTokens || 4096,
          messages: [{ role: "user", content: prompt }],
        }),
      });

      if (!res.ok) {
        const err = await res.text();
        throw new Error(`Anthropic API error: ${err}`);
      }

      const data = (await res.json()) as { content: Array<{ text: string }> };
      return data.content[0].text.trim();
    },
  };
}

function createOpenAIProvider(config: Config): Provider {
  return {
    async generate(prompt: string): Promise<string> {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${config.token}`,
        },
        body: JSON.stringify({
          model: config.model,
          max_tokens: config.maxTokens || 4096,
          messages: [{ role: "user", content: prompt }],
        }),
      });

      if (!res.ok) {
        const err = await res.text();
        throw new Error(`OpenAI API error: ${err}`);
      }

      const data = (await res.json()) as {
        choices: Array<{ message: { content: string } }>;
      };
      return data.choices[0].message.content.trim();
    },
  };
}

function createOpenRouterProvider(config: Config): Provider {
  return {
    async generate(prompt: string): Promise<string> {
      const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${config.token}`,
        },
        body: JSON.stringify({
          model: config.model,
          max_tokens: config.maxTokens || 4096,
          messages: [{ role: "user", content: prompt }],
        }),
        signal: AbortSignal.timeout(30000),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(`OpenRouter API error: ${JSON.stringify(data)}`);
      }

      const content = data.choices?.[0]?.message?.content;
      if (!content) {
        throw new Error(`Unexpected response: ${JSON.stringify(data)}`);
      }
      return content.trim();
    },
  };
}

function createOllamaProvider(config: Config): Provider {
  const baseUrl = config.baseUrl || "http://localhost:11434";

  return {
    async generate(prompt: string): Promise<string> {
      const res = await fetch(`${baseUrl}/api/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: config.model,
          prompt,
          stream: false,
        }),
      });

      if (!res.ok) {
        const err = await res.text();
        throw new Error(`Ollama API error: ${err}`);
      }

      const data = (await res.json()) as { response: string };
      return data.response.trim();
    },
  };
}

export function createProvider(config: Config): Provider {
  switch (config.provider) {
    case "anthropic":
      return createAnthropicProvider(config);
    case "openai":
      return createOpenAIProvider(config);
    case "openrouter":
      return createOpenRouterProvider(config);
    case "ollama":
      return createOllamaProvider(config);
    default:
      throw new Error(`Unknown provider: ${config.provider}`);
  }
}
