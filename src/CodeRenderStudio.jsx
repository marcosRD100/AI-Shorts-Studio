import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import "./code-render-studio.css";

const W = 1080;
const H = 1920;

function makeCharacter() {
  const group = new THREE.Group();
  const mat = (color, roughness = 0.65, metalness = 0.05) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
  const dark = mat("#18253a", 0.42, 0.25);
  const light = mat("#e6b78d");
  const accent = mat("#f4b942", 0.35, 0.2);
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.15, 0.48), dark);
  body.position.y = 1.85;
  group.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.36, 24, 18), light);
  head.position.y = 2.72;
  group.add(head);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.37, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.48), dark);
  hair.position.y = 2.84;
  group.add(hair);
  const eyeMat = new THREE.MeshStandardMaterial({ color: "#152033", emissive: "#18243b" });
  [-0.13, 0.13].forEach(x => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), eyeMat);
    eye.position.set(x, 2.73, 0.315);
    group.add(eye);
  });
  const limbs = [];
  [-0.28, 0.28].forEach((x, i) => {
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.65, 4, 8), dark);
    arm.position.set(x * 1.8, 1.9, 0);
    arm.rotation.z = x < 0 ? -0.12 : 0.12;
    group.add(arm);
    limbs.push(arm);
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.62, 4, 8), i ? dark : accent);
    leg.position.set(x, 0.68, 0);
    group.add(leg);
    limbs.push(leg);
  });
  const badge = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.2, 0.035), accent);
  badge.position.set(0, 2.05, 0.25);
  group.add(badge);
  group.userData.limbs = limbs;
  return group;
}

function makeCity(scene) {
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(100, 100), new THREE.MeshStandardMaterial({ color: "#111a2b", roughness: 0.9 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.08;
  scene.add(ground);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(9, 90), new THREE.MeshStandardMaterial({ color: "#20283a", roughness: 0.95 }));
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, -0.055, -20);
  scene.add(road);
  const lineMat = new THREE.MeshBasicMaterial({ color: "#f5c75e" });
  for (let z = -55; z < 20; z += 7) {
    const line = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 3), lineMat);
    line.rotation.x = -Math.PI / 2;
    line.position.set(0, -0.035, z);
    scene.add(line);
  }
  const colors = ["#273750", "#34435d", "#25344d", "#3b3c5b", "#263d4b"];
  for (let i = 0; i < 42; i++) {
    const side = i % 2 ? 1 : -1;
    const row = Math.floor(i / 2);
    const height = 4 + ((i * 7) % 13);
    const width = 2.5 + ((i * 3) % 3);
    const depth = 3 + ((i * 5) % 4);
    const building = new THREE.Mesh(
      new THREE.BoxGeometry(width, height, depth),
      new THREE.MeshStandardMaterial({ color: colors[i % colors.length], roughness: 0.8, metalness: 0.12 })
    );
    building.position.set(side * (7 + (row % 3) * 4), height / 2 - 0.05, -row * 4 - 3);
    scene.add(building);
    const windowMat = new THREE.MeshBasicMaterial({ color: i % 3 ? "#f2c879" : "#76d7e8" });
    for (let y = 1.3; y < height - 0.5; y += 1.8) {
      for (let x = -width / 2 + 0.45; x < width / 2; x += 0.8) {
        const windowMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.42), windowMat);
        windowMesh.position.set(building.position.x + x, y, building.position.z + depth / 2 + 0.012);
        scene.add(windowMesh);
      }
    }
  }
}

