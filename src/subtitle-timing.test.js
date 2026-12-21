import test from "node:test";
import assert from "node:assert/strict";
import { buildNarrationSubtitles } from "./subtitle-timing.js";

test("distributes narration sentences across available scenes", () => {
  const cues = buildNarrationSubtitles("Hola mundo. Esta es otra escena. Y aquí termina.", 3);
  assert.equal(cues.length, 3);
  assert.deepEqual(cues.map(cue => cue.sceneIndex), [0, 1, 2]);
  assert.deepEqual(cues.map(cue => cue.text), ["Hola mundo.", "Esta es otra escena.", "Y aquí termina."]);
});

test("splits multiple sentences into ordered cues within a scene", () => {
  const cues = buildNarrationSubtitles("Primera. Segunda. Tercera.", 1);
  assert.equal(cues.length, 3);
  assert.equal(cues[0].startRatio, 0.08);
  assert.equal(cues[2].endRatio, 0.92);
  assert.ok(cues.every((cue, index) => cue.endRatio > cue.startRatio && (!index || cue.startRatio >= cues[index - 1].endRatio)));
});

test("handles empty narration and invalid scene counts", () => {
  assert.deepEqual(buildNarrationSubtitles("", 2), []);
  assert.deepEqual(buildNarrationSubtitles("Texto.", 0), []);
  assert.deepEqual(buildNarrationSubtitles("Texto.", 31), []);
});

test("limits subtitle count and cue text size", () => {
  const cues = buildNarrationSubtitles(Array.from({ length: 150 }, () => "Una frase larga.").join(" "), 2);
  assert.ok(cues.length <= 120);
  assert.ok(cues.every(cue => cue.text.length <= 500 && cue.startRatio >= 0 && cue.endRatio <= 1));
});

test("splits long sentences without losing words", () => {
  const text = Array.from({ length: 35 }, (_, i) => "palabra" + i).join(" ") + ".";
  const cues = buildNarrationSubtitles(text, 1);
  assert.ok(cues.length > 1);
  assert.equal(cues.map(cue => cue.text).join(" "), text);
  assert.ok(cues.every(cue => cue.text.split(" ").length <= 12));
});
