/**
 * OpenAI client configuration
 */
import OpenAI from 'openai';

// Lazy initialization to avoid issues during build
let openaiClient: OpenAI | null = null;

export function getOpenAIClient(): OpenAI {
  if (!openaiClient) {
    const apiKey = process.env.OPENAI_API_KEY;
    
    if (!apiKey) {
      throw new Error('OPENAI_API_KEY environment variable is not set');
    }
    
    openaiClient = new OpenAI({ apiKey });
  }
  
  return openaiClient;
}

export const DEFAULT_MODEL = process.env.OPENAI_MODEL || 'gpt-4-turbo-preview';

/**
 * Call OpenAI with JSON response format
 */
export async function callOpenAIJSON<T>(
  systemPrompt: string,
  userMessage: string,
  model: string = DEFAULT_MODEL
): Promise<T> {
  const client = getOpenAIClient();
  
  console.log(`[AI] Calling model: ${model}`);
  
  try {
    const response = await client.chat.completions.create({
      model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage }
      ],
      response_format: { type: 'json_object' },
      temperature: 0.7,
    });
    
    const content = response.choices[0]?.message?.content;
    
    console.log(`[AI] Response received, length: ${content?.length || 0}`);
    
    if (!content) {
      throw new Error('No response from OpenAI');
    }
    
    try {
      return JSON.parse(content) as T;
    } catch (e) {
      console.error(`[AI] JSON parse error:`, content.substring(0, 500));
      throw new Error(`Failed to parse OpenAI response as JSON`);
    }
  } catch (error: unknown) {
    const err = error as Error & { status?: number; code?: string };
    console.error(`[AI] OpenAI API error:`, err.message, err.status, err.code);
    throw error;
  }
}
