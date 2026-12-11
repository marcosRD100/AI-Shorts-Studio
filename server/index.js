import express from "express";
import { spawn } from "node:child_process";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import crypto from "node:crypto";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const app = express();
const port = Number(process.env.PORT || 4174);
const allowedOrigin = process.env.STUDIO_ORIGIN || "http://localhost:5173";
app.use(express.json({ limit: "2mb" }));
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
    const dialogue = escapeHtml(clean(scene.dialogue, 400));
    const speaker = escapeHtml(clean(scene.speaker, 80));
    const seconds = Math.max(1, Math.min(60, Number(scene.seconds) || 5));
    return { title, setting, action, dialogue, speaker, seconds };
  });
  const total = scenes.reduce((sum, scene) => sum + scene.seconds, 0);
  const cards = scenes.map((scene, index) => {
    const start = scenes.slice(0, index).reduce((sum, item) => sum + item.seconds, 0);
    const delay = scenes.slice(0, index).reduce((sum, item) => sum + item.seconds, 0);
    return `<section class="scene" style="--start:${start}s;--duration:${scene.seconds}s;--delay:${delay}s"><div class="eyebrow">ESCENA ${index + 1} / ${scenes.length}</div><h1>${scene.title}</h1><p class="setting">${scene.setting}</p><p class="action">${scene.action}</p><blockquote>${scene.dialogue ? `“${scene.dialogue}”` : ""}<small>${scene.speaker}</small></blockquote><span class="scene-number">AI SHORTS STUDIO</span></section>`;
  }).join("\n");
  const format = String(data.format || "").includes("16:9") ? [1920,1080] : String(data.format || "").includes("1:1") ? [1080,1080] : [1080,1920];
  const title = escapeHtml(clean(data.project || "AI Shorts Studio", 100));
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><style>
*{box-sizing:border-box}html,body{margin:0;width:100%;height:100%;overflow:hidden;background:#080b15;color:#fff;font-family:Inter,Arial,sans-serif}.stage{position:relative;width:100vw;height:100vh;background:radial-gradient(ellipse at 75% 20%,#294b73 0%,transparent 45%),linear-gradient(145deg,#090d19,#17253c 55%,#090b12)}.stage:before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(120deg,transparent 0 70px,rgba(255,255,255,.025) 71px 73px)}.scene{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;padding:9%;opacity:0;animation:show var(--duration)s ease-in-out var(--delay)s both}.eyebrow{color:#82d8ff;letter-spacing:.24em;font-size:clamp(14px,2vw,25px);font-weight:800}.scene h1{font-size:clamp(44px,8vw,130px);line-height:.98;margin:28px 0;text-wrap:balance;text-shadow:0 8px 40px #0008}.setting{font-size:clamp(22px,3vw,44px);color:#c8eaff}.action{font-size:clamp(20px,2.6vw,38px);line-height:1.35;max-width:90%;color:#e6edf7}blockquote{margin:40px 0 0;padding:20px 28px;border-left:5px solid #71d4ff;background:#ffffff12;font-size:clamp(22px,3vw,42px);line-height:1.3}blockquote small{display:block;margin-top:14px;color:#8edfff;font-size:.55em}.scene-number{position:absolute;bottom:5%;font-size:14px;letter-spacing:.3em;color:#a6b8cf}@keyframes show{0%{opacity:0;transform:translateY(35px) scale(.985)}8%,88%{opacity:1;transform:translateY(0) scale(1)}100%{opacity:0;transform:translateY(-20px) scale(1.015)}}
</style></head><body><main class="stage" data-composition-id="storyboard-render" data-width="${format[0]}" data-height="${format[1]}" data-fps="30" data-duration="${total}">${cards}</main></body></html>`;
}

app.get("/api/health", (_req, res) => res.json({ ok: true, engine: "HyperFrames", mode: "local", note: "Renderizado procedural desde storyboard; no es generación de video IA." }));
app.post("/api/render", async (req, res) => {
  const data = req.body || {};
  if (!Array.isArray(data.scenes) || data.scenes.length < 1 || data.scenes.length > 30) return res.status(400).json({ error: "El storyboard debe tener entre 1 y 30 escenas." });
  const total = data.scenes.reduce((sum, scene) => sum + Math.max(1, Math.min(60, Number(scene.seconds) || 5)), 0);
  if (total > 180) return res.status(400).json({ error: "El render local está limitado a 180 segundos por proyecto." });
  const id = crypto.randomUUID();
  const workDir = await mkdtemp(path.join(tmpdir(), "ai-shorts-hf-"));
  const outputDir = path.join(root, "renders");
  const output = path.join(outputDir, `storyboard-${id}.mp4`);
  try {
    await mkdir(outputDir, { recursive: true });
    await writeFile(path.join(workDir, "index.html"), composition(data), "utf8");
    const command = process.platform === "win32" ? "npx.cmd" : "npx";
    const args = ["--no-install", "hyperframes", "render", workDir, "--output", output, "--quality", "high", "--workers", "1"];
    await new Promise((resolve, reject) => {
      const child = spawn(command, args, { cwd: root, windowsHide: true, shell: process.platform === "win32" });
      let stderr = "";
      child.stderr.on("data", chunk => { stderr += chunk.toString().slice(-12000); });
      child.on("error", reject);
      child.on("close", code => code === 0 ? resolve() : reject(new Error(stderr || `HyperFrames terminó con código ${code}`)));
    });
    const stat = await import("node:fs/promises").then(fs => fs.stat(output));
    if (!stat.size) throw new Error("HyperFrames no generó un MP4 válido.");
    res.download(output, `${clean(data.project || "ai-shorts", 60).replace(/[^a-z0-9-_]/gi, "-")}.mp4`, async () => {
      await rm(output, { force: true }).catch(() => {});
      await rm(workDir, { recursive: true, force: true }).catch(() => {});
    });
  } catch (error) {
    await rm(output, { force: true }).catch(() => {});
    await rm(workDir, { recursive: true, force: true }).catch(() => {});
    res.status(500).json({ error: `No se pudo renderizar. Comprueba Node, FFmpeg, HyperFrames y ejecuta npm run video:doctor. ${clean(error.message, 900)}` });
  }
});
app.listen(port, "127.0.0.1", () => console.log(`AI Shorts Studio local renderer: http://127.0.0.1:${port}`));
