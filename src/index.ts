export interface ProviderConfig {
  type: 'openai' | 'ollama' | 'gemini' | 'claude';
  apiKey?: string;
  baseUrl?: string;
  model?: string;
}

export interface ToolResult {
  success: boolean;
  output: string;
  error?: string;
}

export interface Tool {
  name: string;
  description: string;
  parameters: Record<string, { type: string; description: string; required?: boolean }>;
  execute: (params: Record<string, unknown>) => Promise<ToolResult>;
}

export { Agent } from './agent';
export { MemoryStore } from './memory';
