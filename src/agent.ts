import { ProviderConfig, Tool, ToolResult } from './index';
import { MemoryStore } from './memory';

interface Message {
  role: 'system' | 'user' | 'assistant' | 'tool';
  content: string;
  tool_call_id?: string;
  name?: string;
}

interface ChatResponse {
  content: string;
  toolCalls?: Array<{ id: string; name: string; params: Record<string, unknown> }>;
}

export class Agent {
  private providers: Map<string, any> = new Map();
  private tools: Map<string, Tool> = new Map();
  private memory: MemoryStore;
  private messages: Message[] = [];
  private maxIterations = 10;

  constructor(memoryPath?: string) {
    this.memory = new MemoryStore(memoryPath || ':memory:');
  }

  addProvider(name: string, config: ProviderConfig): void {
    if (config.type === 'ollama') {
      this.providers.set(name, { config, baseUrl: config.baseUrl || 'http://localhost:11434' });
    } else {
      this.providers.set(name, { config, baseUrl: config.baseUrl || 'https://api.openai.com/v1' });
    }
  }

  registerTool(tool: Tool): void {
    this.tools.set(tool.name, tool);
  }

  async chat(userMessage: string, providerName?: string): Promise<string> {
    const provider = this.providers.get(providerName || Array.from(this.providers.keys())[0]);
    if (!provider) throw new Error('No provider available');
    this.messages.push({ role: 'user', content: userMessage });
    const systemPrompt = this.buildSystemPrompt();

    for (let i = 0; i < this.maxIterations; i++) {
      const response = await this.callProvider(provider, systemPrompt);
      if (response.toolCalls?.length) {
        this.messages.push({ role: 'assistant', content: response.content || '' });
        for (const call of response.toolCalls) {
          const result = await this.executeTool(call.name, call.params);
          this.messages.push({ role: 'tool', content: JSON.stringify(result), tool_call_id: call.id, name: call.name });
        }
        continue;
      }
      this.messages.push({ role: 'assistant', content: response.content });
      await this.memory.save('conversation', this.messages.slice(-20));
      return response.content;
    }
    return '[Max iterations reached]';
  }

  private async callProvider(provider: any, systemPrompt: string): Promise<ChatResponse> {
    const body: any = {
      model: provider.config.model || 'gpt-4o',
      messages: [{ role: 'system', content: systemPrompt }, ...this.messages],
      temperature: 0.7,
    };
    const resp = await fetch(`${provider.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(provider.config.apiKey ? { Authorization: `Bearer ${provider.config.apiKey}` } : {}) },
      body: JSON.stringify(body),
    });
    if (!resp.ok) throw new Error(`API error: ${resp.status}`);
    const data = await resp.json() as any;
    const choice = data.choices?.[0];
    return {
      content: choice?.message?.content || '',
      toolCalls: choice?.message?.tool_calls?.map((tc: any) => ({ id: tc.id, name: tc.function.name, params: JSON.parse(tc.function.arguments) })),
    };
  }

  private async executeTool(name: string, params: Record<string, unknown>): Promise<ToolResult> {
    const tool = this.tools.get(name);
    if (!tool) return { success: false, output: '', error: `Tool ${name} not found` };
    try { return await tool.execute(params); } catch (err: any) { return { success: false, output: '', error: err.message }; }
  }

  private buildSystemPrompt(): string {
    const toolDescs = Array.from(this.tools.values()).map(t => `- ${t.name}: ${t.description}`).join('\n');
    return `You are an autonomous AI agent with access to tools.\n\nAvailable tools:\n${toolDescs}\n\nUse tools when needed. Think step by step.`;
  }

  getHistory(): Message[] { return [...this.messages]; }
  async clear(): Promise<void> { this.messages = []; await this.memory.clear(); }
}
