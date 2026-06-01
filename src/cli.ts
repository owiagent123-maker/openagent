#!/usr/bin/env node
import { Command } from 'commander';
import { Agent } from './agent';

const program = new Command();
program.name('openagent').description('Self-hosted AI agent platform').version('1.0.0');

program.command('chat').description('Chat with the agent')
  .option('-m, --message <text>', 'Message to send')
  .option('-p, --provider <name>', 'Provider name', 'default')
  .action(async (opts) => {
    const agent = new Agent(process.env.OPENAGENT_DB || './openagent.db');
    agent.addProvider('default', {
      type: (process.env.OPENAGENT_PROVIDER || 'openai') as any,
      apiKey: process.env.OPENAI_API_KEY,
      baseUrl: process.env.OPENAI_BASE_URL || process.env.OLLAMA_HOST,
      model: process.env.OPENAGENT_MODEL,
    });
    if (!opts.message) { console.log('Usage: openagent chat -m "your message"'); process.exit(1); }
    console.log(await agent.chat(opts.message, opts.provider));
  });

program.command('providers').description('List supported providers')
  .action(() => { console.log('Supported: openai, ollama, gemini, claude\nSet OPENAGENT_PROVIDER env var.'); });

program.parse();
