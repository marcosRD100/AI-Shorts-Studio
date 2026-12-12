import { spawnSync } from "node:child_process";
import { access } from "node:fs/promises";
import { totalmem } from "node:os";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

export function parseNodeVersion(version) {
  const match = String(version).match(/^v?(\d+)\.(\d+)\.(\d+)/);
  return match ? match.slice(1).map(Number) : null;
}

export function meetsNodeRequirement(version) {
  const parts = parseNodeVersion(version);
  if (!parts) return false;
  const [major, minor] = parts;
  return major > 22 || (major === 22 && minor >= 19);
}

export function checkBinary(command, args = ["-version"], runner = spawnSync) {
  const result = runner(command, args, { windowsHide: true, encoding: "utf8", stdio: "ignore" });
  return !result.error && result.status === 0;
}

async function fileExists(filePath) {
  if (!filePath) return false;
  try { await access(filePath); return true; } catch { return false; }
}

export async function collectDiagnostics(options = {}) {
  const env = options.env || process.env;
  const version = options.nodeVersion || process.version;
  const memory = options.memoryBytes ?? totalmem();
  const binaryCheck = options.binaryCheck || checkBinary;
  const fetcher = options.fetcher || fetch;
  const piperBin = env.PIPER_BIN || "piper";
  const [ffmpeg, ffprobe, piper, comfy, spanishVoice, englishVoice] = await Promise.all([
    Promise.resolve(binaryCheck("ffmpeg")),
    Promise.resolve(binaryCheck("ffprobe")),
    Promise.resolve(binaryCheck(piperBin, ["--help"])),
    fetcher("http://127.0.0.1:8188/system_stats", { signal: AbortSignal.timeout(1200) }).then(r => r.ok).catch(() => false),
    fileExists(env.PIPER_MODEL_ES_PATH || env.PIPER_MODEL_PATH),
    fileExists(env.PIPER_MODEL_EN_PATH)
  ]);
  return {
    node: { ok: meetsNodeRequirement(version), version, required: "22.19+" },
    ffmpeg: { ok: ffmpeg, required: true },
    ffprobe: { ok: ffprobe, required: true },
    piper: { ok: piper, required: false },
    voices: { es: spanishVoice, en: englishVoice },
    comfyui: { ok: comfy, required: false },
    memory: { bytes: memory, gb: Math.round(memory / 1024 ** 3 * 10) / 10, lowMemory: memory <= 8 * 1024 ** 3 }
  };
}

function print(label, ok, detail = "") {
  const mark = ok ? "OK" : "FALTA";
  console.log(\`[\${mark}] \${label}\${detail ? " — " + detail : ""}\`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const result = await collectDiagnostics();
  print("Node.js", result.node.ok, \`\${result.node.version} (necesita \${result.node.required})\`);
  print("FFmpeg", result.ffmpeg.ok, "necesario para unir y exportar clips");
  print("FFprobe", result.ffprobe.ok, "necesario para verificar el MP4");
  print("Piper", result.piper.ok, "opcional para voces locales");
  print("Voz española", result.voices.es, "modelo ONNX configurado");
  print("Voz inglesa", result.voices.en, "modelo ONNX configurado");
  print("ComfyUI", result.comfyui.ok, "opcional para generación local");
  print("Memoria RAM", !result.memory.lowMemory, \`\${result.memory.gb} GB; con 8 GB o menos usa modelos ligeros y una escena a la vez\`);
  if (!result.node.ok || !result.ffmpeg.ok || !result.ffprobe.ok) process.exitCode = 1;
}