function draw2D(ctx, t, width, height, title) {
  const w = width, h = height;
  const horizon = h * 0.57;
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, "#111c42");
  sky.addColorStop(0.55, "#6b3975");
  sky.addColorStop(1, "#f5a35b");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#1a2035";
  for (let i = 0; i < 13; i++) {
    const x = (i * 103 + 15) % w;
    const bh = 170 + (i * 71) % 360;
    ctx.fillRect(x, horizon - bh, 58 + (i % 3) * 24, bh);
    ctx.fillStyle = "#f8ca7a";
    for (let yy = horizon - bh + 28; yy < horizon - 18; yy += 45) {
      ctx.fillRect(x + 12, yy, 9, 15);
      ctx.fillRect(x + 34, yy, 9, 15);
    }
    ctx.fillStyle = "#1a2035";
  }
  ctx.fillStyle = "#22283b";
  ctx.fillRect(0, horizon, w, h - horizon);
  ctx.fillStyle = "#f1c36d";
  ctx.fillRect(w * 0.49, horizon, 12, h - horizon);
  const walk = Math.sin(t * 7) * 55;
  const cx = w * 0.5 + Math.sin(t * 0.7) * 35;
  ctx.save();
  ctx.translate(cx, h * 0.75);
  ctx.fillStyle = "#f0bd96";
  ctx.beginPath(); ctx.arc(0, -250, 82, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#17243c";
  ctx.beginPath(); ctx.arc(0, -278, 84, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillRect(-95, -160, 190, 215);
  ctx.strokeStyle = "#17243c"; ctx.lineWidth = 52; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-55, 35); ctx.lineTo(-65 + walk, 190); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(55, 35); ctx.lineTo(65 - walk, 190); ctx.stroke();
  ctx.strokeStyle = "#f0bd96"; ctx.lineWidth = 35;
  ctx.beginPath(); ctx.moveTo(-85, -130); ctx.lineTo(-110 - walk * 0.35, 5); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(85, -130); ctx.lineTo(110 + walk * 0.35, 5); ctx.stroke();
  ctx.restore();
  ctx.fillStyle = "rgba(7,10,20,.55)";
  ctx.fillRect(45, h - 265, w - 90, 125);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 54px Arial";
  ctx.textAlign = "center";
  ctx.fillText(title || "UNA NUEVA AVENTURA", w / 2, h - 188, w - 140);
  ctx.font = "34px Arial";
  ctx.fillStyle = "#f7d68b";
  ctx.fillText(t < 6 ? "La ciudad nunca duerme..." : t < 13 ? "Cada paso cuenta." : "El futuro comienza hoy.", w / 2, h - 95, w - 120);
}

