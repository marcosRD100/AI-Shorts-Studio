const PROMPT_MARKER = "{{PROMPT}}";
const WORKFLOW_PARAMETERS = ["DURATION_SECONDS", "FRAMES", "LTX_FRAMES", "FPS", "WIDTH", "HEIGHT"];

export function prepareComfyWorkflow(workflow, prompt, options = {}) {
  if (!workflow || typeof workflow !== "object" || Array.isArray(workflow)) {
    return { ok: false, error: "El workflow debe ser un objeto JSON exportado desde ComfyUI en formato API." };
  }
  if (typeof prompt !== "string" || !prompt.trim()) return { ok: false, error: "Escribe una descripción para generar el clip." };
  if (prompt.length > 8000) return { ok: false, error: "La descripción no puede superar 8.000 caracteres." };
  const seconds = Number(options.seconds ?? 8);
  if (!Number.isFinite(seconds) || seconds < 1 || seconds > 60) return { ok: false, error: "La duración de escena debe estar entre 1 y 60 segundos." };
  const format = String(options.format ?? "9:16");
  if (!["9:16", "16:9", "1:1"].includes(format)) return { ok: false, error: "Formato de video no válido. Usa 9:16, 16:9 o 1:1." };
  const fps = 30;
  const { width, height } = getOutputDimensions(format);
  const parameters = { DURATION_SECONDS: seconds, FRAMES: Math.max(1, Math.round(seconds * fps)), LTX_FRAMES: Math.max(1, Math.ceil((seconds * fps - 1) / 8) * 8 + 1), FPS: fps, WIDTH: width, HEIGHT: height };
  let serialized;
  try { serialized = JSON.stringify(workflow); } catch { return { ok: false, error: "El workflow no es JSON válido." }; }
  if (serialized.length > 4 * 1024 * 1024) return { ok: false, error: "El workflow supera el límite de 4 MB." };
  const nodes = Object.keys(workflow);
  if (!nodes.length || nodes.length > 2000 || !nodes.every(key => workflow[key] && typeof workflow[key] === "object" && !Array.isArray(workflow[key]))) {
    return { ok: false, error: "El workflow API debe contener nodos válidos de ComfyUI." };
  }
  let replaced = 0;
  let parameterReplacements = 0;
  const visit = value => {
    if (Array.isArray(value)) return value.map(visit);
    if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, visit(item)]));
    if (typeof value !== "string") return value;
    let result = value;
    if (result.includes(PROMPT_MARKER)) {
      replaced += 1;
      result = result.split(PROMPT_MARKER).join(prompt.trim());
    }
    for (const key of WORKFLOW_PARAMETERS) {
      const marker = "{{" + key + "}}";
      if (!result.includes(marker)) continue;
      parameterReplacements += 1;
      if (result === marker) return parameters[key];
      result = result.split(marker).join(String(parameters[key]));
    }
    return result;
  };
  const prepared = visit(workflow);
  if (!replaced) {
    return { ok: false, error: "No encontré {{PROMPT}} en el workflow. En ComfyUI, coloca ese marcador en el campo de texto positivo del nodo de prompt y vuelve a exportar en formato API." };
  }
  return { ok: true, workflow: prepared, replacements: replaced, parameterReplacements, parameters };
}

export function getComfyJobState(entry) {
  const status = entry?.status && typeof entry.status === "object" ? entry.status : {};
  const executionError = Array.isArray(status.messages)
    ? status.messages.find(message => Array.isArray(message) && String(message[0] || "").toLowerCase() === "execution_error")
    : null;
  const failed = String(status.status_str || "").toLowerCase() === "error" || Boolean(executionError);
  if (failed) {
    const detail = executionError?.[1] && typeof executionError[1] === "object" ? executionError[1] : {};
    const parts = [];
    if (typeof detail.exception_message === "string" && detail.exception_message.trim()) {
      parts.push(detail.exception_message.replace(/[\u0000-\u001F]+/g, " ").replace(/\s{2,}/g, " ").slice(0, 420));
    }
    if (typeof detail.node_type === "string" && detail.node_type.trim()) parts.push("Nodo: " + detail.node_type.slice(0, 100));
    if (typeof detail.node_id === "string" || typeof detail.node_id === "number") parts.push("ID: " + String(detail.node_id).slice(0, 40));
    return {
      status: "failed",
      error: parts.length
        ? "ComfyUI: " + parts.join(" · ")
        : "ComfyUI informó un error al ejecutar el workflow. Revisa la consola de ComfyUI."
    };
  }
  if (status.completed === true) return { status: "completed", error: null };
  return { status: "running", error: null };
}

