import { runStudioWorkflow } from "./studio-agents.js";
import { createVideoStoryboard } from "./video-creator.js";
import express from "express";
import { spawn } from "node:child_process";
import { mkdir, mkdtemp, rm, writeFile, stat, access, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Readable, Transform } from "node:stream";
import { pipeline } from "node:stream/promises";
import { createWriteStream } from "node:fs";
import crypto from "node:crypto";
import PQueue from "p-queue";
import { validateStoryboard } from "./validation.js";
import { collectDiagnostics } from "../scripts/doctor.js";
import { getRouterStatus, routeTextTask, getClaudeStatus, collaborateOnTask, getGeminiStatus, routeGeminiTask, collaborateGeminiTask } from "./model-router.js";
import { validatePiperRequest, resolvePiperModel, buildPiperArgs, isValidWav, runPiperProcess } from "./piper.js";
import { prepareComfyWorkflow, flattenComfyOutputs, validateComfyVideoOutputs, buildConcatFilter, buildVoiceoverMixFilter, validateFinalVideo, getOutputDimensions, buildSrtContent, buildSubtitleBurnFilter, alignSubtitlesToClipDurations, validateClipDurations, getComfyJobState, validateSourceClipMetadata } from "./comfyui.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const app = express();
const port = Number(process.env.PORT || 4174);
const renderQueue = new PQueue({ concurrency: 1 });
const allowedOrigin = process.env.STUDIO_ORIGIN || "http://localhost:5173";
app.use(express.json({ limit: "5mb" }));
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && origin !== allowedOrigin && origin !== "http://127.0.0.1:5173") return res.status(403).json({ error: "Origen no permitido." });
  res.setHeader("Access-Control-Allow-Origin", origin || allowedOrigin);
  res.setHeader("Vary", "Origin");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});