export default function CodeRenderStudio() {
  const [mode, setMode] = useState("3D");
  const [duration, setDuration] = useState(12);
  const [format, setFormat] = useState("9:16");
  const [title, setTitle] = useState("UNA NUEVA AVENTURA");
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("Elige 2D o 3D y genera tu primera escena mediante código.");
  const previewRef = useRef(null);
  const stopRef = useRef(false);

  useEffect(() => () => { stopRef.current = true; }, []);

  async function renderVideo() {
    if (busy) return;
    if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) {
      setStatus("Necesitas Chrome o Edge actualizado para grabar el render.");
      return;
    }
    setBusy(true);
    stopRef.current = false;
    setProgress(0);
    setStatus("Preparando escena y motor de renderizado...");
    const width = format === "9:16" ? W : 1920;
    const height = format === "9:16" ? H : 1080;
    const output = document.createElement("canvas");
    output.width = width; output.height = height;
    const out = output.getContext("2d", { alpha: false });
    let renderer, scene, camera, character;
    try {
      if (mode === "3D") {
        const glCanvas = document.createElement("canvas");
        renderer = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: true, powerPreference: "high-performance" });
        renderer.setSize(width, height, false);
        renderer.setPixelRatio(1);
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        scene = new THREE.Scene();
        scene.background = new THREE.Color("#10182e");
        scene.fog = new THREE.Fog("#18233b", 22, 85);
        camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 150);
        camera.position.set(0, 4.6, 10.5);
        camera.lookAt(0, 1.4, -7);
        scene.add(new THREE.HemisphereLight("#b8d9ff", "#253047", 2.1));
        const key = new THREE.DirectionalLight("#ffe1b0", 3.2);
        key.position.set(-6, 12, 8);
        key.castShadow = true;
        scene.add(key);
        const rim = new THREE.PointLight("#6b8cff", 55, 35);
        rim.position.set(5, 5, -8);
        scene.add(rim);
        makeCity(scene);
        character = makeCharacter();
        character.position.set(0, 0, 1.4);
        scene.add(character);
        const moon = new THREE.Mesh(new THREE.SphereGeometry(2.2, 24, 20), new THREE.MeshBasicMaterial({ color: "#e6a8b9" }));
        moon.position.set(-13, 16, -38);
        scene.add(moon);
      }
      const stream = output.captureStream(30);
      const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
        ? "video/webm;codecs=vp9" : "video/webm";
      const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 18000000 });
      const chunks = [];
      recorder.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
      const done = new Promise((resolve, reject) => {
        recorder.onstop = resolve;
        recorder.onerror = () => reject(new Error("El navegador detuvo la grabación."));
      });
      const preview = previewRef.current;
      if (preview) {
        preview.width = width; preview.height = height;
        const pctx = preview.getContext("2d");
        pctx.fillStyle = "#10182e"; pctx.fillRect(0, 0, width, height);
      }
      const totalFrames = duration * 30;
      recorder.start(250);
      for (let frame = 0; frame < totalFrames && !stopRef.current; frame++) {
        const t = frame / 30;
        if (mode === "3D") {
          character.position.x = Math.sin(t * 0.7) * 0.55;
          character.position.z = 1.4 - Math.min(t * 0.9, 8);
          character.position.y = Math.abs(Math.sin(t * 7)) * 0.055;
          character.rotation.y = Math.sin(t * 0.45) * 0.12;
          character.userData.limbs.forEach((limb, i) => {
            limb.rotation.x = Math.sin(t * 7 + (i % 2) * Math.PI) * 0.42;
          });
          camera.position.x = Math.sin(t * 0.22) * 1.2;
          camera.position.z = 10.5 - Math.min(t * 0.12, 1.5);
          camera.lookAt(0, 1.4, -7);
          renderer.render(scene, camera);
          out.drawImage(renderer.domElement, 0, 0, width, height);
        } else {
          draw2D(out, t, width, height, title);
        }
        out.fillStyle = "rgba(5,8,18,.72)";
        out.fillRect(width * 0.055, height * 0.865, width * 0.89, height * 0.075);
        out.fillStyle = "#ffffff";
        out.textAlign = "center";
        out.font = "bold " + Math.round(width * 0.034) + "px Arial";
        const line = t < duration / 3 ? "La ciudad nunca duerme..." : t < duration * 0.72 ? "Cada paso cuenta." : "El futuro comienza hoy.";
        out.fillText(line, width / 2, height * 0.91, width * 0.82);
        if (previewRef.current) previewRef.current.getContext("2d").drawImage(output, 0, 0, previewRef.current.width, previewRef.current.height);
        setProgress(Math.round(((frame + 1) / totalFrames) * 100));
        await new Promise(resolve => setTimeout(resolve, 1000 / 30));
      }
      recorder.stop();
      await done;
      stream.getTracks().forEach(track => track.stop());
      if (stopRef.current) throw new Error("Renderizado cancelado.");
      const blob = new Blob(chunks, { type: "video/webm" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; a.download = "ai-shorts-code-render-" + mode.toLowerCase() + ".webm"; a.click();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      setStatus("Render completado: " + width + "×" + height + ", 30 fps. Archivo WebM descargado. Este motor usa escenas procedurales, no modelos generados por IA.");
    } catch (error) {
      setStatus("No se pudo completar el render: " + (error.message || "error desconocido"));
    } finally {
      if (renderer) renderer.dispose();
      setBusy(false);
    }
  }

  function cancelRender() { stopRef.current = true; setStatus("Cancelando el renderizado..."); }

  return (
    <section className="code-render-studio panel">
      <div className="panel-heading">
        <div><span className="step">04</span><h2>Generador de animación por código</h2></div>
        <span className="code-render-tag">2D + 3D</span>
      </div>
      <p className="code-render-intro">Construye una escena con geometría, luces, cámara y movimiento programado. Renderiza los fotogramas en tu navegador y exporta un video.</p>
      <div className="code-render-grid">
        <div className="code-render-controls">
          <label>TIPO DE ANIMACIÓN</label>
          <div className="code-render-toggle">
            <button className={mode === "3D" ? "active" : ""} onClick={() => setMode("3D")} disabled={busy}>Escena 3D</button>
            <button className={mode === "2D" ? "active" : ""} onClick={() => setMode("2D")} disabled={busy}>Animación 2D</button>
          </div>
          <label>TÍTULO DEL CORTO</label>
          <input value={title} onChange={e => setTitle(e.target.value)} maxLength={48} disabled={busy} />
          <label>DURACIÓN</label>
          <select value={duration} onChange={e => setDuration(Number(e.target.value))} disabled={busy}>
            <option value={6}>6 segundos · prueba rápida</option>
            <option value={12}>12 segundos</option>
            <option value={20}>20 segundos</option>
          </select>
          <label>FORMATO</label>
          <select value={format} onChange={e => setFormat(e.target.value)} disabled={busy}>
            <option value="9:16">9:16 · Vertical</option>
            <option value="16:9">16:9 · Horizontal</option>
          </select>
          <button className="code-render-button" onClick={renderVideo} disabled={busy}>{busy ? "Renderizando..." : "✦ Crear y renderizar video"}</button>
          {busy && <button className="code-render-cancel" onClick={cancelRender}>Cancelar render</button>}
          <div className="code-render-progress"><span style={{ width: progress + "%" }} /></div>
          <p className="code-render-status" role="status">{status}</p>
        </div>
        <div className="code-render-preview">
          <canvas ref={previewRef} width="270" height="480" />
          <span>Vista previa del render</span>
        </div>
      </div>
      <p className="code-render-note">Limitaciones de esta primera versión: crea personajes y escenarios con formas 3D programadas; todavía no genera personajes detallados desde texto, voces, sincronización labial ni escenas fotorrealistas. El render usa la GPU y memoria de tu dispositivo.</p>
    </section>
  );
}
