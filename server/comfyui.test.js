import test from "node:test";
import assert from "node:assert/strict";
import { prepareComfyWorkflow, flattenComfyOutputs } from "./comfyui.js";

test("replaces the explicit prompt marker in a ComfyUI API workflow", () => {
  const result = prepareComfyWorkflow({
    "1": { class_type: "CLIPTextEncode", inputs: { text: "{{PROMPT}}" } },
    "2": { class_type: "SaveVideo", inputs: { filename_prefix: "studio" } }
  }, "A cinematic animated scene");
  assert.equal(result.ok, true);
  assert.equal(result.replacements, 1);
  assert.equal(result.workflow["1"].inputs.text, "A cinematic animated scene");
});

test("rejects workflows without a prompt marker", () => {
  const result = prepareComfyWorkflow({ "1": { class_type: "EmptyLatentImage", inputs: {} } }, "Make a clip");
  assert.equal(result.ok, false);
  assert.match(result.error, /{{PROMPT}}/);
});

test("rejects malformed or oversized prompt input", () => {
  assert.equal(prepareComfyWorkflow([], "test").ok, false);
  assert.equal(prepareComfyWorkflow({ "1": {} }, "x".repeat(4001)).ok, false);
});

test("extracts only safe ComfyUI output filenames", () => {
  const result = flattenComfyOutputs({
    outputs: {
      "7": { videos: [{ filename: "clip.mp4", subfolder: "", type: "output" }], images: [{ filename: "../secret", type: "output" }] }
    }
  });
  assert.equal(result.length, 1);
  assert.match(result[0].url, /clip.mp4/);
});
