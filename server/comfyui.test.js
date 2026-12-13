import test from "node:test";
import assert from "node:assert/strict";
import { prepareComfyWorkflow, flattenComfyOutputs, validateComfyVideoOutputs, buildConcatFilter, buildVoiceoverMixFilter, validateFinalVideo, getOutputDimensions, buildSrtContent, buildSubtitleBurnFilter, alignSubtitlesToClipDurations, validateClipDurations, getComfyJobState, validateSourceClipMetadata } from "./comfyui.js";

test("replaces the explicit prompt marker in a ComfyUI API workflow", () => {
  const result = prepareComfyWorkflow({
    "1": { class_type: "CLIPTextEncode", inputs: { text: "{{PROMPT}}" } },
    "2": { class_type: "SaveVideo", inputs: { filename_prefix: "studio" } }
  }, "A cinematic animated scene");
  assert.equal(result.ok, true);
  assert.equal(result.replacements, 1);
  assert.equal(result.parameterReplacements, 0);
  assert.equal(result.workflow["1"].inputs.text, "A cinematic animated scene");
});

test("replaces duration, frame rate and resolution markers with typed workflow values", () => {
  const result = prepareComfyWorkflow({
    "1": { class_type: "LTXVEmptyLatentVideo", inputs: {
      positive: "{{PROMPT}}", length: "{{FRAMES}}", ltx_length: "{{LTX_FRAMES}}", frame_rate: "{{FPS}}",
      width: "{{WIDTH}}", height: "{{HEIGHT}}", seconds: "{{DURATION_SECONDS}}",
      note: "Target {{WIDTH}}x{{HEIGHT}} at {{FPS}} fps"
    } }
  }, "A continuous cinematic shot", { seconds: 6, format: "16:9" });
  assert.equal(result.ok, true);
  assert.equal(result.parameterReplacements, 9);
  assert.equal(result.workflow["1"].inputs.length, 180);
  assert.equal(result.workflow["1"].inputs.ltx_length, 185);
  assert.equal(result.workflow["1"].inputs.frame_rate, 30);
  assert.equal(result.workflow["1"].inputs.width, 1920);
  assert.equal(result.workflow["1"].inputs.height, 1080);
  assert.equal(result.workflow["1"].inputs.seconds, 6);
  assert.equal(result.workflow["1"].inputs.note, "Target 1920x1080 at 30 fps");
});

test("rejects invalid scene durations for workflow parameters", () => {
  assert.equal(prepareComfyWorkflow({ "1": { text: "{{PROMPT}}" } }, "clip", { seconds: 0 }).ok, false);
  assert.equal(prepareComfyWorkflow({ "1": { text: "{{PROMPT}}" } }, "clip", { seconds: 61 }).ok, false);
  assert.equal(prepareComfyWorkflow({ "1": { text: "{{PROMPT}}" } }, "clip", { format: "4:3" }).ok, false);
});

test("rejects workflows without a prompt marker", () => {
  const result = prepareComfyWorkflow({ "1": { class_type: "EmptyLatentImage", inputs: {} } }, "Make a clip");
  assert.equal(result.ok, false);
  assert.match(result.error, /{{PROMPT}}/);
});

test("rejects malformed or oversized prompt input", () => {
  assert.equal(prepareComfyWorkflow([], "test").ok, false);
  assert.equal(prepareComfyWorkflow({ "1": {} }, "x".repeat(8001)).ok, false);
});

