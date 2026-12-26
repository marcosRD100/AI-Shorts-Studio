import test from "node:test";
import assert from "node:assert/strict";
import { createVideoStoryboard } from "./video-creator.js";

test("creates and validates a renderable storyboard", async () => {
  const storyboard = { project: "Demo", format: "Vertical 9:16", scenes: [
    { title: "Gancho", setting: "Ciudad", action: "La cámara se acerca", dialogue: "Mira esto", speaker: "Narrador", seconds: 5 }
  ] };
  const result = await createVideoStoryboard("Haz un video demo", { route: async () => ({ provider: "test", model: "mock", content: JSON.stringify(storyboard) }) });
  assert.equal(result.ok, true);
  assert.equal(result.storyboard.scenes.length, 1);
});

test("rejects invalid model output", async () => {
  await assert.rejects(createVideoStoryboard("Idea", { route: async () => ({ content: "No es JSON" }) }), /JSON válido/);
});

test("rejects empty prompt without calling model", async () => {
  await assert.rejects(createVideoStoryboard(" ", { route: async () => { throw Error("unexpected"); } }), /Describe el video/);
});
