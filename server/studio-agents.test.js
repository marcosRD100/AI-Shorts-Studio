import test from "node:test";
import assert from "node:assert/strict";
import { runStudioWorkflow, stages, routeAgentTask } from "./studio-agents.js";

test("workflow runs sixteen specialist agents in sequence", async () => {
  const calls = [];
  const result = await runStudioWorkflow("Video de ciencia", { route: async input => {
    calls.push(input.messages[0].content);
    return { content: "Salida " + calls.length, provider: "mock", model: "mock-model", usage: { totalTokenCount: 12 } };
  }});
  assert.equal(stages.length, 16);
  assert.equal(calls.length, 16);
  assert.equal(result.stages.length, 16);
  assert.equal(result.stages[0].id, "researcher");
  assert.equal(result.stages.some(stage => stage.id === "fact_checker"), true);
  assert.equal(result.stages.some(stage => stage.id === "visual_assets"), true);
  assert.equal(result.stages.some(stage => stage.id === "continuity"), true);
  assert.equal(result.stages.some(stage => stage.id === "prompt_engineer"), true);
  assert.equal(result.stages.some(stage => stage.id === "thumbnail"), true);
  assert.equal(result.stages.some(stage => stage.id === "accessibility"), true);
  assert.equal(result.stages.some(stage => stage.id === "platform"), true);
  assert.equal(result.stages.at(-1).id, "reviewer");
});

test("Gemini fallback is used only when configured and primary fails", async () => {
  const result = await routeAgentTask({ messages: [{ role: "user", content: "test" }] }, {
    primary: async () => { throw new Error("primary offline"); },
    geminiStatus: () => ({ configured: true }),
    fallback: async () => ({ content: "fallback", provider: "gemini" })
  });
  assert.equal(result.fallbackUsed, true);
  assert.equal(result.provider, "gemini");
});

test("no Gemini key means primary error is returned without fallback", async () => {
  await assert.rejects(routeAgentTask({}, {
    primary: async () => { throw new Error("primary unavailable"); },
    geminiStatus: () => ({ configured: false }),
    fallback: async () => { throw new Error("should not run"); }
  }), /primary unavailable/);
});
