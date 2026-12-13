import { spawn } from "node:child_process";

export function validatePiperRequest(body) {
  const text = typeof body?.text === "string" ? body.text.trim() : "";
  if (!text) return { ok: false, error: "Escribe el texto que quieres convertir en voz." };
  if (text.length > 1500) return { ok: false, error: "El texto supera el límite de 1500 caracteres por generación." };
  const language = body?.language === "en" ? "en" : body?.language === "es" || body?.language == null ? "es" : null;
  if (!language) return { ok: false, error: "Idioma no válido. Selecciona español o inglés." };
  return { ok: true, text, language };
}
export function resolvePiperModel(language, env = process.env) {
  if (language === "en") return env.PIPER_MODEL_EN_PATH || "";
  if (language === "es") return env.PIPER_MODEL_ES_PATH || env.PIPER_MODEL_PATH || "";
  return "";
}
export function buildPiperArgs(modelPath, outputPath) { return ["--model", modelPath, "--output_file", outputPath]; }
export function isValidWav(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 44 ||
      buffer.subarray(0, 4).toString("ascii") !== "RIFF" ||
      buffer.subarray(8, 12).toString("ascii") !== "WAVE") return false;

  const declaredSize = buffer.readUInt32LE(4) + 8;
  if (declaredSize > buffer.length || declaredSize < 44) return false;

  let offset = 12;
  let hasFormat = false;
  let hasData = false;
  while (offset + 8 <= declaredSize) {
    const chunkId = buffer.toString("ascii", offset, offset + 4);
    const chunkSize = buffer.readUInt32LE(offset + 4);
    const chunkStart = offset + 8;
    const chunkEnd = chunkStart + chunkSize;
    if (chunkEnd > declaredSize || chunkEnd > buffer.length) return false;

    if (chunkId === "fmt ") {
      if (chunkSize < 16) return false;
      const audioFormat = buffer.readUInt16LE(chunkStart);
      const channels = buffer.readUInt16LE(chunkStart + 2);
      const sampleRate = buffer.readUInt32LE(chunkStart + 4);
      const byteRate = buffer.readUInt32LE(chunkStart + 8);
      const blockAlign = buffer.readUInt16LE(chunkStart + 12);
      const bitsPerSample = buffer.readUInt16LE(chunkStart + 14);
      if (![1, 3].includes(audioFormat) || channels < 1 || channels > 8 ||
          sampleRate < 8000 || sampleRate > 192000 || bitsPerSample < 8 ||
          bitsPerSample > 64 || blockAlign !== channels * bitsPerSample / 8 ||
          byteRate !== sampleRate * blockAlign) return false;
      hasFormat = true;
    } else if (chunkId === "data") {
      if (chunkSize === 0) return false;
      hasData = true;
    }
    offset = chunkEnd + (chunkSize % 2);
  }
  return hasFormat && hasData && offset <= declaredSize;
}

export function runPiperProcess(binary, args, text, timeoutMs = 90000) {
  if (typeof binary !== "string" || !binary.trim() || !Array.isArray(args) ||
      args.some(argument => typeof argument !== "string") || typeof text !== "string" ||
      !Number.isInteger(timeoutMs) || timeoutMs < 100 || timeoutMs > 300000) {
    return Promise.reject(new Error("La configuración de ejecución de Piper no es válida."));
  }
  return new Promise((resolve, reject) => {
    const child = spawn(binary, args, { windowsHide: true, shell: false, stdio: ["pipe", "ignore", "pipe"] });
    let stderr = "";
    let settled = false;
    const finish = (callback, value) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      callback(value);
    };
    const timer = setTimeout(() => {
      child.kill();
      finish(reject, new Error(`Piper superó el límite de ${Math.ceil(timeoutMs / 1000)} segundos y se canceló.`));
    }, timeoutMs);
    child.stderr.on("data", chunk => { stderr = (stderr + chunk.toString()).slice(-2500); });
    child.on("error", error => finish(reject, new Error(error.code === "ENOENT"
      ? "No se encontró Piper. Configura PIPER_BIN o instala Piper y agrégalo a PATH."
      : error.message)));
    child.on("close", code => code === 0
      ? finish(resolve)
      : finish(reject, new Error(stderr || "Piper no pudo generar la narración. Comprueba el modelo y sus archivos.")));
    child.stdin.on("error", error => finish(reject, new Error("No se pudo enviar el texto a Piper: " + error.message)));
    child.stdin.end(text, "utf8");
  });
}
