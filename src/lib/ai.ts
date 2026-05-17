export type Provider = 'groq' | 'huggingface';

export interface Message {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
}

export interface AIConfig {
  provider: Provider;
  apiKey: string;
  model: string;
}

const DEFAULT_MODELS: Record<Provider, string> = {
  groq: 'llama-3.3-70b-versatile',
  huggingface: 'meta-llama/Llama-3.2-3B-Instruct',
};

export async function chatWithAI(messages: Message[], config: AIConfig) {
  if (!config.apiKey) {
    throw new Error('API ключ не установлен. Пожалуйста, проверьте настройки.');
  }

  if (config.provider === 'groq') {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${config.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: config.model || DEFAULT_MODELS.groq,
        messages: messages.map(({ role, content }) => ({ role, content })),
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Ошибка Groq API');
    }

    const data = await response.json();
    return data.choices[0].message.content;
  }

  if (config.provider === 'huggingface') {
    const response = await fetch(`https://api-inference.huggingface.co/models/${config.model || DEFAULT_MODELS.huggingface}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${config.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        inputs: messages[messages.length - 1].content, // Basic implementation
        parameters: { max_new_tokens: 1000 },
      }),
    });

    if (!response.ok) {
      throw new Error('Ошибка Hugging Face API');
    }

    const data = await response.json();
    return Array.isArray(data) ? data[0].generated_text : data.generated_text;
  }

  throw new Error('Неподдерживаемый провайдер');
}
