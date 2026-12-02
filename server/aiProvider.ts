import { GoogleGenAI, ThinkingLevel } from '@google/genai';

export interface AIProvider {
  name: string;
  generateStructured<T>(params: {
    systemInstruction: string;
    prompt: string;
    jsonSchema: Record<string, any>;
    schemaName: string;
    schemaDescription?: string;
  }): Promise<T>;
}

export class OpenRouterProvider implements AIProvider {
  name = 'openrouter';
  private apiKey: string;
  private modelName: string;

  constructor(apiKey?: string, modelName = 'anthropic/claude-3.5-sonnet') {
    const key = apiKey || process.env.OPENROUTER_API_KEY;
    if (!key) {
      throw new Error('OPENROUTER_API_KEY is not configured in environment secrets.');
    }
    this.apiKey = key;
    this.modelName = modelName;
  }

  async generateStructured<T>(params: {
    systemInstruction: string;
    prompt: string;
    jsonSchema: Record<string, any>;
    schemaName: string;
    schemaDescription?: string;
  }): Promise<T> {
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://timecraft.app',
        'X-Title': 'TIMECRAFT AI',
      },
      body: JSON.stringify({
        model: this.modelName,
        messages: [
          {
            role: 'system',
            content: `${params.systemInstruction}\n\nYou MUST respond with valid JSON matching this JSON schema:\n${JSON.stringify(params.jsonSchema)}`,
          },
          {
            role: 'user',
            content: params.prompt,
          },
        ],
        response_format: { type: 'json_object' },
        temperature: 0.2,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`OpenRouter API error (${response.status}): ${errText}`);
    }

    const data = await response.json() as any;
    const content = data?.choices?.[0]?.message?.content;
    if (!content) {
      throw new Error('Empty response from OpenRouter API.');
    }

    try {
      return JSON.parse(content) as T;
    } catch {
      const match = content.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
      if (match && match[1]) {
        return JSON.parse(match[1].trim()) as T;
      }
      throw new Error('Failed to parse JSON from OpenRouter response.');
    }
  }
}

export class GeminiProvider implements AIProvider {
  name = 'gemini';
  private client: GoogleGenAI;
  private modelName: string;

  constructor(apiKey?: string, modelName = 'gemini-3.1-flash-lite') {
    const key = apiKey || process.env.GEMINI_API_KEY || process.env.API_KEY;
    if (!key) {
      throw new Error('GEMINI_API_KEY or API_KEY is not configured in environment secrets.');
    }
    this.client = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
    this.modelName = modelName;
  }

  async generateStructured<T>(params: {
    systemInstruction: string;
    prompt: string;
    jsonSchema: Record<string, any>;
    schemaName: string;
    schemaDescription?: string;
  }): Promise<T> {
    const response = await this.client.models.generateContent({
      model: this.modelName,
      contents: params.prompt,
      config: {
        systemInstruction: params.systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: params.jsonSchema as any,
      },
    });

    const rawText = (response.text ?? '{}').trim();
    return JSON.parse(rawText) as T;
  }
}

export function getAIProvider(): AIProvider {
  const openRouterKey = process.env.OPENROUTER_API_KEY;
  if (openRouterKey && openRouterKey.trim().length > 0 && !openRouterKey.includes('...')) {
    return new OpenRouterProvider(openRouterKey);
  }

  const geminiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
  if (geminiKey && geminiKey.trim().length > 0) {
    return new GeminiProvider(geminiKey);
  }

  return new GeminiProvider();
}
