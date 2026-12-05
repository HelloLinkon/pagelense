/** OpenAI-compatible provider skeleton. */
export function createOpenAICompatibleProvider({ id, name, baseUrl, defaultModel, models }) {
  return {
    id, name, baseUrl, defaultModel, models,
    async analyze() { throw new Error(`provider ${id}.analyze not implemented yet`); },
    async test() { return { ok: false, error: "Not implemented" }; },
  };
}