test("detecta trabajos de ComfyUI completados, en ejecución y fallidos", () => {
  assert.deepEqual(getComfyJobState({ status: { completed: true, status_str: "success" } }), { status: "completed", error: null });
  assert.deepEqual(getComfyJobState({ status: { completed: false, status_str: "running" } }), { status: "running", error: null });
  assert.equal(getComfyJobState({ status: { completed: false, status_str: "error" } }).status, "failed");
  assert.equal(getComfyJobState({ status: { messages: [["execution_error", {}]] } }).status, "failed");
  assert.equal(getComfyJobState({ status: { messages: [["execution_error", {
    exception_message: "CUDA out of memory",
    node_type: "KSampler",
    node_id: "42"
  }]] } }).error, "ComfyUI: CUDA out of memory · Nodo: KSampler · ID: 42");
  assert.ok(getComfyJobState({ status: { messages: [["execution_error", {
    exception_message: "linea\\nsegunda\\tparte"
  }]] } }).error.length < 500);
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
  assert.equal(validateComfyVideoOutputs([{ kind: "videos", filename: "..", subfolder: "", type: "output" }]).ok, false);
  assert.equal(validateComfyVideoOutputs([{ kind: "videos", filename: "clip.mp4", subfolder: "renders/./private", type: "output" }]).ok, false);
  assert.equal(validateComfyVideoOutputs([{ kind: "videos", filename: "clip.mp4", subfolder: "renders/../private", type: "output" }]).ok, false);
});


test("valida la duración total antes de descargar y renderizar clips", () => {
  assert.deepEqual(validateClipDurations([4, 5, 6]), { ok: true, durations: [4, 5, 6], total: 15 });
  assert.equal(validateClipDurations([]).ok, false);
  assert.equal(validateClipDurations([4, 0]).ok, false);
  assert.equal(validateClipDurations(Array(30).fill(30)).ok, false);
  assert.match(validateClipDurations([301, 300]).error, /Divide el proyecto/);
});