export function flattenComfyOutputs(historyEntry, baseUrl = "http://127.0.0.1:8188") {
  const outputs = [];
  const nodes = historyEntry?.outputs && typeof historyEntry.outputs === "object" ? historyEntry.outputs : {};
  for (const [nodeId, node] of Object.entries(nodes)) {
    for (const kind of ["images", "gifs", "videos", "audio"]) {
      for (const item of Array.isArray(node?.[kind]) ? node[kind] : []) {
        if (!item || typeof item.filename !== "string" || !/^[a-zA-Z0-9._ -]{1,180}$/.test(item.filename)) continue;
        const params = new URLSearchParams({
          filename: item.filename,
          subfolder: typeof item.subfolder === "string" ? item.subfolder : "",
          type: typeof item.type === "string" ? item.type : "output"
        });
        outputs.push({ nodeId, kind, filename: item.filename, subfolder: typeof item.subfolder === "string" ? item.subfolder : "", type: typeof item.type === "string" ? item.type : "output", url: baseUrl + "/view?" + params.toString() });
      }
    }
  }
  return outputs;
}


export function validateComfyVideoOutputs(outputs) {
  if (!Array.isArray(outputs) || outputs.length < 1 || outputs.length > 30) {
    return { ok: false, error: "Selecciona entre 1 y 30 clips de video." };
  }
  const safe = [];
  for (const item of outputs) {
    if (!item || item.kind !== "videos" ||
      typeof item.filename !== "string" || item.filename === "." || item.filename === ".." || !/^[a-zA-Z0-9._ -]{1,180}$/.test(item.filename) ||
      typeof item.subfolder !== "string" || item.subfolder.length > 240 ||
      item.subfolder.split(/[\\/]/).some(part => part === ".." || part === ".") ||
      !/^[a-zA-Z0-9._/-]*$/.test(item.subfolder) ||
      (item.type !== "output" && item.type !== "temp")) {
      return { ok: false, error: "La lista contiene un archivo no válido. Solo se aceptan salidas de video de ComfyUI." };
    }
    safe.push({ filename: item.filename, subfolder: item.subfolder, type: item.type });
  }
  return { ok: true, outputs: safe };
}


export function validateSourceClipMetadata(metadata) {
  if (!metadata || typeof metadata !== "object" || Array.isArray(metadata)) {
    return { ok: false, error: "No se pudieron leer los metadatos del clip." };
  }
  const streams = Array.isArray(metadata.streams) ? metadata.streams : [];
  const video = streams.find(stream => stream?.codec_type === "video");
  const duration = Number(metadata.format?.duration);
  const width = Number(video?.width);
  const height = Number(video?.height);
  if (!video || typeof video.codec_name !== "string" || !video.codec_name ||
      !Number.isInteger(width) || !Number.isInteger(height) || width <= 0 || height <= 0) {
    return { ok: false, error: "El archivo seleccionado no contiene una pista de video válida." };
  }
  if (width > 7680 || height > 7680 || width * height > 33_177_600) {
    return { ok: false, error: "La resolución del clip supera el límite seguro de 8K para el ensamblado." };
  }
  if (!Number.isFinite(duration) || duration <= 0 || duration > 600) {
    return { ok: false, error: "Duración de clip no válida." };
  }
  return {
    ok: true,
    duration,
    hasAudio: streams.some(stream => stream?.codec_type === "audio"),
    width,
    height,
    codec: video.codec_name
  };
}


