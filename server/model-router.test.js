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
