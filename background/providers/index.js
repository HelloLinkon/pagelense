/** Provider registry (design.md D2). */
import { createOpenAICompatibleProvider } from "./openai-compatible.js";
import { createAnthropicProvider } from "./anthropic.js";

const providers = {
  openai: createOpenAICompatibleProvider({ id: "openai", name: "OpenAI", baseUrl: "https://api.openai.com/v1", defaultModel: "gpt-4o-mini", models: ["gpt-4o-mini", "gpt-4o"] }),
  anthropic: createAnthropicProvider(),
};

export function getProvider(id) {
  const provider = providers[id];
  if (!provider) throw new Error(`Unknown provider: ${id}`);
  return provider;
}
export function listProviders() {
  return Object.values(providers).map((p) => ({ id: p.id, name: p.name, models: p.models }));
}