export function validateClipDurations(durations, maxTotalSeconds = 600) {
  if (!Array.isArray(durations) || durations.length < 1 || durations.length > 30 ||
      !Number.isFinite(maxTotalSeconds) || maxTotalSeconds <= 0 || maxTotalSeconds > 3600) {
    return { ok: false, error: "La lista de duraciones no es válida." };
  }
  const values = durations.map(Number);
  if (values.some(value => !Number.isFinite(value) || value <= 0 || value > 600)) {
    return { ok: false, error: "Cada clip debe tener una duración válida de hasta 600 segundos." };
  }
  const total = values.reduce((sum, value) => sum + value, 0);
  if (total > maxTotalSeconds) {
    return { ok: false, error: "La duración total (" + total.toFixed(1) + " s) supera el límite de " + maxTotalSeconds + " segundos. Divide el proyecto en partes más cortas." };
  }
  return { ok: true, durations: values, total };
}

export function buildConcatFilter(audioTracks, durations, width, height) {
  if (!Array.isArray(audioTracks) || !Array.isArray(durations) || audioTracks.length < 1 ||
      audioTracks.length !== durations.length || audioTracks.length > 30 ||
      ![1080, 1920].includes(width) || ![1080, 1920].includes(height)) {
    throw new Error("Parámetros de montaje no válidos.");
  }
  const filters = [];
  for (let index = 0; index < audioTracks.length; index += 1) {
    const duration = Number(durations[index]);
    if (!Number.isFinite(duration) || duration <= 0 || duration > 600) {
      throw new Error("Duración de clip no válida.");
    }
    filters.push(`[${index}:v:0]setpts=PTS-STARTPTS,scale=${width}:${height}:force_original_aspect_ratio=decrease:flags=lanczos,pad=${width}:${height}:(ow-iw)/2:(oh-ih)/2,setsar=1,fps=30,tpad=stop_mode=clone:stop_duration=${duration.toFixed(3)},trim=duration=${duration.toFixed(3)},setpts=PTS-STARTPTS,format=yuv420p[v${index}]`);
    if (audioTracks[index]) {
      filters.push(`[${index}:a:0]aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo,apad,atrim=duration=${duration.toFixed(3)},asetpts=PTS-STARTPTS[a${index}]`);
    } else {
      filters.push(`anullsrc=r=48000:cl=stereo,atrim=duration=${duration.toFixed(3)},asetpts=PTS-STARTPTS[a${index}]`);
    }
  }
  const inputs = audioTracks.map((_, index) => `[v${index}][a${index}]`).join("");
  filters.push(inputs + `concat=n=${audioTracks.length}:v=1:a=1[outv][outa]`);
  return filters.join(";");
}


export function buildVoiceoverMixFilter(inputIndex, duration) {
  const index = Number(inputIndex);
  const seconds = Number(duration);
  if (!Number.isInteger(index) || index < 1 || index > 30 || !Number.isFinite(seconds) || seconds <= 0 || seconds > 600) {
    throw new Error("Parámetros de narración no válidos.");
  }
  return `[outa]volume=0.28[clipaudio];[${index}:a:0]aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo,apad,atrim=duration=${seconds.toFixed(3)},asetpts=PTS-STARTPTS[voice];[clipaudio][voice]amix=inputs=2:duration=first:dropout_transition=2:normalize=0[mixed]`;
}

export function validateFinalVideo(metadata, width, height) {
  if (!metadata || typeof metadata !== "object" || Array.isArray(metadata) ||
      ![1080, 1920].includes(width) || ![1080, 1920].includes(height)) {
    return { ok: false, error: "No se pudo validar el archivo final." };
  }
  const streams = Array.isArray(metadata.streams) ? metadata.streams : [];
  const video = streams.find(stream => stream?.codec_type === "video");
  const audio = streams.find(stream => stream?.codec_type === "audio");
  const duration = Number(metadata.format?.duration);
  const rateParts = String(video?.avg_frame_rate || "").split("/");
  const frameRate = rateParts.length === 2 ? Number(rateParts[0]) / Number(rateParts[1]) : Number(video?.avg_frame_rate);
  const checks = {
    resolution: video?.width === width && video?.height === height,
    videoCodec: video?.codec_name === "h264",
    frameRate: Number.isFinite(frameRate) && Math.abs(frameRate - 30) <= 0.1,
    audioCodec: audio?.codec_name === "aac",
    audioFormat: Number(audio?.sample_rate) === 48000 && Number(audio?.channels) === 2,
    duration: Number.isFinite(duration) && duration > 0 && duration <= 600
  };
  const failed = Object.entries(checks).filter(([, passed]) => !passed).map(([name]) => name);
  if (failed.length) return { ok: false, error: "El MP4 no pasó el control de calidad: " + failed.join(", ") + ".", checks };
  return { ok: true, checks, duration, width, height, frameRate };
}


