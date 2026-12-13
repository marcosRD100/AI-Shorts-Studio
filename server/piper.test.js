import test from "node:test";
import assert from "node:assert/strict";
import { execPath } from "node:process";
import { validatePiperRequest, resolvePiperModel, buildPiperArgs, isValidWav, runPiperProcess } from "./piper.js";
test("Piper accepts text and defaults to Spanish", () => assert.deepEqual(validatePiperRequest({text:"  Hola mundo  "}),{ok:true,text:"Hola mundo",language:"es"}));
test("Piper accepts English and rejects unsupported languages", () => { assert.equal(validatePiperRequest({text:"Hello",language:"en"}).language,"en"); assert.equal(validatePiperRequest({text:"Hello",language:"fr"}).ok,false); });
test("Piper rejects empty and oversized text", () => { assert.equal(validatePiperRequest({text:" "}).ok,false); assert.equal(validatePiperRequest({text:"a".repeat(1501)}).ok,false); });
test("Spanish and English resolve to separate configured models", () => { const env={PIPER_MODEL_ES_PATH:"es.onnx",PIPER_MODEL_EN_PATH:"en.onnx"}; assert.equal(resolvePiperModel("es",env),"es.onnx"); assert.equal(resolvePiperModel("en",env),"en.onnx"); });
test("legacy model path is a Spanish fallback only", () => { const env={PIPER_MODEL_PATH:"legacy.onnx"}; assert.equal(resolvePiperModel("es",env),"legacy.onnx"); assert.equal(resolvePiperModel("en",env),""); });
test("Piper arguments do not use shell interpolation", () => assert.deepEqual(buildPiperArgs("C:/voices/es.onnx","C:/temp/voice.wav"),["--model","C:/voices/es.onnx","--output_file","C:/temp/voice.wav"]));
test("WAV validation checks format and data chunks", () => {
  const wav = Buffer.alloc(48);
  wav.write("RIFF", 0, "ascii"); wav.writeUInt32LE(40, 4); wav.write("WAVE", 8, "ascii");
  wav.write("fmt ", 12, "ascii"); wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(22050, 24); wav.writeUInt32LE(44100, 28);
  wav.writeUInt16LE(2, 32); wav.writeUInt16LE(16, 34);
  wav.write("data", 36, "ascii"); wav.writeUInt32LE(4, 40); wav.writeInt16LE(10, 44);
  assert.equal(isValidWav(wav), true);
  assert.equal(isValidWav(Buffer.from("not audio")), false);
  const truncated = Buffer.from(wav); truncated.writeUInt32LE(500, 16);
  assert.equal(isValidWav(truncated), false);
  const empty = Buffer.from(wav); empty.writeUInt32LE(0, 40);
  assert.equal(isValidWav(empty), false);
  const invalidRate = Buffer.from(wav); invalidRate.writeUInt32LE(0, 24);
  assert.equal(isValidWav(invalidRate), false);
});

test("Piper process runner completes and sends text without a shell", async () => {
  await runPiperProcess(execPath, ["-e", "process.stdin.resume(); process.stdin.on('end', () => process.exit(0));"], "texto de prueba", 2000);
});
test("Piper process runner stops a process that exceeds its timeout", async () => {
  await assert.rejects(
    runPiperProcess(execPath, ["-e", "setInterval(() => {}, 1000);"], "texto", 100),
    /superó el límite de 1 segundos/
  );
});

test("Piper process runner rejects invalid arguments before spawning", async () => {
  await assert.rejects(runPiperProcess("", [], "texto"), /configuración.*no es válida/i);
  await assert.rejects(runPiperProcess(execPath, ["ok"], "texto", 50), /configuración.*no es válida/i);
  await assert.rejects(runPiperProcess(execPath, [1], "texto"), /configuración.*no es válida/i);
});
test("Piper process runner reports a missing executable cleanly", async () => {
  await assert.rejects(
    runPiperProcess("__piper_executable_that_does_not_exist__", [], "texto", 2000),
    /No se encontró Piper/
  );
});
