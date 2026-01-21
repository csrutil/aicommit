# aicommit

AI-powered git commit message generator. Compiles to a standalone binary.

## Install

```bash
bun run build
git config --global alias.aicommit '!aicommit'
```

## Config

Create `~/.aicommit.json`:

```json
{
  "provider": "openrouter",
  "model": "z-ai/glm-4.7-flash",
  "token": "sk-or-xxx",
  "prompt": "Create an atomic git commit message..."
}
```

### Options

| Key | Required | Default | Description |
|-----|----------|---------|-------------|
| `provider` | yes | - | `anthropic`, `openai`, `openrouter`, `ollama` |
| `model` | yes | - | Model name |
| `token` | yes* | - | API key (*not required for ollama) |
| `prompt` | yes | - | System prompt for generating commits |
| `confirm` | no | `false` | Auto-commit without confirmation |
| `maxTokens` | no | `4096` | Max tokens for response |
| `baseUrl` | no | - | Custom endpoint (for ollama) |

## Usage

```bash
git aicommit
```

1. Stages all changes if nothing staged
2. Generates commit message via AI
3. Shows message, waits for Enter (or auto-commits if `confirm: true`)

## License

MIT License