export function getOutputDimensions(format) {
  const value = String(format || "9:16");
  if (value === "16:9") return { width: 1920, height: 1080, label: "Full HD horizontal" };
  if (value === "1:1") return { width: 1080, height: 1080, label: "Full HD cuadrado" };
  if (value === "9:16") return { width: 1080, height: 1920, label: "Full HD vertical" };
  throw new Error("Formato de video no válido. Usa 9:16, 16:9 o 1:1.");
}



export function alignSubtitlesToClipDurations(subtitles, clipDurations) {
  if (!Array.isArray(subtitles) || subtitles.length > 500 ||
      !Array.isArray(clipDurations) || clipDurations.length < 1 || clipDurations.length > 30) {
    throw new Error("No se pudieron alinear los subtítulos con las escenas.");
  }
  const durations = clipDurations.map(Number);
  if (durations.some(value => !Number.isFinite(value) || value <= 0 || value > 600)) {
    throw new Error("Duración de escena no válida para sincronizar subtítulos.");
  }
  const offsets = [];
  let cursor = 0;
  for (const duration of durations) {
    offsets.push(cursor);
    cursor += duration;
  }
  return subtitles.map(item => {
    const index = Number(item?.sceneIndex);
    const startRatio = Number(item?.startRatio);
    const endRatio = Number(item?.endRatio);
    const text = typeof item?.text === "string" ? item.text.trim().slice(0, 500) : "";
    if (!Number.isInteger(index) || index < 0 || index >= durations.length ||
        !Number.isFinite(startRatio) || !Number.isFinite(endRatio) ||
        startRatio < 0 || endRatio > 1 || endRatio <= startRatio || !text) return null;
    return {
      start: offsets[index] + durations[index] * startRatio,
      end: offsets[index] + durations[index] * endRatio,
      text
    };
  }).filter(Boolean).sort((a, b) => a.start - b.start || a.end - b.end);
}
export function buildSrtContent(subtitles, duration) {
  if (!Array.isArray(subtitles) || subtitles.length > 500) throw new Error("La lista de subtítulos no es válida.");
  const total = Number(duration);
  if (!Number.isFinite(total) || total <= 0 || total > 600) throw new Error("Duración total no válida para los subtítulos.");
  const stamp = seconds => {
    const ms = Math.max(0, Math.round(seconds * 1000));
    const h = String(Math.floor(ms / 3600000)).padStart(2, "0");
    const m = String(Math.floor((ms % 3600000) / 60000)).padStart(2, "0");
    const s = String(Math.floor((ms % 60000) / 1000)).padStart(2, "0");
    return h + ":" + m + ":" + s + "," + String(ms % 1000).padStart(3, "0");
  };
  const valid = [];
  for (const item of subtitles) {
    const start = Number(item?.start);
    const end = Number(item?.end);
    const text = typeof item?.text === "string" ? item.text.replace(/[\\r\\n]+/g, " ").replace(/-->/g, "→").trim().slice(0, 500) : "";
    if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || end <= start || start >= total || !text) continue;
    valid.push({ start, end: Math.min(end, total), text });
  }
  valid.sort((a, b) => a.start - b.start || a.end - b.end);
  const entries = valid.map((item, index) =>
    (index + 1) + "\\n" + stamp(item.start) + " --> " + stamp(item.end) + "\\n" + item.text
  );
  if (!entries.length) return "";
  return entries.join("\\n\\n") + "\\n";
}
export function buildSubtitleBurnFilter(srtPath) {
  if (typeof srtPath !== "string" || !srtPath.trim()) throw new Error("Ruta de subtítulos no válida.");
  const escaped = srtPath.replace(/\\/g, "\\\\").replace(/:/g, "\\:").replace(/'/g, "\\'");
  return "subtitles=filename='" + escaped + "':force_style='FontName=Arial,FontSize=22,Outline=2,Shadow=1,Alignment=2,MarginV=48'";
}
