import { useEffect, useRef, useState } from "react";
import { FFmpeg } from "@ffmpeg/ffmpeg";
import { fetchFile, toBlobURL } from "@ffmpeg/util";
import AIProviders from "./AIProviders.jsx";
import DeveloperTools from "./DeveloperTools.jsx";
import SystemDiagnostics from "./SystemDiagnostics.jsx";
import StoryboardBuilder from "./StoryboardBuilder.jsx";
import AnimatedScenes from "./AnimatedScenes.jsx";
import CodeRenderStudio from "./CodeRenderStudio.jsx";
import SocialAccounts from "./SocialAccounts.jsx";
import AIOrchestrator from "./AIOrchestrator.jsx";
import AutopilotStudio from "./AutopilotStudio.jsx";
import { isPublicWeb } from "./runtime.js";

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
  const [overlayText, setOverlayText] = useState("TU HISTORIA COMIENZA AQUÍ");
  const [subtitleText, setSubtitleText] = useState("");
  const [animation, setAnimation] = useState("fade");
  const [textColor, setTextColor] = useState("#ffffff");
  const [fontSize, setFontSize] = useState(64);
  const [titlePosition, setTitlePosition] = useState("lower");
  const [outline, setOutline] = useState(true);
  const [exportQuality, setExportQuality] = useState("balanced");
  const [framing, setFraming] = useState("fill");
  const [installPrompt, setInstallPrompt] = useState(null);
  const [showInstallHelp, setShowInstallHelp] = useState(false);
  const ffmpegRef = useRef(null);
  const videoRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    const captureInstall = event => {
      event.preventDefault();
      setInstallPrompt(event);
    };
    const clearInstall = () => setInstallPrompt(null);
    window.addEventListener("beforeinstallprompt", captureInstall);
    window.addEventListener("appinstalled", clearInstall);
    return () => {
      window.removeEventListener("beforeinstallprompt", captureInstall);
      window.removeEventListener("appinstalled", clearInstall);
    };
  }, []);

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
    setStatus("Video listo. Personaliza el texto animado y expórtalo.");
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
    if (!file || !duration || end <= start || busy) return;
    setBusy(true);
    setProgress(0);
    let engine = null;
    let inputWritten = false;
    let outputWritten = false;
    const inputName = "input-video";
    const outputName = "short-export.mp4";
    try {
      engine = await loadEngine();
      setStatus("Preparando tu video...");
      await engine.writeFile(inputName, await fetchFile(file));
      inputWritten = true;
      setStatus(`Exportando MP4 en ${exportQuality === "high" ? "calidad alta" : "calidad equilibrada"} 1080p, formato ${format}. Puede tardar y usar memoria...`);
      const outputWidth = format === "9:16" ? 1080 : 1920;
      const outputHeight = format === "9:16" ? 1920 : 1080;
      const cropFilter = framing === "fill"
        ? `scale=${outputWidth}:${outputHeight}:force_original_aspect_ratio=increase,crop=${outputWidth}:${outputHeight},setsar=1`
        : `scale=${outputWidth}:${outputHeight}:force_original_aspect_ratio=decrease,pad=${outputWidth}:${outputHeight}:(ow-iw)/2:(oh-ih)/2:color=black,setsar=1`;
      const quality = exportQuality === "high"
        ? { crf: "15", preset: "slow" }
        : { crf: "19", preset: "medium" };
      const result = await engine.exec([
        "-ss", String(start), "-i", inputName, "-t", String(Math.max(0.1, end - start)),
        "-vf", cropFilter,
        "-c:v", "libx264", "-preset", quality.preset, "-crf", quality.crf,
        "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
        "-movflags", "+faststart", outputName
      ]);
      if (result !== 0) throw new Error("FFmpeg no pudo procesar este archivo. Prueba con un MP4 compatible.");
      outputWritten = true;
      const data = await engine.readFile(outputName);
      if (!data || !data.length) throw new Error("FFmpeg terminó sin producir un archivo de video.");
      downloadBlob(new Blob([data], { type: "video/mp4" }), `${file.name.replace(/\.[^.]+$/, "")}-short.mp4`);
      setStatus(`¡MP4 exportado en ${outputWidth}×${outputHeight} (${format}), ${exportQuality === "high" ? "calidad alta" : "calidad equilibrada"}!`);
      setProgress(100);
    } catch (error) {
      console.error(error);
      setStatus(`No se pudo exportar: ${error.message || "error desconocido"}`);
    } finally {
      if (engine) {
        if (inputWritten) await engine.deleteFile(inputName).catch(() => {});
        if (outputWritten) await engine.deleteFile(outputName).catch(() => {});
      }
      setBusy(false);
    }
  }

  function downloadBlob(blob, name) {
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = name;
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  async function exportAnimated() {
    const source = videoRef.current;
    if (!file || !source || !duration || end <= start) return;
    if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) {
      setStatus("Tu navegador no permite exportar animaciones WebM. Prueba Chrome o Edge actualizado.");
      return;
    }
    setBusy(true);
    setProgress(0);
    setStatus("Renderizando video con texto animado...");
    const canvas = document.createElement("canvas");
    const portrait = format === "9:16";
    canvas.width = portrait ? 1080 : 1920;
    canvas.height = portrait ? 1920 : 1080;
    const ctx = canvas.getContext("2d");
    const canvasStream = canvas.captureStream(30);
    let sourceStream;
    try { sourceStream = source.captureStream ? source.captureStream() : source.mozCaptureStream(); } catch { sourceStream = null; }
    if (sourceStream) sourceStream.getAudioTracks().forEach(track => canvasStream.addTrack(track));
    const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp9,opus")
      ? "video/webm;codecs=vp9,opus" : "video/webm";
    const recorder = new MediaRecorder(canvasStream, { mimeType, videoBitsPerSecond: 20000000, audioBitsPerSecond: 320000 });
    const chunks = [];
    recorder.ondataavailable = event => { if (event.data.size) chunks.push(event.data); };
    const finished = new Promise((resolve, reject) => {
      recorder.onstop = resolve;
      recorder.onerror = () => reject(new Error("El navegador detuvo la grabación."));
    });
    const draw = () => {
      const w = canvas.width, h = canvas.height;
      ctx.fillStyle = "#08090e";
      ctx.fillRect(0, 0, w, h);
      const vw = source.videoWidth || w, vh = source.videoHeight || h;
      const scale = framing === "fill" ? Math.max(w / vw, h / vh) : Math.min(w / vw, h / vh);
      const dw = vw * scale, dh = vh * scale;
      ctx.drawImage(source, (w - dw) / 2, (h - dh) / 2, dw, dh);
      const elapsed = source.currentTime - start;
      const fade = Math.min(1, Math.max(0, elapsed / 0.65), Math.max(0, (end - source.currentTime) / 0.45));
      const intro = Math.min(1, Math.max(0, elapsed / 0.65));
      const movement = animation === "slide" ? (1 - intro) * 75 : animation === "bounce" ? (1 - intro) * 65 - Math.sin(intro * Math.PI) * 12 : 0;
      const titleY = titlePosition === "upper" ? h * 0.16 : titlePosition === "center" ? h * 0.5 : h * 0.78;
      if (overlayText.trim()) {
        ctx.save();
        ctx.globalAlpha = animation === "none" ? 1 : fade;
        ctx.translate(w / 2, titleY + movement);
        const scale = animation === "zoom" ? 0.55 + intro * 0.45 : 1;
        if (animation === "zoom") ctx.scale(scale, scale);
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = `800 ${Math.round(fontSize * (w / 1280))}px Arial`;
        ctx.lineWidth = Math.max(3, w / 180);
        ctx.strokeStyle = "rgba(0,0,0,.75)";
        ctx.fillStyle = textColor;
        ctx.shadowColor = "rgba(0,0,0,.45)";
        ctx.shadowBlur = 12;
        const visibleText = animation === "typewriter" ? overlayText.slice(0, Math.ceil(overlayText.length * Math.min(1, elapsed / 1.8))) : overlayText;
        if (outline) ctx.strokeText(visibleText, 0, 0, w * 0.88);
        ctx.fillText(visibleText, 0, 0, w * 0.88);
        ctx.restore();
      }
      if (subtitleText.trim()) {
        ctx.save();
        ctx.textAlign = "center";
        ctx.font = `600 ${Math.round(30 * (w / 1280))}px Arial`;
        ctx.fillStyle = "#ffffff";
        ctx.strokeStyle = "rgba(0,0,0,.9)";
        ctx.lineWidth = 4;
        ctx.strokeText(subtitleText, w / 2, h * 0.9, w * 0.9);
        ctx.fillText(subtitleText, w / 2, h * 0.9, w * 0.9);
        ctx.restore();
      }
      setProgress(Math.min(99, Math.round((elapsed / Math.max(0.1, end - start)) * 100)));
    };
    let frame;
    try {
      source.pause();
      source.currentTime = start;
      await new Promise(resolve => {
        if (source.readyState >= 2) resolve();
        else source.addEventListener("seeked", resolve, { once: true });
      });
      recorder.start(250);
      const render = () => {
        draw();
        if (source.currentTime >= end || source.ended) {
          source.pause();
          recorder.stop();
          return;
        }
        frame = requestAnimationFrame(render);
      };
      source.play();
      render();
      await finished;
      cancelAnimationFrame(frame);
      downloadBlob(new Blob(chunks, { type: "video/webm" }), `${file.name.replace(/\.[^.]+$/, "")}-animated.webm`);
      setProgress(100);
      setStatus(`¡Video animado exportado en ${canvas.width}×${canvas.height}, 30 fps y hasta 20 Mbps! El audio se incluye si el navegador permite capturarlo.`);
    } catch (error) {
      if (recorder.state !== "inactive") recorder.stop();
      setStatus(`No se pudo crear el video animado: ${error.message}`);
    } finally {
      canvasStream.getTracks().forEach(track => track.stop());
      setBusy(false);
    }
  }

  const canExport = Boolean(file && duration > 0 && end > start && !busy);

  async function installApp() {
    if (!installPrompt) { setShowInstallHelp(value => !value); return; }
    installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#"><span className="brand-mark">✦</span><span>AI Shorts <b>Studio</b></span></a>
        <div className="top-actions"><span className="local-pill"><i /> Procesamiento local</span><button className="install-button" type="button" onClick={installApp}>{installPrompt ? "＋ Instalar app" : "＋ Cómo instalar"}</button><a className="github-link" href="https://github.com/marcosRD100/AI-Shorts-Studio" target="_blank" rel="noreferrer">GitHub ↗</a></div>
      </header>
      {showInstallHelp && <aside className="install-help" role="status"><strong>Instalar AI Shorts Studio</strong><span>En Android: abre esta página en Chrome, toca ⋮ y elige “Instalar aplicación” o “Añadir a pantalla de inicio”. En iPhone: abre el sitio en Safari, toca Compartir y luego “Añadir a pantalla de inicio”.</span></aside>}
      {isPublicWeb && <aside className="mobile-capability-note" role="status"><strong>También funciona desde el celular.</strong> Puedes importar videos desde tu galería y editar en el navegador. La exportación Full HD puede tardar o quedarse sin memoria en algunos teléfonos; para generar videos con IA hace falta conectar el servidor de generación.</aside>}
      {isPublicWeb && <aside role="status" style={{ margin: "14px auto", maxWidth: 1180, padding: "12px 16px", border: "1px solid rgba(130,216,255,.35)", borderRadius: 12, background: "rgba(35,95,130,.16)", color: "#d9f2ff", fontSize: 14, lineHeight: 1.5 }}><strong>Versión web pública:</strong> puedes usar las herramientas que funcionan en tu navegador. La generación con ComfyUI, las voces Piper y el renderizado HyperFrames necesitan un backend privado; no están alojados en GitHub Pages.</aside>}
      <section className="welcome">
        <div><p className="eyebrow">ESTUDIO DE VIDEO CREATIVO</p><h1>Crea videos que <span>cuentan historias.</span></h1><p className="subheading">Edita clips, añade títulos animados y exporta desde tu navegador.</p></div>
        <button className="primary-button" onClick={() => inputRef.current?.click()}>＋ Importar video</button>
        <input ref={inputRef} className="hidden" type="file" accept="video/*" onChange={event => importFile(event.target.files?.[0])} />
      </section>
      <section className="workspace">
        <div className="preview-panel panel">
          <div className="panel-heading"><div><span className="step">01</span><h2>Vista previa</h2></div><span className="muted">{file ? file.name : "Sin proyecto"}</span></div>
          <div className={`preview-stage ${format === "9:16" ? "portrait" : "landscape"}`}>
            {videoUrl ? <><video ref={videoRef} src={videoUrl} controls onLoadedMetadata={onMetadata} style={{ objectFit: framing === "fill" ? "cover" : "contain" }} /><div className={`preview-title ${animation} ${titlePosition}`} style={{ color: textColor, fontSize: `clamp(14px, ${fontSize / 4}px, 28px)`, WebkitTextStroke: outline ? "1px rgba(0,0,0,.8)" : "0" }}>{overlayText}</div>{subtitleText && <div className="preview-subtitle">{subtitleText}</div>}</> : <button className="empty-state" onClick={() => inputRef.current?.click()}><span className="upload-icon">↑</span><strong>Importa tu primer video</strong><small>MP4 · MOV · WEBM (según el navegador)</small><em>El archivo permanece en tu dispositivo</em></button>}
          </div>
          <div className="preview-footer"><span>{file ? `${timeLabel(duration)} de duración` : "Tu vista previa aparecerá aquí"}</span><div className="format-switch"><button className={format === "9:16" ? "selected" : ""} onClick={() => setFormat("9:16")}>9:16 Vertical</button><button className={format === "16:9" ? "selected" : ""} onClick={() => setFormat("16:9")}>16:9 Horizontal</button></div></div>
        </div>
        <aside className="settings-panel panel">
          <div className="panel-heading"><div><span className="step">02</span><h2>Edición y exportación</h2></div></div>
          <div className="setting-group"><label>RECORTE DEL VIDEO</label><div className="time-inputs"><div><small>INICIO</small><strong>{timeLabel(start)}</strong></div><div><small>FINAL</small><strong>{timeLabel(end)}</strong></div></div>
            <div className="range-wrap"><input aria-label="Punto de inicio" type="range" min="0" max={Math.max(duration, 0.1)} step="0.1" value={Math.min(start, duration)} onChange={e => setStart(Math.min(Number(e.target.value), Math.max(0, end - 0.1)))} disabled={!file || busy} /><input aria-label="Punto final" type="range" min="0" max={Math.max(duration, 0.1)} step="0.1" value={Math.min(end, duration || 0.1)} onChange={e => setEnd(Math.max(Number(e.target.value), start + 0.1))} disabled={!file || busy} /></div>
            <div className="range-labels"><span>00:00</span><span>{timeLabel(duration)}</span></div>
          </div>
          <div className="setting-group"><label>TÍTULO ANIMADO</label><input className="text-field" value={overlayText} onChange={e => setOverlayText(e.target.value)} maxLength={90} placeholder="Escribe tu título..." /><input className="text-field" value={subtitleText} onChange={e => setSubtitleText(e.target.value)} maxLength={120} placeholder="Texto secundario o subtítulo..." /><div className="control-row"><select value={animation} onChange={e => setAnimation(e.target.value)}><option value="fade">Aparecer suavemente</option><option value="slide">Deslizar hacia arriba</option><option value="zoom">Zoom de entrada</option><option value="bounce">Rebote</option><option value="typewriter">Máquina de escribir</option><option value="none">Sin animación</option></select><input aria-label="Color del título" type="color" value={textColor} onChange={e => setTextColor(e.target.value)} /></div><div className="control-row"><select aria-label="Posición del título" value={titlePosition} onChange={e => setTitlePosition(e.target.value)}><option value="upper">Arriba</option><option value="center">Centro</option><option value="lower">Abajo</option></select><label className="outline-toggle"><input type="checkbox" checked={outline} onChange={e => setOutline(e.target.checked)} /> Contorno</label></div><label className="range-caption">TAMAÑO DEL TÍTULO · {fontSize}px</label><input className="size-range" type="range" min="28" max="100" value={fontSize} onChange={e => setFontSize(Number(e.target.value))} /></div>
          <div className="setting-group"><label>CALIDAD DE EXPORTACIÓN MP4</label><select className="text-field" value={exportQuality} onChange={event => setExportQuality(event.target.value)} disabled={busy}><option value="balanced">Equilibrada · recomendada para equipos modestos</option><option value="high">Alta · archivo más pesado y render más lento</option></select><div className="quality-fixed"><strong>Full HD 1080p · H.264</strong><small className="muted">{exportQuality === "high" ? "CRF 15 · preset lento · AAC 192 kbps." : "CRF 19 · preset medio · AAC 192 kbps. Reduce memoria y tiempo de exportación."} No inventa detalles que no existan en el video original.</small></div></div>
          <div className="setting-group"><label>ENCUADRE DEL VIDEO</label><select className="text-field" value={framing} onChange={event => setFraming(event.target.value)} disabled={busy}><option value="fill">Rellenar · recorta los bordes</option><option value="fit">Ajustar · conserva toda la imagen</option></select><small className="muted">El mismo encuadre se aplica a la vista previa y a las dos exportaciones.</small></div>
      <div className="setting-group"><label>FORMATO DE VIDEO</label><div className="format-card"><span className="format-icon">▯</span><div><strong>{format} · {format === "9:16" ? "Vertical" : "Horizontal"}</strong><small>El render animado adapta el encuadre.</small></div></div></div>
          <div className="setting-group"><label>MOTOR DE EXPORTACIÓN</label><div className="engine-card"><span className={engineReady ? "engine-dot ready" : "engine-dot"} /><div><strong>FFmpeg WebAssembly</strong><small>{engineReady ? "Motor cargado" : "Se carga al exportar MP4 · Gratis"}</small></div></div></div>
          <button className="export-button" disabled={!canExport} onClick={exportAnimated}>{busy ? "Renderizando..." : "✦ Exportar video animado (WebM)"}</button>
          <button className="secondary-export" disabled={!canExport} onClick={exportClip}>⇩ Exportar recorte MP4 sin títulos</button>
          <div className="progress-track"><div style={{ width: `${progress}%` }} /></div><p className="status" role="status">{status}</p>
        </aside>
      </section>
      <section className="timeline-panel panel"><div className="panel-heading"><div><span className="step">03</span><h2>Línea de tiempo</h2></div><span className="muted">{file ? "1 clip · 2 capas de texto" : "Esperando clips"}</span></div><div className="timeline-track"><div className="timeline-ruler"><span>00:00</span><span>{timeLabel(duration / 2)}</span><span>{timeLabel(duration)}</span></div><div className={file ? "clip-block active" : "clip-block"}>{file ? `▣  ${file.name}` : "Importa un video para empezar a editar"}</div>{file && <><div className="layer-block title-layer">T  Título animado: {overlayText || "Sin título"}</div>{subtitleText && <div className="layer-block subtitle-layer">T  Texto secundario: {subtitleText}</div>}</>}</div></section>
      <CodeRenderStudio />
      <AnimatedScenes />
      <AIProviders />
      <SystemDiagnostics />
      <DeveloperTools />
      <StoryboardBuilder />
      <SocialAccounts />
      <AIOrchestrator />
      <AutopilotStudio />
      <footer><span>AI Shorts Studio <b>v0.7.0</b></span><span>Edición y renderizado local en tu navegador. No se suben tus videos.</span></footer>
    </main>
  );
}
