import test from "node:test";
import assert from "node:assert/strict";
import { validateStoryboard } from "./validation.js";
test("accepts and normalizes a valid storyboard", () => {
  const result = validateStoryboard({ project: " Demo ", scenes: [{ title: "Intro", seconds: 4 }] });
  assert.equal(result.ok, true);
  assert.equal(result.data.project, "Demo");
  assert.equal(result.data.estimatedSeconds, 4);
});
test("rejects malformed scenes and excessive scene counts", () => {
  assert.equal(validateStoryboard({ scenes: [null] }).ok, false);
  assert.equal(validateStoryboard({ scenes: Array(31).fill({ seconds: 1 }) }).ok, false);
});
test("rejects invalid durations and projects over three minutes", () => {
  assert.equal(validateStoryboard({ scenes: [{ seconds: 0 }] }).ok, false);
  assert.equal(validateStoryboard({ scenes: Array(4).fill({ seconds: 60 }) }).ok, false);
});

test("accepts only known animation and transition presets", () => {
  const result = validateStoryboard({ scenes: [
    { seconds: 4, animation: "glitch", transition: "wipe-left" },
    { seconds: 4, animation: "url(javascript:alert(1))", transition: "unknown" }
  ] });
  assert.equal(result.ok, true);
  assert.equal(result.data.scenes[0].animation, "glitch");
  assert.equal(result.data.scenes[0].transition, "wipe-left");
  assert.equal(result.data.scenes[1].animation, "fade");
  assert.equal(result.data.scenes[1].transition, "fade");
});
