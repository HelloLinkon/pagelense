/** Anthropic provider skeleton. */
export function createAnthropicProvider() {
  return {
    id: "anthropic",
    name: "Anthropic",
    models: ["claude-3-5-sonnet-latest", "claude-3-5-haiku-latest"],
    defaultModel: "claude-3-5-haiku-latest",
    async analyze() { throw new Error("anthropic.analyze not implemented yet"); },
    async test() { return { ok: false, error: "Not implemented" }; },
  };
}
