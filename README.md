# 🤖 openagent

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/Node.js-18+-green.svg)](https://nodejs.org/)

**Self-hosted AI agent platform** — run autonomous agents with OpenAI, Gemini, Claude, or Ollama.

## Features

- **Multi-LLM Support** — OpenAI, Gemini, Claude, Ollama (local)
- **Tool Execution** — Shell, file I/O, web search, register custom tools
- **Memory Persistence** — SQLite-backed conversation history
- **Task Planning** — Chain-of-thought decomposition for complex tasks
- **Self-hosted** — Runs entirely on your machine, zero cloud dependency
- **Extensible** — Add custom providers and tools via TypeScript API

## Quick Start

```bash
git clone https://github.com/owiagent123-maker/openagent.git
cd openagent
npm install
npm run build

# With OpenAI
export OPENAI_API_KEY=sk-...
npx openagent chat -m "List files in current directory"

# With Ollama
export OPENAGENT_PROVIDER=ollama
export OLLAMA_HOST=http://localhost:11434
npx openagent chat -m "Explain quantum computing"
```

## Programmatic Usage

```typescript
import { Agent } from 'openagent';

const agent = new Agent('./memory.db');
agent.addProvider('gpt', { type: 'openai', apiKey: 'sk-...' });
const response = await agent.chat('Analyze this codebase');
console.log(response);
```

## Environment Variables

| Variable | Description | Default |
|---|---|---|
| `OPENAGENT_PROVIDER` | LLM provider | `openai` |
| `OPENAI_API_KEY` | OpenAI API key | — |
| `OPENAI_BASE_URL` | Custom endpoint | `https://api.openai.com/v1` |
| `OLLAMA_HOST` | Ollama URL | `http://localhost:11434` |
| `OPENAGENT_MODEL` | Model name | provider default |
| `OPENAGENT_DB` | SQLite path | `./openagent.db` |

## License

MIT © 2026 owiagent123-maker