test("construye montaje con audio y silencio cuando un clip no tiene pista", () => {
  const filter = buildConcatFilter([true, false], [4.5, 3], 1080, 1920);
  assert.match(filter, /\[0:a:0\]aresample=48000/);
  assert.match(filter, /anullsrc=r=48000:cl=stereo,atrim=duration=3\.000/);
  assert.match(filter, /\[0:v:0\]setpts=PTS-STARTPTS/);
  assert.match(filter, /flags=lanczos/);
  assert.match(filter, /tpad=stop_mode=clone:stop_duration=4\.500,trim=duration=4\.500/);
  assert.match(filter, /trim=duration=4\.500,setpts=PTS-STARTPTS/);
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

test("rechaza MP4 sin audio AAC estéreo, con fps inválidos o duración excesiva", () => {
  const baseVideo = { codec_type: "video", codec_name: "h264", width: 1080, height: 1920, avg_frame_rate: "30/1" };
  const validAudio = { codec_type: "audio", codec_name: "aac", sample_rate: "48000", channels: 2 };
  const noAudio = validateFinalVideo({ format: { duration: "5" }, streams: [baseVideo] }, 1080, 1920);
  assert.equal(noAudio.ok, false);
  assert.match(noAudio.error, /audioCodec/);
  const badRate = validateFinalVideo({ format: { duration: "5" }, streams: [{ ...baseVideo, avg_frame_rate: "0/0" }, validAudio] }, 1080, 1920);
  assert.equal(badRate.ok, false);
  assert.match(badRate.error, /frameRate/);
  const tooLong = validateFinalVideo({ format: { duration: "601" }, streams: [baseVideo, validAudio] }, 1080, 1920);
  assert.equal(tooLong.ok, false);
  assert.match(tooLong.error, /duration/);
  assert.equal(validateFinalVideo({ format: { duration: "5" }, streams: [baseVideo, validAudio] }, 1080, 1920).ok, true);
});


test("valida metadatos incompletos sin lanzar excepciones", () => {
  assert.equal(validateFinalVideo(null, 1080, 1920).ok, false);
  assert.equal(validateFinalVideo([], 1080, 1920).ok, false);
  assert.equal(validateFinalVideo({ streams: [null] }, 1080, 1920).ok, false);
  assert.equal(validateFinalVideo({ streams: [null, { codec_type: "video", codec_name: "h264", width: 1080, height: 1920, avg_frame_rate: "30/1" }] }, 1080, 1920).ok, false);
  assert.equal(validateFinalVideo({ format: { duration: "5" }, streams: [null] }, 1080, 1920).ok, false);
});

test("acepta fps fraccionarios cercanos a 30 y rechaza audio con formato incorrecto", () => {
  const video = { codec_type: "video", codec_name: "h264", width: 1920, height: 1080, avg_frame_rate: "30000/1001" };
  const audio = { codec_type: "audio", codec_name: "aac", sample_rate: "48000", channels: 2 };
  assert.equal(validateFinalVideo({ format: { duration: "20" }, streams: [video, audio] }, 1920, 1080).ok, true);
  assert.equal(validateFinalVideo({ format: { duration: "20" }, streams: [video, { ...audio, channels: 1 }] }, 1920, 1080).ok, false);
  assert.equal(validateFinalVideo({ format: { duration: "20" }, streams: [video, { ...audio, sample_rate: "44100" }] }, 1920, 1080).ok, false);
});

test("selecciona dimensiones Full HD para vertical, horizontal y cuadrado", () => {
  assert.deepEqual(getOutputDimensions("9:16"), { width: 1080, height: 1920, label: "Full HD vertical" });
  assert.deepEqual(getOutputDimensions("16:9"), { width: 1920, height: 1080, label: "Full HD horizontal" });
  assert.deepEqual(getOutputDimensions("1:1"), { width: 1080, height: 1080, label: "Full HD cuadrado" });
});

test("rechaza formatos de salida no admitidos en vez de asumir vertical", () => {
  assert.throws(() => getOutputDimensions("4:3"), /Formato de video no válido/);
  assert.throws(() => getOutputDimensions("wide"), /Formato de video no válido/);
  assert.equal(getOutputDimensions(undefined).width, 1080);
});

test("supports a full 30-scene storyboard through final assembly", () => {
  const clips = Array.from({ length: 30 }, (_, index) => ({
    kind: "videos", filename: "clip-" + index + ".mp4", subfolder: "", type: "output"
  }));
  assert.equal(validateComfyVideoOutputs(clips).ok, true);
  assert.equal(validateComfyVideoOutputs([...clips, { ...clips[0], filename: "clip-31.mp4" }]).ok, false);
  const filter = buildConcatFilter(Array(30).fill(false), Array(30).fill(1), 1080, 1920);
  assert.match(filter, /concat=n=30:v=1:a=1/);
  assert.match(buildVoiceoverMixFilter(30, 30), /\[30:a:0\]/);
  assert.throws(() => buildVoiceoverMixFilter(31, 30), /narración/);
});


test("genera subtítulos SRT sincronizados y limita tiempos al video", () => {
  const srt = buildSrtContent([
    { start: 0, end: 2.25, text: "Narrador: Hola mundo" },
    { start: 2.25, end: 8, text: "Segunda frase" },
    { start: 8, end: 12, text: "Fuera del video" }
  ], 10);
  assert.match(srt, /00:00:00,000 --> 00:00:02,250/);
  assert.match(srt, /00:00:02,250 --> 00:00:08,000/);
  assert.match(srt, /00:00:08,000 --> 00:00:10,000/);
  assert.match(srt, /00:00:08,000 --> 00:00:10,000\nFuera del video/);
  const sorted = buildSrtContent([
    { start: 3, end: 4, text: "Segundo" },
    { start: 0, end: 1, text: "Primero" }
  ], 5);
  assert.ok(sorted.indexOf("Primero") < sorted.indexOf("Segundo"));
});

test("emite SRT con saltos de línea reales y conserva caracteres españoles", () => {
  const srt = buildSrtContent([
    { start: 0, end: 1.25, text: "¡Hola, señor!\r\n¿Cómo estás? --> ¡Bien!" }
  ], 2);
  assert.equal(
    srt,
    "1\n00:00:00,000 --> 00:00:01,250\n¡Hola, señor! ¿Cómo estás? → ¡Bien!\n"
  );
  assert.equal(srt.includes("\\n"), false);
  assert.equal(srt.endsWith("\n"), true);
});

test("rechaza texto de subtítulos vacío o tiempos inválidos y escapa rutas FFmpeg", () => {
  assert.equal(buildSrtContent([{ start: -1, end: 2, text: "No" }, { start: 1, end: 1, text: "No" }], 10), "");
  assert.throws(() => buildSrtContent([], 0), /Duración/);
  assert.match(buildSubtitleBurnFilter("C:\\videos\\sub.srt"), /subtitles=filename=/);
  assert.match(buildSubtitleBurnFilter("/tmp/sub.srt"), /Alignment=2/);
});


test("alinea subtítulos con la duración real de cada clip, no con segundos estimados", () => {
  const aligned = alignSubtitlesToClipDurations([
    { sceneIndex: 0, startRatio: 0, endRatio: 0.5, text: "Primera escena" },
    { sceneIndex: 1, startRatio: 0.25, endRatio: 1, text: "Segunda escena" }
  ], [4, 6]);
  assert.deepEqual(aligned, [
    { start: 0, end: 2, text: "Primera escena" },
    { start: 5.5, end: 10, text: "Segunda escena" }
  ]);
  assert.deepEqual(alignSubtitlesToClipDurations([{ sceneIndex: 4, startRatio: 0, endRatio: 1, text: "Fuera" }], [4]), []);
  assert.deepEqual(alignSubtitlesToClipDurations([
    { sceneIndex: 1, startRatio: 0.5, endRatio: 1, text: "Después" },
    { sceneIndex: 0, startRatio: 0, endRatio: 0.5, text: "Antes" }
  ], [4, 6]), [
    { start: 0, end: 2, text: "Antes" },
    { start: 7, end: 10, text: "Después" }
  ]);
  assert.deepEqual(alignSubtitlesToClipDurations([
    { sceneIndex: 0, startRatio: 0, endRatio: 0.5, text: "  " },
    { sceneIndex: 0, startRatio: 0, endRatio: 0.5, text: "Válido" }
  ], [4]), [{ start: 0, end: 2, text: "Válido" }]);
  assert.throws(() => alignSubtitlesToClipDurations([], []), /alinear/);
  assert.throws(() => alignSubtitlesToClipDurations(Array(501).fill({}), [4]), /alinear/);
});


test("rechaza clips de ComfyUI sin pista de video o con metadatos inválidos", () => {
  assert.deepEqual(validateSourceClipMetadata({
    format: { duration: "4.5" },
    streams: [
      { codec_type: "video", codec_name: "h264", width: 1280, height: 720 },
      { codec_type: "audio", codec_name: "aac" }
    ]
  }), { ok: true, duration: 4.5, hasAudio: true, width: 1280, height: 720, codec: "h264" });
  assert.equal(validateSourceClipMetadata({ format: { duration: "4" }, streams: [{ codec_type: "audio" }] }).ok, false);
  assert.equal(validateSourceClipMetadata({ format: { duration: "4" }, streams: [{ codec_type: "video", codec_name: "h264", width: 0, height: 720 }] }).ok, false);
  assert.equal(validateSourceClipMetadata({ format: { duration: "0" }, streams: [{ codec_type: "video", codec_name: "h264", width: 1280, height: 720 }] }).ok, false);
  assert.equal(validateSourceClipMetadata({ format: { duration: "4" }, streams: [{ codec_type: "video", codec_name: "h264", width: 16000, height: 9000 }] }).ok, false);
  assert.equal(validateSourceClipMetadata({ format: { duration: "4" }, streams: [{ codec_type: "video", codec_name: "h264", width: 7680, height: 4320 }] }).ok, true);
});

