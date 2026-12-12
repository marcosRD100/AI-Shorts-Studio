import test from "node:test";
import assert from "node:assert/strict";
import { getModelRouterConfig, routeTextTask } from "./model-router.js";

test("defaults to local OmniRoute and blocks non-local gateway URLs", () => {
  assert.equal(getModelRouterConfig({}).provider, "omniroute");
  assert.throws(() => getModelRouterConfig({ OMNIROUTE_BASE_URL: "https://example.com/v1" }), /HTTP local/);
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
  assert.match(status.note, /nivel gratuito/);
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
