import test from "node:test";
import assert from "node:assert/strict";
import { runStudioWorkflow } from "./studio-agents.js";
test("runs stages in order with handoffs", async () => {
  const calls = [];
  const result = await runStudioWorkflow("Una historia", { route: async input => {
    calls.push(input);
    return { content: "resultado " + calls.length, model: "test" };
  } });
  assert.deepEqual(result.stages.map(s => s.id), ["planner", "director", "reviewer"]);
  assert.match(calls[1].messages[1].content, /resultado 1/);
  assert.equal(result.output, "resultado 3");
});
test("rejects invalid prompts before calling provider", async () => {
  await assert.rejects(runStudioWorkflow("", { route: () => { throw Error("unexpected"); } }), /Escribe/);
});
