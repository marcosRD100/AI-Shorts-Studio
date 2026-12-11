import { useEffect, useMemo, useRef, useState } from "react";

const formatTime = seconds => `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

export default function AnimatedScenes() {
  const [files, setFiles] = useState([]);
  const [audioFile, setAudioFile] = useState(null);
  const [audioVolume, setAudioVolume] = useState(70);
  const [seconds, setSeconds] = useState(4);
  const [format, setFormat] = useState("9:16");
  const [motion, setMotion] = useState("kenburns");
  const [transition, setTransition] = useState("crossfade");
  const [title, setTitle] = useState("MI HISTORIA");
  const [caption, setCaption] = useState("Un momento para recordar");
  const [status, setStatus] = useState("Añade imágenes para crear una animación.");
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [previewIndex, setPreviewIndex] = useState(0);
  const canvasRef = useRef(null);
  const urls = useMemo(() => files.map(file => URL.createObjectURL(file)), [files]);

  useEffect(() => () => urls.forEach(url => URL.revokeObjectURL(url)), [urls]);

  function addFiles(list) {
    const images = Array.from(list || []).filter(file => file.type.startsWith("image/"));
    if (!images.length) {
      setStatus("Selecciona imágenes JPG, PNG o WebP.");
      return;
    }
    setFiles(current => [...current, ...images].slice(0, 20));
    setStatus("Imágenes listas. Personaliza el movimiento y crea tu video.");
  }

  function drawFrame(ctx, images, width, height, elapsed) {
    const sceneLength = seconds;
    const scene = Math.min(images.length - 1, Math.floor(elapsed / sceneLength));
    const local = (elapsed - scene * sceneLength) / sceneLength;
    const current = images[scene];
    const next = images[scene + 1];
    ctx.fillStyle = "#08090e";
    ctx.fillRect(0, 0, width, height);

    const drawImage = (img, amount, index, alpha = 1) => {
      if (!img) return;
      const base = Math.max(width / img.width, height / img.height);
      const zoom = motion === "none" ? 1 : motion === "pulse" ? 1 + Math.sin(amount * Math.PI) * 0.12 : 1.02 + amount * 0.16;
      const scale = base * zoom;
      const dw = img.width * scale, dh = img.height * scale;
      const drift = motion === "pan" ? (amount - 0.5) * width * 0.12 : (index % 2 ? -1 : 1) * amount * width * 0.045;
      const dx = (width - dw) / 2 + drift;
      const dy = (height - dh) / 2 + (index % 2 ? -1 : 1) * amount * height * 0.025;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.drawImage(img, dx, dy, dw, dh);
      ctx.restore();
    };

    drawImage(current, local, scene);
    if (transition === "crossfade" && next && local > 0.82) {
      drawImage(next, 0, scene + 1, Math.min(1, (local - 0.82) / 0.18));
    } else if (transition === "slide" && next && local > 0.82) {
      const t = Math.min(1, (local - 0.82) / 0.18);
      ctx.save();
      ctx.globalAlpha = 1;
      const base = Math.max(width / next.width, height / next.height);
      const dw = next.width * base, dh = next.height * base;
      ctx.beginPath();
      ctx.rect(width * (1 - t), 0, width * t, height);
      ctx.clip();
      ctx.drawImage(next, (width - dw) / 2, (height - dh) / 2, dw, dh);
      ctx.restore();
    }

    const shade = ctx.createLinearGradient(0, height * 0.45, 0, height);
    shade.addColorStop(0, "rgba(0,0,0,0)");
    shade.addColorStop(1, "rgba(0,0,0,.72)");
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, width, height);

    if (title.trim()) {
      ctx.save();
      const titleIn = Math.min(1, local / 0.25);
      const y = height * 0.78 + (1 - titleIn) * 45;
      ctx.globalAlpha = titleIn;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `800 ${Math.round(width * 0.065)}px Arial`;
      ctx.lineWidth = Math.max(3, width * 0.005);
      ctx.strokeStyle = "rgba(0,0,0,.8)";
      ctx.fillStyle = "#ffffff";
      ctx.strokeText(title, width / 2, y, width * 0.86);
      ctx.fillText(title, width / 2, y, width * 0.86);
      ctx.restore();
    }
    if (caption.trim()) {
      ctx.save();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `600 ${Math.round(width * 0.027)}px Arial`;
      ctx.lineWidth = Math.max(2, width * 0.0025);
      ctx.strokeStyle = "rgba(0,0,0,.9)";
      ctx.fillStyle = "#ffffff";
      ctx.strokeText(caption, width / 2, height * 0.87, width * 0.88);
      ctx.fillText(caption, width / 2, height * 0.87, width * 0.88);
      ctx.restore();
    }
  }

  async function exportVideo() {
    if (!files.length || busy) return;
    if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) {
      setStatus("La exportación animada necesita Chrome o Edge actualizado.");
      return;
    }
    setBusy(true);
    setProgress(0);
    setStatus("Preparando imágenes y creando escenas...");
    let images;
    try {
      images = await Promise.all(urls.map(url => new Promise((resolve, reject) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = () => reject(new Error("No se pudo abrir una de las imágenes."));
        image.src = url;
      })));
    } catch (error) {
      setStatus(error.message);
      setBusy(false);
      return;
    }
    const canvas = canvasRef.current || document.createElement("canvas");
    const portrait = format === "9:16";
    canvas.width = portrait ? 1080 : 1920;
    canvas.height = portrait ? 1920 : 1080;
    const ctx = canvas.getContext("2d");
    const stream = canvas.captureStream(30);
    const mime = MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
      ? "video/webm;codecs=vp9" : "video/webm";
    let recorder;
    let raf = 0;
    let audioContext;
    let musicElement;
    let musicUrl;
    try {
      if (audioFile) {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
        await audioContext.resume();
        musicUrl = URL.createObjectURL(audioFile);
        musicElement = new Audio(musicUrl);
        musicElement.loop = true;
        musicElement.preload = "auto";
        const source = audioContext.createMediaElementSource(musicElement);
        const gain = audioContext.createGain();
        gain.gain.value = audioVolume / 100;
        const destination = audioContext.createMediaStreamDestination();
        source.connect(gain);
        gain.connect(destination);
        destination.stream.getAudioTracks().forEach(track => stream.addTrack(track));
        await musicElement.play();
      }
      recorder = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 20000000, audioBitsPerSecond: 320000 });
      const chunks = [];
      const finished = new Promise((resolve, reject) => {
        recorder.ondataavailable = event => { if (event.data.size) chunks.push(event.data); };
        recorder.onstop = resolve;
        recorder.onerror = () => reject(new Error("El navegador detuvo la exportación."));
      });
      const total = files.length * seconds;
      const started = performance.now();
      recorder.start(250);
      const render = now => {
        const elapsed = Math.min(total, (now - started) / 1000);
        drawFrame(ctx, images, canvas.width, canvas.height, Math.min(elapsed, total - 0.001));
        setProgress(Math.min(99, Math.round(elapsed / total * 100)));
        if (elapsed >= total) {
          recorder.stop();
          return;
        }
        raf = requestAnimationFrame(render);
      };
      raf = requestAnimationFrame(render);
      await finished;
      const blob = new Blob(chunks, { type: "video/webm" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `ai-shorts-animado-${Date.now()}.webm`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 3000);
      setProgress(100);
      setStatus(`¡Video animado creado en ${canvas.width}×${canvas.height}, 30 fps y hasta 20 Mbps! ${files.length} escenas · ${formatTime(total)} · WebM.`);
    } catch (error) {
      if (recorder && recorder.state !== "inactive") recorder.stop();
      setStatus(`No se pudo exportar: ${error.message}`);
    } finally {
      cancelAnimationFrame(raf);
      if (musicElement) musicElement.pause();
      if (audioContext && audioContext.state !== "closed") await audioContext.close();
      if (musicUrl) URL.revokeObjectURL(musicUrl);
      stream.getTracks().forEach(track => track.stop());
      setBusy(false);
    }
  }

  return (
    <section className="scene-maker panel" id="scene-maker">
      <div className="panel-heading"><div><span className="step">04</span><h2>Creador de videos animados</h2></div><span className="muted">Imágenes → video</span></div>
      <p className="scene-intro">Convierte una colección de fotos o ilustraciones en un video con movimiento de cámara, transiciones y títulos animados. Todo se procesa en tu navegador.</p>
      <div className="scene-layout">
        <div className="scene-upload">
          <label className="scene-drop">
            <span className="scene-upload-icon">＋</span><strong>Añadir imágenes</strong><small>JPG, PNG o WebP · hasta 20 imágenes</small>
            <input type="file" accept="image/*" multiple onChange={event => addFiles(event.target.files)} />
          </label>
          {files.length > 0 && <div className="scene-thumbs">{urls.map((url, index) => <div className={previewIndex === index ? "scene-thumb selected" : "scene-thumb"} key={url}><button type="button" onClick={() => setPreviewIndex(index)}><img src={url} alt={`Escena ${index + 1}`} /><span>{index + 1}</span></button><button className="remove-scene" type="button" aria-label={`Eliminar escena ${index + 1}`} onClick={() => { setFiles(current => current.filter((_, i) => i !== index)); setPreviewIndex(0); }}>×</button></div>)}</div>}
        </div>
        <div className="scene-controls">
          <label className="scene-label">TÍTULO PRINCIPAL</label><input className="text-field" value={title} onChange={event => setTitle(event.target.value)} maxLength={70} />
          <label className="scene-label">SUBTÍTULO</label><input className="text-field" value={caption} onChange={event => setCaption(event.target.value)} maxLength={100} />
          <div className="scene-audio-box"><label className="scene-label">MÚSICA DE FONDO</label><input type="file" accept="audio/*" onChange={event => { const next = event.target.files?.[0]; if (next) { setAudioFile(next); setStatus("Música lista. Se mezclará en el video exportado."); } }} /><div className="scene-audio-row"><span>{audioFile ? audioFile.name : "Sin pista de audio"}</span><button type="button" className="remove-audio" disabled={!audioFile || busy} onClick={() => setAudioFile(null)}>Quitar</button></div>{audioFile && <><label className="scene-label">VOLUMEN · {audioVolume}%</label><input type="range" min="0" max="100" value={audioVolume} onChange={event => setAudioVolume(Number(event.target.value))} /></>}</div>
          <div className="scene-control-grid">
            <div><label className="scene-label">MOVIMIENTO</label><select value={motion} onChange={event => setMotion(event.target.value)}><option value="kenburns">Zoom cinematográfico</option><option value="pan">Paneo lateral</option><option value="pulse">Zoom suave</option><option value="none">Imagen fija</option></select></div>
            <div><label className="scene-label">TRANSICIÓN</label><select value={transition} onChange={event => setTransition(event.target.value)}><option value="crossfade">Fundido cruzado</option><option value="slide">Deslizamiento</option><option value="cut">Corte directo</option></select></div>
            <div><label className="scene-label">SEGUNDOS POR IMAGEN · {seconds}s</label><input type="range" min="2" max="8" value={seconds} onChange={event => setSeconds(Number(event.target.value))} /></div>
            <div><label className="scene-label">FORMATO</label><select value={format} onChange={event => setFormat(event.target.value)}><option value="9:16">Vertical 9:16</option><option value="16:9">Horizontal 16:9</option></select></div>
          </div>
          <div className="scene-summary">{files.length} escenas · duración estimada {formatTime(files.length * seconds)}</div>
          <button className="export-button" disabled={!files.length || busy} onClick={exportVideo}>{busy ? "Creando video animado..." : "✦ Crear y exportar video animado"}</button>
          <div className="progress-track"><div style={{ width: `${progress}%` }} /></div><p className="status" role="status">{status}</p>
        </div>
      </div>
      <canvas ref={canvasRef} className="scene-render-canvas" aria-hidden="true" />
    </section>
  );
}
