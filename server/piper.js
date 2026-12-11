export function validatePiperRequest(body) {
  const text = typeof body?.text === "string" ? body.text.trim() : "";
  if (!text) return { ok: false, error: "Escribe el texto que quieres convertir en voz." };
  if (text.length > 1500) return { ok: false, error: "El texto supera el límite de 1500 caracteres por generación." };
  return { ok: true, text };
}

export function buildPiperArgs(modelPath, outputPath) {
  return ["--model", modelPath, "--output_file", outputPath];
}

export function isValidWav(buffer) {
  return Buffer.isBuffer(buffer) && buffer.length >= 44 &&
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WAVE";
}
