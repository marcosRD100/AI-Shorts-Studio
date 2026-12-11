import test from "node:test";
import assert from "node:assert/strict";
import { prepareComfyWorkflow, flattenComfyOutputs, validateComfyVideoOutputs, buildConcatFilter, buildVoiceoverMixFilter, validateFinalVideo, getOutputDimensions } from "./comfyui.js";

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


test("valida una lista de clips de video para ensamblar", () => {
  const result = validateComfyVideoOutputs([{ kind: "videos", filename: "clip-1.mp4", subfolder: "", type: "output" }]);
  assert.equal(result.ok, true);
  assert.equal(result.outputs.length, 1);
});

test("rechaza rutas inseguras y archivos que no son video", () => {
  assert.equal(validateComfyVideoOutputs([{ kind: "videos", filename: "../secret.mp4", subfolder: "", type: "output" }]).ok, false);
  assert.equal(validateComfyVideoOutputs([{ kind: "images", filename: "frame.png", subfolder: "", type: "output" }]).ok, false);
});


test("construye montaje con audio y silencio cuando un clip no tiene pista", () => {
  const filter = buildConcatFilter([true, false], [4.5, 3], 1080, 1920);
  assert.match(filter, /\[0:a:0\]aresample=48000/);
  assert.match(filter, /anullsrc=r=48000:cl=stereo,atrim=duration=3\.000/);
  assert.match(filter, /concat=n=2:v=1:a=1\[outv\]\[outa\]/);
});

test("rechaza duraciones no válidas en el montaje", () => {
  assert.throws(() => buildConcatFilter([true], [0], 1080, 1920), /Duración/);
});


test("construye mezcla de narración sobre el audio original sin alargar el video", () => {
  const filter = buildVoiceoverMixFilter(2, 12.345);
  assert.match(filter, /\[outa\]volume=0\.28\[clipaudio\]/);
  assert.match(filter, /\[2:a:0\]aresample=48000/);
  assert.match(filter, /atrim=duration=12\.345/);
  assert.match(filter, /amix=inputs=2:duration=first/);
  assert.throws(() => buildVoiceoverMixFilter(0, 10), /narración/);
  assert.throws(() => buildVoiceoverMixFilter(2, 0), /narración/);
});

test("aprueba un MP4 final con resolución, fps, H.264 y audio AAC esperados", () => {
  const result = validateFinalVideo({
    format: { duration: "12.5" },
    streams: [
      { codec_type: "video", codec_name: "h264", width: 1080, height: 1920, avg_frame_rate: "30/1" },
      { codec_type: "audio", codec_name: "aac", sample_rate: "48000", channels: 2 }
    ]
  }, 1080, 1920);
  assert.equal(result.ok, true);
  assert.equal(result.duration, 12.5);
});

test("rechaza un MP4 que no cumple resolución o códecs finales", () => {
  const result = validateFinalVideo({
    format: { duration: "8" },
    streams: [{ codec_type: "video", codec_name: "vp9", width: 720, height: 1280, avg_frame_rate: "24/1" }]
  }, 1080, 1920);
  assert.equal(result.ok, false);
  assert.match(result.error, /control de calidad/);
});


test("selecciona dimensiones Full HD para vertical, horizontal y cuadrado", () => {
  assert.deepEqual(getOutputDimensions("9:16"), { width: 1080, height: 1920, label: "Full HD vertical" });
  assert.deepEqual(getOutputDimensions("16:9"), { width: 1920, height: 1080, label: "Full HD horizontal" });
  assert.deepEqual(getOutputDimensions("1:1"), { width: 1080, height: 1080, label: "Full HD cuadrado" });
});
