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

test("preserves bounded visual production directions for each scene", () => {
  const result = validateStoryboard({ scenes: [{
    seconds: 5,
    visualPrompt: "A yellow taxi crossing a rainy neon city, original 2D illustration",
    camera: "Wide shot, slow push-in",
    lighting: "Blue night with warm headlights",
    soundCue: "Rain and distant traffic"
  }] });
  assert.equal(result.ok, true);
  assert.equal(result.data.scenes[0].visualPrompt, "A yellow taxi crossing a rainy neon city, original 2D illustration");
  assert.equal(result.data.scenes[0].camera, "Wide shot, slow push-in");
  assert.equal(result.data.scenes[0].lighting, "Blue night with warm headlights");
  assert.equal(result.data.scenes[0].soundCue, "Rain and distant traffic");
});

test("limits visual direction fields and ignores non-string values", () => {
  const result = validateStoryboard({ scenes: [{
    visualPrompt: "x".repeat(1200), camera: 42, lighting: "  soft key light  "
  }] });
  assert.equal(result.ok, true);
  assert.equal(result.data.scenes[0].visualPrompt.length, 900);
  assert.equal(result.data.scenes[0].camera, "");
  assert.equal(result.data.scenes[0].lighting, "soft key light");
});
