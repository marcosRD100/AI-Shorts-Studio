import test from "node:test";
import assert from "node:assert/strict";
import { parseNodeVersion, meetsNodeRequirement, checkBinary, collectDiagnostics } from "./doctor.js";

test("Node version parser handles v prefix", () => {
  assert.deepEqual(parseNodeVersion("v22.19.0"), [22, 19, 0]);
  assert.equal(parseNodeVersion("invalid"), null);
});
test("Node requirement accepts 22.19 and newer", () => {
  assert.equal(meetsNodeRequirement("v22.19.0"), true);
  assert.equal(meetsNodeRequirement("v23.0.0"), true);
  assert.equal(meetsNodeRequirement("v22.18.9"), false);
  assert.equal(meetsNodeRequirement("v20.0.0"), false);
});
test("binary check reports missing commands without throwing", () => {
  assert.equal(checkBinary("missing", [], () => ({ error: new Error("missing"), status: null })), false);
  assert.equal(checkBinary("present", [], () => ({ error: null, status: 0 })), true);
});


test("diagnostics reports required tools, optional providers and low-memory systems", async () => {
  const result = await collectDiagnostics({
    env: { PIPER_BIN: "piper", PIPER_MODEL_ES_PATH: "", PIPER_MODEL_EN_PATH: "" },
    nodeVersion: "v22.19.0",
    memoryBytes: 8 * 1024 ** 3,
    binaryCheck: command => command === "ffmpeg" || command === "ffprobe",
    fetcher: async () => { throw new Error("ComfyUI offline"); }
  });
  assert.equal(result.node.ok, true);
  assert.equal(result.ffmpeg.ok, true);
  assert.equal(result.ffprobe.ok, true);
  assert.equal(result.piper.ok, false);
  assert.equal(result.comfyui.ok, false);
  assert.equal(result.memory.lowMemory, true);
  assert.equal(result.memory.gb, 8);
});
