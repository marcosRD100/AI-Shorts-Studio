import test from "node:test";
import assert from "node:assert/strict";
import { validatePiperRequest, buildPiperArgs, isValidWav } from "./piper.js";

test("Piper accepts non-empty text and trims whitespace", () => {
  assert.deepEqual(validatePiperRequest({ text: "  Hola mundo  " }), { ok: true, text: "Hola mundo" });
});
test("Piper rejects empty and oversized text", () => {
  assert.equal(validatePiperRequest({ text: " " }).ok, false);
  assert.equal(validatePiperRequest({ text: "a".repeat(1501) }).ok, false);
});
test("Piper arguments use configured paths without shell interpolation", () => {
  assert.deepEqual(buildPiperArgs("C:/voices/es.onnx", "C:/temp/voice.wav"), ["--model", "C:/voices/es.onnx", "--output_file", "C:/temp/voice.wav"]);
});
test("WAV validation checks RIFF/WAVE signature", () => {
  const wav = Buffer.alloc(44);
  wav.write("RIFF", 0, "ascii"); wav.write("WAVE", 8, "ascii");
  assert.equal(isValidWav(wav), true);
  assert.equal(isValidWav(Buffer.from("not audio")), false);
});
