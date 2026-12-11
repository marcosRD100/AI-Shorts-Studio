import { useEffect, useRef, useState } from "react";
import { FFmpeg } from "@ffmpeg/ffmpeg";
import { fetchFile, toBlobURL } from "@ffmpeg/util";

const CORE_VERSION = "0.12.10";
const CORE_BASE = `https://cdn.jsdelivr.net/npm/@ffmpeg/core@${CORE_VERSION}/dist/umd`;

function timeLabel(value) {
  if (!Number.isFinite(value)) return "00:00";
  const seconds = Math.max(0, Math.floor(value));
  return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}

export default function App() {
  const [file, setFile] = useState(null);
  const [videoUrl, setVideoUrl] = useState("");
  const [duration, setDuration] = useState(0);
  const [start, setStart] = useState(0);
  const [end, setEnd] = useState(0);
  const [format, setFormat] = useState("9:16");
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("Importa un video para comenzar.");
  const [engineReady, setEngineReady] = useState(false);
  const ffmpegRef = useRef(null);
  const videoRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (!file) { setVideoUrl(""); return; }
    const url = URL.createObjectURL(file);
    setVideoUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  useEffect(() => () => {
    if (ffmpegRef.current) ffmpegRef.current.terminate();
  }, []);

  function importFile(nextFile) {
    if (!nextFile) return;
    if (!nextFile.type.startsWith("video/")) {
      setStatus("Selecciona un archivo de video compatible.");
      return;
    }
    setFile(nextFile);
    setDuration(0);
    setStart(0);
    setEnd(0);
    setProgress(0);
    setStatus("Video listo. Ajusta el recorte y expórtalo.");
  }

  function onMetadata() {
    const length = videoRef.current?.duration || 0;
    setDuration(length);
    setEnd(length);
  }

  async function loadEngine() {
    if (ffmpegRef.current) return ffmpegRef.current;
    const engine = new FFmpeg();
    engine.on("progress", ({ progress: amount }) => {
      setProgress(Math.max(0, Math.min(100, Math.round(amount * 100))));
    });
    setStatus("Cargando motor de video. La primera carga puede tardar...");
    await engine.load({
      coreURL: await toBlobURL(`${CORE_BASE}/ffmpeg-core.js`, "text/javascript"),
      wasmURL: await toBlobURL(`${CORE_BASE}/ffmpeg-core.wasm`, "application/wasm")
    });
    ffmpegRef.current = engine;
    setEngineReady(true);
    return engine;
  }

  async function exportClip() {
    if (!file || !duration || end <= start) return;
    setBusy(true);
    setProgress(0);
    try {
      const engine = await loadEngine();
      setStatus("Preparando tu video...");
      await engine.writeFile("input-video", await fetchFile(file));
      setStatus("Exportando el recorte...");
      const seconds = Math.max(0.1, end - start);
      const result = await engine.exec([
        "-ss", String(start), "-i", "input-video", "-t", String(seconds),
        "-c:v", "libx264", "-preset", "ultrafast", "-crf", "23",
        "-c:a", "aac", "-movflags", "+faststart", "short-export.mp4"
      ]);
      if (result !== 0) throw new Error("FFmpeg no pudo procesar este archivo. Prueba con un MP4.");
      const data = await engine.readFile("short-export.mp4");
      const blob = new Blob([data.buffer], { type: "video/mp4" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `${file.name.replace(/\.[^.]+$/, "")}-short.mp4`;
      anchor.click();
      URL.revokeObjectURL(url);
      setStatus("¡Exportación terminada! Tu MP4 se descargó.");
      setProgress(100);
      await engine.deleteFile("input-video");
      await engine.deleteFile("short-export.mp4");
    } catch (error) {
      console.error(error);
      setStatus(`No se pudo exportar: ${error.message || "error desconocido"}`);
    } finally {
      setBusy(false);
    }
  }

  const canExport = Boolean(file && duration > 0 && end > start && !busy);

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#"><span className="brand-mark">✦</span><span>AI Shorts <b>Studio</b></span></a>
        <div className="top-actions"><span className="local-pill"><i /> Procesamiento local</span><a className="github-link" href="https://github.com/marcosRD100/AI-Shorts-Studio" target="_blank" rel="noreferrer">GitHub ↗</a></div>
      </header>

      <section className="welcome">
        <div><p className="eyebrow">CREADOR DE CONTENIDO</p><h1>Convierte tus clips en <span>Shorts.</span></h1><p className="subheading">Importa, recorta y exporta videos desde tu navegador.</p></div>
        <button className="primary-button" onClick={() => inputRef.current?.click()}>＋ Importar video</button>
        <input ref={inputRef} className="hidden" type="file" accept="video/*" onChange={event => importFile(event.target.files?.[0])} />
      </section>

      <section className="workspace">
        <div className="preview-panel panel">
          <div className="panel-heading"><div><span className="step">01</span><h2>Vista previa</h2></div><span className="muted">{file ? file.name : "Sin proyecto"}</span></div>
          <div className={`preview-stage ${format === "9:16" ? "portrait" : "landscape"}`}>
            {videoUrl ? <video ref={videoRef} src={videoUrl} controls onLoadedMetadata={onMetadata} /> : <button className="empty-state" onClick={() => inputRef.current?.click()}><span className="upload-icon">↑</span><strong>Arrastra un video aquí</strong><small>o haz clic para buscarlo en tu dispositivo</small><em>MP4 · MOV · WEBM (según el navegador)</em></button>}
          </div>
          <div className="preview-footer"><span>{file ? `${timeLabel(duration)} de duración` : "Tu vista previa aparecerá aquí"}</span><div className="format-switch"><button className={format === "9:16" ? "selected" : ""} onClick={() => setFormat("9:16")}>9:16 Vertical</button><button className={format === "16:9" ? "selected" : ""} onClick={() => setFormat("16:9")}>16:9 Horizontal</button></div></div>
        </div>

        <aside className="settings-panel panel">
          <div className="panel-heading"><div><span className="step">02</span><h2>Configuración</h2></div></div>
          <div className="setting-group"><label>RECORTE DEL VIDEO</label><div className="time-inputs"><div><small>INICIO</small><strong>{timeLabel(start)}</strong></div><div><small>FINAL</small><strong>{timeLabel(end)}</strong></div></div>
            <div className="range-wrap"><input aria-label="Punto de inicio" type="range" min="0" max={Math.max(duration, 0.1)} step="0.1" value={Math.min(start, duration)} onChange={e => setStart(Math.min(Number(e.target.value), Math.max(0, end - 0.1)))} disabled={!file || busy} /><input aria-label="Punto final" type="range" min="0" max={Math.max(duration, 0.1)} step="0.1" value={Math.min(end, duration || 0.1)} onChange={e => setEnd(Math.max(Number(e.target.value), start + 0.1))} disabled={!file || busy} /></div>
            <div className="range-labels"><span>00:00</span><span>{timeLabel(duration)}</span></div>
          </div>
          <div className="setting-group"><label>FORMATO DE SALIDA</label><div className="format-card"><span className="format-icon">▯</span><div><strong>{format} · {format === "9:16" ? "Vertical" : "Horizontal"}</strong><small>El recorte conserva el tamaño original del video.</small></div></div></div>
          <div className="setting-group"><label>MOTOR DE EXPORTACIÓN</label><div className="engine-card"><span className={engineReady ? "engine-dot ready" : "engine-dot"} /><div><strong>FFmpeg WebAssembly</strong><small>{engineReady ? "Motor cargado" : "Se carga al exportar · Gratis"}</small></div></div></div>
          <button className="export-button" disabled={!canExport} onClick={exportClip}>{busy ? "Procesando..." : "⇩  Exportar MP4"}</button>
          <div className="progress-track"><div style={{ width: `${progress}%` }} /></div>
          <p className="status" role="status">{status}</p>
        </aside>
      </section>

      <section className="timeline-panel panel"><div className="panel-heading"><div><span className="step">03</span><h2>Línea de tiempo</h2></div><span className="muted">{file ? "1 clip" : "Esperando clips"}</span></div><div className="timeline-track"><div className="timeline-ruler"><span>00:00</span><span>{timeLabel(duration / 2)}</span><span>{timeLabel(duration)}</span></div><div className={file ? "clip-block active" : "clip-block"}>{file ? <><span>▣</span>{file.name}</> : "Importa un video para empezar a editar"}</div></div></section>

      <footer><span>AI Shorts Studio <b>v0.1.0</b></span><span>Tu archivo se procesa en tu navegador; no se sube a nuestros servidores.</span></footer>
    </main>
  );
}
