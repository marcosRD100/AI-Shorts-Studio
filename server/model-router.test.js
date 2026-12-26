import test from "node:test";
import assert from "node:assert/strict";
import { getModelRouterConfig, routeTextTask } from "./model-router.js";

test("defaults to local OmniRoute and blocks non-local gateway URLs", () => {
  assert.equal(getModelRouterConfig({}).provider, "omniroute");
  assert.throws(() => getModelRouterConfig({ OMNIROUTE_BASE_URL: "https://example.com/v1" }), /proveedores locales deben usar HTTP/);
});

test("selects OpenRouter configuration without exposing its key", () => {
  const config = getModelRouterConfig({ MODEL_ROUTER_PROVIDER: "openrouter", OPENROUTER_API_KEY: "secret", OPENROUTER_MODEL: "some/model" });
  assert.equal(config.provider, "openrouter");
  assert.equal(config.model, "some/model");
  assert.equal(config.apiKey, "secret");
});

test("validates task messages before making a network request", async () => {
  await assert.rejects(routeTextTask({ messages: [] }, { MODEL_ROUTER_PROVIDER: "openrouter", OPENROUTER_API_KEY: "test" }), /entre 1 y 30/);
  await assert.rejects(routeTextTask({ messages: [{ role: "user", content: "" }] }, { MODEL_ROUTER_PROVIDER: "openrouter", OPENROUTER_API_KEY: "test" }), /rol válido/);
});


import { getClaudeConfig, getClaudeStatus, routeClaudeTask } from "./model-router.js";

test("Claude integration stays disabled without an Anthropic API key", async () => {
  assert.equal(getClaudeConfig({}).provider, "anthropic");
  assert.equal(getClaudeConfig({}).apiKey, "");
  const status = await getClaudeStatus({});
  assert.equal(status.configured, false);
  assert.equal(status.available, false);
  assert.match(status.note, /suscripción normal/);
});

test("Claude task validation rejects missing API key before network access", async () => {
  await assert.rejects(
    routeClaudeTask({ messages: [{ role: "user", content: "Revisa este módulo" }] }, {}),
    /ANTHROPIC_API_KEY/
  );
  await assert.rejects(
    routeClaudeTask({ messages: [] }, { ANTHROPIC_API_KEY: "test" }),
    /entre 1 y 30/
  );
});


import { getGeminiConfig, getGeminiStatus, routeGeminiTask } from "./model-router.js";

test("Gemini is disabled until a local API key is configured", () => {
  assert.equal(getGeminiConfig({}).provider, "gemini");
  assert.equal(getGeminiConfig({}).apiKey, "");
  const status = getGeminiStatus({});
  assert.equal(status.configured, false);
  assert.equal(status.available, false);
  assert.equal(status.connection, "not_configured");
  const configured = getGeminiStatus({ GEMINI_API_KEY: "placeholder" });
  assert.equal(configured.configured, true);
  assert.equal(configured.available, null);
  assert.equal(configured.connection, "untested");
  assert.match(configured.note, /disponibilidad real/);
});

test("Gemini validates tasks and missing keys before network access", async () => {
  await assert.rejects(
    routeGeminiTask({ messages: [{ role: "user", content: "Hola" }] }, {}),
    /GEMINI_API_KEY/
  );
  await assert.rejects(
    routeGeminiTask({ messages: [] }, { GEMINI_API_KEY: "test" }),
    /entre 1 y 30/
  );
});


test("Gemini sends real newline-separated system instructions and joins text parts with newlines", async () => {
  const originalFetch = globalThis.fetch;
  let requestBody;
  globalThis.fetch = async (_url, options) => {
    requestBody = JSON.parse(options.body);
    return {
      ok: true,
      headers: { get: () => "test-request" },
      json: async () => ({
        candidates: [{ content: { parts: [{ text: "Primera parte" }, { text: "Segunda parte" }] } }],
        usageMetadata: { totalTokenCount: 12 }
      })
    };
  };
  try {
    const result = await routeGeminiTask({
      messages: [
        { role: "system", content: "Regla uno" },
        { role: "system", content: "Regla dos" },
        { role: "user", content: "Crea un guion" }
      ]
    }, { GEMINI_API_KEY: "test-key", GEMINI_MODEL: "test-model" });
    assert.equal(requestBody.systemInstruction.parts[0].text, "Regla uno\n\nRegla dos");
    assert.equal(result.content, "Primera parte\nSegunda parte");
    assert.equal(result.requestId, "test-request");
  } finally {
    globalThis.fetch = originalFetch;
  }
});
