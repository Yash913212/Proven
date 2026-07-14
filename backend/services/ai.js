const axios = require('axios');

const provider = process.env.LLM_PROVIDER || 'ollama';

const configs = {
  openrouter: {
    baseURL: 'https://openrouter.ai/api/v1',
    model: process.env.LLM_MODEL || 'openai/gpt-3.5-turbo',
    headers: () => ({
      Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
      'HTTP-Referer': 'http://localhost:3002',
      'X-Title': 'Proven',
    }),
  },
  ollama: {
    baseURL: process.env.OLLAMA_BASE_URL || 'http://localhost:11434/v1',
    model: process.env.LLM_MODEL || 'qwen3:8b',
    headers: () => ({}),
  },
};

console.log(`[AI] Using provider: ${provider}, model: ${configs[provider].model}`);

async function chatCompletion(messages, maxTokens = 4096) {
  const cfg = configs[provider];
  console.log(`[AI] ${provider} → ${cfg.model} | ${maxTokens} tokens`);
  const response = await axios.post(
    `${cfg.baseURL}/chat/completions`,
    { model: cfg.model, max_tokens: maxTokens, messages },
    { headers: cfg.headers() }
  );
  const msg = response.data.choices[0].message;
  let text = msg.content || msg.reasoning || '';
  text = text.replace(/```json|```/g, '').trim();

  const match = text.match(/\{[\s\S]*\}/) || text.match(/\[[\s\S]*\]/);
  if (!match) throw new Error('No JSON found in model response');

  const raw = match[0];
  try {
    return JSON.parse(raw);
  } catch {
    const repaired = raw
      .replace(/(["\]}])\s*""/g, '$1""')
      .replace(/\\\\n/g, '\\n')
      .replace(/\\+(?![n"\\/bfrtu])/g, '')
      .replace(/\n(?![^"]*"(?:(?:[^"]*"){2})*[^"]*$)/g, '\\n');
    return JSON.parse(repaired);
  }
}

module.exports = { chatCompletion };