const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
const clean = (value, max = 500) => String(value ?? "").slice(0, max);
function composition(data) {
  const scenes = data.scenes.map((scene, index) => {
    const title = escapeHtml(clean(scene.title || `Escena ${index + 1}`, 120));
    const setting = escapeHtml(clean(scene.setting, 300));
    const action = escapeHtml(clean(scene.action, 500));
    const visualPrompt = escapeHtml(clean(scene.visualPrompt, 900));
    const camera = escapeHtml(clean(scene.camera, 180));
    const lighting = escapeHtml(clean(scene.lighting, 180));
    const soundCue = escapeHtml(clean(scene.soundCue, 180));
    const dialogue = escapeHtml(clean(scene.dialogue, 400));
    const speaker = escapeHtml(clean(scene.speaker, 80));
    const animation = ["fade","zoom-in","zoom-out","slide-left","slide-right","slide-up","bounce","rotate","glitch","ken-burns","parallax"].includes(scene.animation) ? scene.animation : "fade";
    const transition = ["fade","cut","wipe-left","wipe-right","zoom"].includes(scene.transition) ? scene.transition : "fade";
    const seconds = Math.max(1, Math.min(60, Number(scene.seconds) || 5));
    return { title, setting, action, visualPrompt, camera, lighting, soundCue, dialogue, speaker, animation, transition, seconds };
  });
  const total = scenes.reduce((sum, scene) => sum + scene.seconds, 0);
  const cards = scenes.map((scene, index) => {
    const start = scenes.slice(0, index).reduce((sum, item) => sum + item.seconds, 0);
    const delay = scenes.slice(0, index).reduce((sum, item) => sum + item.seconds, 0);
    return `<section class="scene anim-${scene.animation} transition-${scene.transition}" style="--start:${start}s;--duration:${scene.seconds}s;--delay:${delay}s"><div class="eyebrow">ESCENA ${index + 1} / ${scenes.length}</div><h1>${scene.title}</h1><p class="setting">${scene.setting}</p><p class="action">${scene.action}</p>${scene.visualPrompt ? `<aside class="visual-direction"><b>DIRECCIÓN VISUAL</b><span>${scene.visualPrompt}</span>${scene.camera ? `<small>CÁMARA · ${scene.camera}</small>` : ""}${scene.lighting ? `<small>LUZ · ${scene.lighting}</small>` : ""}${scene.soundCue ? `<small>SONIDO · ${scene.soundCue}</small>` : ""}</aside>` : ""}<blockquote>${scene.dialogue ? `“${scene.dialogue}”` : ""}<small>${scene.speaker}</small></blockquote><span class="scene-number">AI SHORTS STUDIO</span></section>`;
  }).join("\n");
  const format = String(data.format || "").includes("16:9") ? [1920,1080] : String(data.format || "").includes("1:1") ? [1080,1080] : [1080,1920];
  const title = escapeHtml(clean(data.project || "AI Shorts Studio", 100));
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><style>
*{box-sizing:border-box}html,body{margin:0;width:100%;height:100%;overflow:hidden;background:#080b15;color:#fff;font-family:Inter,Arial,sans-serif}.stage{position:relative;width:100vw;height:100vh;background:radial-gradient(ellipse at 75% 20%,#294b73 0%,transparent 45%),linear-gradient(145deg,#090d19,#17253c 55%,#090b12)}.stage:before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(120deg,transparent 0 70px,rgba(255,255,255,.025) 71px 73px)}.scene{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;padding:9%;opacity:0;animation:show var(--duration)s ease-in-out var(--delay)s both;will-change:transform,opacity;overflow:hidden}
.scene:before{content:"";position:absolute;inset:0;z-index:2;pointer-events:none;background:#080b15;animation:overlay-fade .55s ease var(--delay)s both}.scene:after{content:"";position:absolute;inset:0;pointer-events:none;opacity:.12;background:linear-gradient(110deg,transparent 30%,#fff 50%,transparent 70%);transform:translateX(-130%);animation:light-sweep var(--duration)s ease-in-out var(--delay)s both}
.scene>*{position:relative;z-index:1}
.anim-zoom-in{animation:zoom-in var(--duration)s ease-in-out var(--delay)s both}
.anim-zoom-out{animation:zoom-out var(--duration)s ease-in-out var(--delay)s both}
.anim-slide-left{animation:slide-left var(--duration)s cubic-bezier(.2,.8,.2,1) var(--delay)s both}
.anim-slide-right{animation:slide-right var(--duration)s cubic-bezier(.2,.8,.2,1) var(--delay)s both}
.anim-slide-up{animation:slide-up var(--duration)s cubic-bezier(.2,.8,.2,1) var(--delay)s both}
.anim-bounce{animation:bounce-in var(--duration)s ease var(--delay)s both}
.anim-rotate{animation:rotate-in var(--duration)s ease var(--delay)s both}
.anim-glitch{animation:glitch-in var(--duration)s steps(1,end) var(--delay)s both}
.anim-ken-burns{animation:ken-burns var(--duration)s ease-in-out var(--delay)s both}
.anim-parallax{animation:parallax var(--duration)s ease-in-out var(--delay)s both}
.transition-cut:before{display:none}
.transition-wipe-left:before{animation:wipe-overlay-left .7s ease var(--delay)s both}
.transition-wipe-right:before{animation:wipe-overlay-right .7s ease var(--delay)s both}
.transition-zoom:before{animation:zoom-overlay .7s ease var(--delay)s both}
@keyframes zoom-in{0%{opacity:0;transform:scale(.72)}10%,88%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(1.12)}}
@keyframes zoom-out{0%{opacity:0;transform:scale(1.3)}10%,88%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(.92)}}
@keyframes slide-left{0%{opacity:0;transform:translateX(12%)}10%,88%{opacity:1;transform:translateX(0)}100%{opacity:0;transform:translateX(-8%)}}
@keyframes slide-right{0%{opacity:0;transform:translateX(-12%)}10%,88%{opacity:1;transform:translateX(0)}100%{opacity:0;transform:translateX(8%)}}
@keyframes slide-up{0%{opacity:0;transform:translateY(18%)}10%,88%{opacity:1;transform:translateY(0)}100%{opacity:0;transform:translateY(-8%)}}
@keyframes bounce-in{0%{opacity:0;transform:translateY(70px) scale(.85)}12%{opacity:1;transform:translateY(-14px) scale(1.03)}20%,88%{opacity:1;transform:translateY(0) scale(1)}100%{opacity:0;transform:translateY(-24px)}}
@keyframes rotate-in{0%{opacity:0;transform:rotate(-5deg) scale(.8)}12%,88%{opacity:1;transform:rotate(0) scale(1)}100%{opacity:0;transform:rotate(2deg) scale(1.05)}}
@keyframes glitch-in{0%,8%{opacity:0;transform:translate(8px,-3px) skewX(8deg);filter:hue-rotate(90deg)}9%,12%{opacity:1;transform:translate(-5px,2px);filter:hue-rotate(-60deg)}13%,88%{opacity:1;transform:none;filter:none}100%{opacity:0;transform:translateY(-12px)}}
@keyframes ken-burns{0%{opacity:0;transform:scale(1)}10%,88%{opacity:1;transform:scale(1.12) translate(-1%, -1%)}100%{opacity:0;transform:scale(1.18) translate(-2%,-2%)}}
@keyframes parallax{0%{opacity:0;transform:translate3d(0,24px,0) scale(.96)}10%,88%{opacity:1;transform:translate3d(0,0,0) scale(1.04)}100%{opacity:0;transform:translate3d(0,-18px,0) scale(1.1)}}
@keyframes overlay-fade{0%{opacity:1}100%{opacity:0}}
@keyframes wipe-overlay-left{0%{clip-path:inset(0 0 0 0)}100%{clip-path:inset(0 0 0 100%)}}
@keyframes wipe-overlay-right{0%{clip-path:inset(0 0 0 0)}100%{clip-path:inset(0 100% 0 0)}}
@keyframes zoom-overlay{0%{opacity:1;transform:scale(1.08)}100%{opacity:0;transform:scale(1)}}
@keyframes light-sweep{0%,25%{transform:translateX(-130%)}65%,100%{transform:translateX(130%)}}.eyebrow{color:#82d8ff;letter-spacing:.24em;font-size:clamp(14px,2vw,25px);font-weight:800}.scene h1{font-size:clamp(44px,8vw,130px);line-height:.98;margin:28px 0;text-wrap:balance;text-shadow:0 8px 40px #0008}.setting{font-size:clamp(22px,3vw,44px);color:#c8eaff}.action{font-size:clamp(20px,2.6vw,38px);line-height:1.35;max-width:90%;color:#e6edf7}.visual-direction{display:flex;flex-direction:column;gap:8px;margin-top:18px;padding:14px 18px;max-width:92%;border:1px solid #82d8ff55;border-radius:14px;background:#07111dcc;font-size:clamp(13px,1.6vw,21px);line-height:1.3;color:#d9edff}.visual-direction b{font-size:.72em;letter-spacing:.16em;color:#82d8ff}.visual-direction small{font-size:.75em;color:#9bb8d3}blockquote{margin:40px 0 0;padding:20px 28px;border-left:5px solid #71d4ff;background:#ffffff12;font-size:clamp(22px,3vw,42px);line-height:1.3}blockquote small{display:block;margin-top:14px;color:#8edfff;font-size:.55em}.scene-number{position:absolute;bottom:5%;font-size:14px;letter-spacing:.3em;color:#a6b8cf}@keyframes show{0%{opacity:0;transform:translateY(35px) scale(.985)}8%,88%{opacity:1;transform:translateY(0) scale(1)}100%{opacity:0;transform:translateY(-20px) scale(1.015)}}
</style></head><body><main class="stage" data-composition-id="storyboard-render" data-width="${format[0]}" data-height="${format[1]}" data-fps="30" data-duration="${total}">${cards}</main></body></html>`;
}

app.get("/api/diagnostics", async (_req, res) => {
  try {
    const diagnostics = await collectDiagnostics();
    res.json({
      ok: diagnostics.node.ok && diagnostics.ffmpeg.ok && diagnostics.ffprobe.ok,
      diagnostics,
      gemini: getGeminiStatus(),
      note: "El diagnóstico comprueba herramientas locales; no genera un video ni instala modelos automáticamente."
    });
  } catch (error) {
    res.status(500).json({ error: clean(error.message || "No se pudo completar el diagnóstico.", 500) });
  }
});

app.post("/api/agents/create-video", async (req, res) => {
  try { res.json(await createVideoStoryboard(req.body?.prompt)); }
  catch (error) {
    const status = Number.isInteger(error.status) && error.status >= 400 && error.status < 600 ? error.status : 400;
    res.status(status).json({ error: clean(error.message || "No se pudo crear el storyboard.", 800) });
  }
});

app.post("/api/agents/workflow", async (req, res) => {
  try { res.json(await runStudioWorkflow(req.body?.prompt)); }
  catch (error) { res.status(400).json({ error: String(error.message || "Error de agentes").slice(0, 700) }); }
});

app.get("/api/health", (_req, res) => res.json({
  ok: true,
  engine: "HyperFrames",
  mode: "local",
  queue: { running: renderQueue.pending, waiting: renderQueue.size, concurrency: 1 },
  note: "Renderizado procedural desde storyboard; no es generación de video IA."
}));

app.get("/api/models/status", async (_req, res) => {
  res.json(await getRouterStatus());
});
app.post("/api/models/chat", async (req, res) => {
  try {
    const result = await routeTextTask(req.body);
    res.json({ ok: true, ...result });
  } catch (error) {
    const status = Number.isInteger(error.status) && error.status >= 400 && error.status < 600 ? error.status : 400;
    res.status(status).json({ error: clean(error.message || "No se pudo completar la tarea de texto.", 800) });
  }
});

app.get("/api/models/gemini/status", (_req, res) => {
  res.json(getGeminiStatus());
});
app.post("/api/models/gemini", async (req, res) => {
  try {
    res.json({ ok: true, ...await routeGeminiTask(req.body) });
  } catch (error) {
    const status = Number.isInteger(error.status) && error.status >= 400 && error.status < 600 ? error.status : 400;
    res.status(status).json({ error: clean(error.message || "No se pudo completar la tarea con Gemini.", 800) });
  }
});
app.post("/api/models/gemini/collaborate", async (req, res) => {
  try {
    res.json({ ok: true, ...await collaborateGeminiTask(req.body) });
  } catch (error) {
    const status = Number.isInteger(error.status) && error.status >= 400 && error.status < 600 ? error.status : 400;
    res.status(status).json({ error: clean(error.message || "No se pudo completar la colaboración con Gemini.", 800) });
  }
});

app.get("/api/providers/piper/status", async (_req, res) => {
  const configured = {};
  for (const language of ["es", "en"]) {
    const modelPath = resolvePiperModel(language);
    try { if (modelPath) await access(modelPath); configured[language] = Boolean(modelPath); }
    catch { configured[language] = false; }
  }
  res.json({ available: configured.es || configured.en, provider: "Piper", languages: configured, note: "Configura un modelo .onnx independiente para cada idioma que quieras utilizar." });
});
app.post("/api/providers/piper/synthesize", async (req, res) => {
  const checked = validatePiperRequest(req.body);
  if (!checked.ok) return res.status(400).json({ error: checked.error });
  const modelPath = resolvePiperModel(checked.language);
  if (!modelPath) return res.status(503).json({ error: checked.language === "en" ? "No hay una voz inglesa configurada. Define PIPER_MODEL_EN_PATH." : "No hay una voz española configurada. Define PIPER_MODEL_ES_PATH." });
  const tempDir = await mkdtemp(path.join(tmpdir(), "ai-shorts-piper-"));
  const output = path.join(tempDir, "voice.wav");
  const binary = process.env.PIPER_BIN || "piper";
  try {
    await access(modelPath);
    await runPiperProcess(binary, buildPiperArgs(modelPath, output), checked.text);
    const info = await stat(output);
    if (!info.size || info.size > 30 * 1024 * 1024) throw new Error("El audio generado está vacío o supera el límite de 30 MB.");
    const wav = await readFile(output);
    if (!isValidWav(wav)) throw new Error("Piper no produjo un archivo WAV válido.");
    res.setHeader("Content-Type", "audio/wav");
    res.setHeader("Content-Disposition", 'attachment; filename="ai-shorts-voice-' + checked.language + '.wav"');
    res.send(wav);
  } catch (error) { res.status(503).json({ error: clean(error.message || "No se pudo generar la voz.", 900) }); }
  finally { await rm(tempDir, { recursive: true, force: true }).catch(() => {}); }
});

app.get("/api/providers/comfyui/status", async (_req, res) => {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 1200);
  try {
    const response = await fetch("http://127.0.0.1:8188/system_stats", { signal: controller.signal });
    if (!response.ok) throw new Error("ComfyUI respondió con HTTP " + response.status);
    const data = await response.json();
    res.json({ available: true, provider: "ComfyUI", endpoint: "http://127.0.0.1:8188", devices: Array.isArray(data.devices) ? data.devices.length : null });
  } catch {
    res.json({ available: false, provider: "ComfyUI", endpoint: "http://127.0.0.1:8188", note: "ComfyUI no está iniciado. Es opcional y no se instala con npm install." });
  } finally {
    clearTimeout(timeout);
  }
});

app.post("/api/providers/comfyui/queue", async (req, res) => {
  const prepared = prepareComfyWorkflow(req.body?.workflow, req.body?.prompt, { seconds: req.body?.seconds, format: req.body?.format });
  if (!prepared.ok) return res.status(400).json({ error: prepared.error });
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);
  try {
    const response = await fetch("http://127.0.0.1:8188/prompt", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: prepared.workflow, client_id: crypto.randomUUID() }),
      signal: controller.signal
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.error || !data.prompt_id) {
      const detail = data.node_errors || data.error?.message || data.error;
      return res.status(response.status === 404 ? 503 : 422).json({
        error: clean(typeof detail === "string" ? detail : detail ? JSON.stringify(detail) : "ComfyUI no aceptó el workflow. Revisa que el workflow esté en formato API y que sus nodos/modelos estén instalados.", 1200)
      });
    }
    res.status(202).json({
      ok: true,
      provider: "ComfyUI",
      promptId: data.prompt_id,
      replacements: prepared.replacements,
      parameterReplacements: prepared.parameterReplacements,
      parameters: prepared.parameters,
      message: "Trabajo enviado a ComfyUI. Consulta el estado para obtener el archivo cuando termine."
    });
  } catch (error) {
    res.status(503).json({ error: error.name === "AbortError" ? "ComfyUI tardó demasiado en aceptar el trabajo." : "No se pudo conectar con ComfyUI. Inícialo en este equipo y vuelve a intentarlo." });
  } finally {
    clearTimeout(timeout);
  }
});
app.get("/api/providers/comfyui/jobs/:promptId", async (req, res) => {
  const promptId = req.params.promptId;
  if (!/^[a-f0-9-]{16,64}$/i.test(promptId)) return res.status(400).json({ error: "Identificador de trabajo inválido." });
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  try {
    const response = await fetch("http://127.0.0.1:8188/history/" + encodeURIComponent(promptId), { signal: controller.signal });
    if (!response.ok) return res.status(502).json({ error: "ComfyUI no pudo consultar el trabajo." });
    const history = await response.json();
    const entry = history?.[promptId];
    if (!entry) return res.json({ promptId, status: "running", outputs: [] });
    const jobState = getComfyJobState(entry);
    res.json({
      promptId,
      ...jobState,
      outputs: jobState.status === "completed" ? flattenComfyOutputs(entry) : []
    });
  } catch {
    res.status(503).json({ error: "No se pudo consultar ComfyUI. Comprueba que siga encendido." });
  } finally {
    clearTimeout(timeout);
  }
});


app.post("/api/providers/comfyui/assemble", async (req, res) => {
  const checked = validateComfyVideoOutputs(req.body?.outputs);
  if (!checked.ok) return res.status(400).json({ error: checked.error });
  let outputDimensions;
  try { outputDimensions = getOutputDimensions(req.body?.format); }
  catch (error) { return res.status(400).json({ error: clean(error.message, 300) }); }
  const narrationText = typeof req.body?.voiceoverText === "string" ? req.body.voiceoverText.trim() : "";
  let narrationRequest = null;
  if (narrationText) {
    narrationRequest = validatePiperRequest({ text: narrationText, language: req.body?.voiceoverLanguage || "es" });
    if (!narrationRequest.ok) return res.status(400).json({ error: narrationRequest.error });
    if (!resolvePiperModel(narrationRequest.language)) {
      return res.status(503).json({ error: narrationRequest.language === "en" ? "No hay una voz inglesa configurada. Define PIPER_MODEL_EN_PATH para activar la narración." : "No hay una voz española configurada. Define PIPER_MODEL_ES_PATH para activar la narración." });
    }
  }
  const tempDir = await mkdtemp(path.join(tmpdir(), "ai-shorts-assemble-"));
  const localFiles = [];
  try {
    let totalBytes = 0;
    const maxClipBytes = 150 * 1024 * 1024;
    const maxProjectBytes = 350 * 1024 * 1024;
    for (let index = 0; index < checked.outputs.length; index += 1) {
      const item = checked.outputs[index];
      const params = new URLSearchParams({ filename: item.filename, subfolder: item.subfolder, type: item.type });
      const response = await fetch("http://127.0.0.1:8188/view?" + params.toString(), { signal: AbortSignal.timeout(120000) });
      if (!response.ok) throw new Error("ComfyUI no pudo entregar el clip " + (index + 1) + ".");
      if (!response.body) throw new Error("ComfyUI devolvió un clip sin contenido.");
      const declaredLength = Number(response.headers.get("content-length") || 0);
      if (declaredLength > maxClipBytes || (declaredLength && totalBytes + declaredLength > maxProjectBytes)) {
        throw new Error("Los clips superan el límite de tamaño permitido (150 MB por clip y 350 MB por proyecto).");
      }
      const localPath = path.join(tempDir, "clip-" + String(index + 1).padStart(2, "0") + ".mp4");
      let clipBytes = 0;
      const limiter = new Transform({
        transform(chunk, _encoding, callback) {
          clipBytes += chunk.length;
          if (clipBytes > maxClipBytes || totalBytes + clipBytes > maxProjectBytes) {
            callback(new Error("Los clips superan el límite de tamaño permitido (150 MB por clip y 350 MB por proyecto)."));
            return;
          }
          callback(null, chunk);
        }
      });
      await pipeline(Readable.fromWeb(response.body), limiter, createWriteStream(localPath, { flags: "wx" }));
      if (!clipBytes) throw new Error("ComfyUI devolvió un clip vacío.");
      totalBytes += clipBytes;
      localFiles.push(localPath);
    }
    const { width, height } = outputDimensions;
    const probe = file => new Promise((resolve, reject) => {
      const child = spawn("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-show_entries", "stream=codec_type,codec_name,width,height,avg_frame_rate,sample_rate,channels", "-of", "json", file], { windowsHide: true });
      let stdout = "";
      let stdoutBytes = 0;
      let outputTooLarge = false;
      let timedOut = false;
      let settled = false;
      let stderr = "";
      const timer = setTimeout(() => {
        timedOut = true;
        child.kill();
      }, 20000);
      const finish = (callback, value) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        callback(value);
      };
      child.stdout.on("data", chunk => {
        stdoutBytes += chunk.length;
        if (stdoutBytes > 1024 * 1024) {
          outputTooLarge = true;
          child.kill();
          return;
        }
        stdout += chunk.toString();
      });
      child.stderr.on("data", chunk => { stderr = (stderr + chunk.toString()).slice(-2000); });
      child.on("error", error => finish(reject, new Error(error.code === "ENOENT" ? "No se encontró ffprobe. Instala FFmpeg completo (incluye ffprobe) y agrégalo a PATH." : error.message)));
      child.on("close", code => {
        if (timedOut) return finish(reject, new Error("FFprobe tardó demasiado en analizar el clip; se canceló después de 20 segundos."));
        if (outputTooLarge) return finish(reject, new Error("FFprobe devolvió demasiados metadatos; se canceló el análisis del clip."));
        if (code !== 0) return finish(reject, new Error(stderr || "No se pudo analizar un clip."));
        try {
          const metadata = JSON.parse(stdout);
          const checked = validateSourceClipMetadata(metadata);
          if (!checked.ok) throw new Error(checked.error);
          finish(resolve, { duration: checked.duration, hasAudio: checked.hasAudio });
        } catch (error) { finish(reject, error); }
      });
    });
    const metadata = [];
    for (const file of localFiles) metadata.push(await probe(file));
    const durationCheck = validateClipDurations(metadata.map(item => item.duration));
    if (!durationCheck.ok) throw new Error(durationCheck.error);
    let filters = buildConcatFilter(metadata.map(item => item.hasAudio), durationCheck.durations, width, height);
    const totalDuration = durationCheck.total;
    const alignedSubtitles = alignSubtitlesToClipDurations(req.body?.subtitles || [], metadata.map(item => item.duration));
    const subtitleContent = buildSrtContent(alignedSubtitles, totalDuration);
    let subtitlePath = null;
    if (subtitleContent) { subtitlePath = path.join(tempDir, "subtitles.srt"); await writeFile(subtitlePath, subtitleContent, "utf8"); filters += ";[outv]" + buildSubtitleBurnFilter(subtitlePath) + "[captioned]"; }
    let narrationPath = null;
    if (narrationRequest) {
      const modelPath = resolvePiperModel(narrationRequest.language);
      narrationPath = path.join(tempDir, "narration.wav");
      await access(modelPath);
      await runPiperProcess(process.env.PIPER_BIN || "piper", buildPiperArgs(modelPath, narrationPath), narrationRequest.text);
      const voiceInfo = await stat(narrationPath);
      if (!voiceInfo.size || voiceInfo.size > 30 * 1024 * 1024 || !isValidWav(await readFile(narrationPath))) {
        throw new Error("Piper no produjo una narración WAV válida o el archivo supera 30 MB.");
      }
      filters += ";" + buildVoiceoverMixFilter(localFiles.length, totalDuration);
    }
    const output = path.join(tempDir, "ai-shorts-final.mp4");
    await new Promise((resolve, reject) => {
      const inputArgs = localFiles.flatMap(file => ["-i", file]);
      if (narrationPath) inputArgs.push("-i", narrationPath);
      const args = ["-y", ...inputArgs, "-filter_complex", filters,
        "-map", subtitlePath ? "[captioned]" : "[outv]", "-map", narrationPath ? "[mixed]" : "[outa]", "-c:v", "libx264", "-preset", "medium", "-crf", "17",
        "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", "-fs", String(1024 * 1024 * 1024), output];
      const child = spawn("ffmpeg", args, { windowsHide: true });
      let stderr = "";
      let timedOut = false;
      let settled = false;
      const timer = setTimeout(() => {
        timedOut = true;
        child.kill();
      }, 20 * 60 * 1000);
      const finish = (callback, value) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        callback(value);
      };
      child.stderr.on("data", chunk => { stderr = (stderr + chunk.toString()).slice(-6000); });
      child.on("error", error => finish(reject, new Error(error.code === "ENOENT" ? "No se encontró FFmpeg. Instálalo y asegúrate de que el comando ffmpeg esté en PATH." : error.message)));
      child.on("close", code => {
        if (timedOut) return finish(reject, new Error("El montaje tardó más de 20 minutos y se canceló para liberar recursos."));
        finish(code === 0 ? resolve : reject, code === 0 ? undefined : new Error(stderr || "FFmpeg no pudo unir los clips."));
      });
    });
    const info = await stat(output);
    if (!info.size) throw new Error("FFmpeg no produjo un MP4 válido.");
    if (info.size > 1024 * 1024 * 1024) throw new Error("El MP4 final supera el límite de 1 GB.");
    const finalProbe = await new Promise((resolve, reject) => {
      const child = spawn("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-show_entries", "stream=codec_type,codec_name,width,height,avg_frame_rate,sample_rate,channels", "-of", "json", output], { windowsHide: true });
      let stdout = "";
      let stdoutBytes = 0;
      let timedOut = false;
      let outputTooLarge = false;
      let settled = false;
      let stderr = "";
      const timer = setTimeout(() => {
        timedOut = true;
        child.kill();
      }, 20000);
      const finish = (callback, value) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        callback(value);
      };
      child.stdout.on("data", chunk => {
        stdoutBytes += chunk.length;
        if (stdoutBytes > 1024 * 1024) {
          outputTooLarge = true;
          child.kill();
          return;
        }
        stdout += chunk.toString();
      });
      child.stderr.on("data", chunk => { stderr = (stderr + chunk.toString()).slice(-2000); });
      child.on("error", error => finish(reject, new Error(error.code === "ENOENT" ? "No se encontró ffprobe para verificar el MP4 final." : error.message)));
      child.on("close", code => {
        if (timedOut) return finish(reject, new Error("FFprobe tardó demasiado en verificar el MP4 final; se canceló después de 20 segundos."));
        if (outputTooLarge) return finish(reject, new Error("FFprobe devolvió demasiados metadatos al verificar el MP4 final."));
        if (code !== 0) return finish(reject, new Error(stderr || "No se pudo verificar el MP4 final."));
        try { finish(resolve, JSON.parse(stdout)); } catch { finish(reject, new Error("ffprobe devolvió metadatos no válidos.")); }
      });
    });
    const quality = validateFinalVideo(finalProbe, width, height);
    if (!quality.ok) throw new Error(quality.error);
    res.setHeader("X-AI-Shorts-Quality-Check", "passed");
    res.setHeader("X-AI-Shorts-Duration", quality.duration.toFixed(2));
    res.setHeader("X-AI-Shorts-Voiceover", narrationRequest ? narrationRequest.language : "none");
    res.setHeader("X-AI-Shorts-Subtitles", subtitleContent ? "burned-in" : "none");
    res.download(output, "ai-shorts-studio-final.mp4", () => rm(tempDir, { recursive: true, force: true }).catch(() => {}));
  } catch (error) {
    await rm(tempDir, { recursive: true, force: true }).catch(() => {});
    res.status(500).json({ error: clean(error.message || "No se pudieron unir los clips.", 1000) });
  }
});

app.post("/api/render", async (req, res) => {
  const checked = validateStoryboard(req.body);
  if (!checked.ok) return res.status(400).json({ error: checked.error });
  const data = checked.data;
  if (renderQueue.size >= 2) return res.status(429).json({ error: "La cola está llena. Espera a que termine un render." });
  await renderQueue.add(async () => {
  const id = crypto.randomUUID();
  let workDir = null;
  const outputDir = path.join(root, "renders");
  const output = path.join(outputDir, `storyboard-${id}.mp4`);
  try {
    workDir = await mkdtemp(path.join(tmpdir(), "ai-shorts-hf-"));
    await mkdir(outputDir, { recursive: true });
    await writeFile(path.join(workDir, "index.html"), composition(data), "utf8");
    const command = process.platform === "win32" ? "npx.cmd" : "npx";
    const args = ["--no-install", "hyperframes", "render", workDir, "--output", output, "--quality", "high", "--workers", "1"];
    await new Promise((resolve, reject) => {
      const child = spawn(command, args, { cwd: root, windowsHide: true, shell: process.platform === "win32" });
      let stderr = "";
      let settled = false;
      const finish = (callback, value) => {
        if (settled) return;
        settled = true;
        clearTimeout(timeout);
        clearInterval(sizeMonitor);
        callback(value);
      };
      const timeout = setTimeout(() => {
        child.kill();
        finish(reject, new Error("El render superó el límite de 20 minutos y se detuvo para evitar dejar el proceso bloqueado."));
      }, 20 * 60 * 1000);
      const maxOutputBytes = 1024 * 1024 * 1024;
      const sizeMonitor = setInterval(async () => {
        try {
          const current = await stat(output);
          if (current.size > maxOutputBytes) {
            child.kill();
            finish(reject, new Error("El MP4 superó el límite de 1 GB durante el render y el proceso se detuvo."));
          }
        } catch {
          // El archivo todavía puede no existir mientras HyperFrames prepara el render.
        }
      }, 2000);
      child.stderr.on("data", chunk => {
        stderr = (stderr + chunk.toString()).slice(-12000);
      });
      child.on("error", error => finish(reject, error));
      child.on("close", code => code === 0
        ? finish(resolve)
        : finish(reject, new Error(stderr || `HyperFrames terminó con código ${code}`)));
    });
    const fileInfo = await stat(output);
    if (!fileInfo.size) throw new Error("HyperFrames no generó un MP4 válido.");
    if (fileInfo.size > 1024 * 1024 * 1024) throw new Error("El MP4 supera el límite de 1 GB permitido para este render.");
    res.download(output, `${clean(data.project || "ai-shorts", 60).replace(/[^a-z0-9-_]/gi, "-")}.mp4`, async () => {
      await rm(output, { force: true }).catch(() => {});
      if (workDir) await rm(workDir, { recursive: true, force: true }).catch(() => {});
    });
  } catch (error) {
    await rm(output, { force: true }).catch(() => {});
    if (workDir) await rm(workDir, { recursive: true, force: true }).catch(() => {});
    res.status(500).json({ error: `No se pudo renderizar. Comprueba Node, FFmpeg, HyperFrames y ejecuta npm run video:doctor. ${clean(error.message, 900)}` });
  }
  });
});
app.listen(port, "127.0.0.1", () => console.log(`AI Shorts Studio local renderer: http://127.0.0.1:${port}`));
