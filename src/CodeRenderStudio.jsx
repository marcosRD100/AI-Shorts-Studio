import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { getWalkPose, getCameraSmoothingAlpha, getFrameWaitMs, getRenderQualityProfile } from "./animation-motion.js";
import "./code-render-studio.css";

const W = 1080;
const H = 1920;

function getDeviceQualityProfile() {
  return getRenderQualityProfile({
    deviceMemory: typeof navigator !== "undefined" ? navigator.deviceMemory : undefined,
    hardwareConcurrency: typeof navigator !== "undefined" ? navigator.hardwareConcurrency : undefined
  });
}

function makeCharacter() {
  const group = new THREE.Group();
  const mat = (color, roughness = 0.65, metalness = 0.05) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
  const dark = mat("#18253a", 0.42, 0.25);
  const skin = mat("#e6b78d");
  const accent = mat("#f4b942", 0.35, 0.2);
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.15, 0.48), dark);
  torso.position.y = 1.85;
  group.add(torso);
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 2.43, 0);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.36, 24, 18), skin);
  head.position.y = 0.29;
  headPivot.add(head);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.37, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.48), dark);
  hair.position.y = 0.39;
  headPivot.add(hair);
  const eyeMat = new THREE.MeshStandardMaterial({ color: "#152033", emissive: "#18243b" });
  [-0.13, 0.13].forEach(x => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), eyeMat);
    eye.position.set(x, 0.28, 0.315);
    headPivot.add(eye);
  });
  group.add(headPivot);
  const arms = [];
  const legs = [];
  for (const side of [-1, 1]) {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.5, 2.28, 0);
    const upperArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.105, 0.48, 4, 10), dark);
    upperArm.position.y = -0.3;
    shoulder.add(upperArm);
    const elbow = new THREE.Group();
    elbow.position.y = -0.59;
    const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.42, 4, 10), dark);
    forearm.position.y = -0.27;
    elbow.add(forearm);
    shoulder.add(elbow);
    group.add(shoulder);
    arms.push({ shoulder, elbow });
    const hip = new THREE.Group();
    hip.position.set(side * 0.27, 1.23, 0);
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.43, 4, 10), side < 0 ? accent : dark);
    thigh.position.y = -0.29;
    hip.add(thigh);
    const knee = new THREE.Group();
    knee.position.y = -0.58;
    const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.105, 0.42, 4, 10), dark);
    shin.position.y = -0.27;
    knee.add(shin);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.12, 0.38), dark);
    foot.position.set(0, -0.55, 0.09);
    knee.add(foot);
    hip.add(knee);
    group.add(hip);
    legs.push({ hip, knee });
  }
  const badge = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.2, 0.035), accent);
  badge.position.set(0, 2.05, 0.25);
  group.add(badge);
  group.userData.rig = { torso, headPivot, arms, legs };
  return group;
}

function makeCity(scene) {
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(100, 100), new THREE.MeshStandardMaterial({ color: "#111a2b", roughness: 0.9 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.08;
  ground.receiveShadow = true;
  scene.add(ground);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(9, 90), new THREE.MeshStandardMaterial({ color: "#20283a", roughness: 0.95 }));
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, -0.055, -20);
  road.receiveShadow = true;
  scene.add(road);
  const sidewalkMat = new THREE.MeshStandardMaterial({ color: "#626b78", roughness: 0.94 });
  const curbMat = new THREE.MeshStandardMaterial({ color: "#aab2bd", roughness: 0.82 });
  for (const side of [-1, 1]) {
    const sidewalk = new THREE.Mesh(new THREE.PlaneGeometry(2.25, 90), sidewalkMat);
    sidewalk.rotation.x = -Math.PI / 2;
    sidewalk.position.set(side * 5.55, -0.035, -20);
    sidewalk.receiveShadow = true;
    scene.add(sidewalk);
    const curb = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 90), curbMat);
    curb.position.set(side * 4.48, 0.035, -20);
    curb.castShadow = true;
    curb.receiveShadow = true;
    scene.add(curb);
  }
  const edgeMat = new THREE.MeshBasicMaterial({ color: "#d6dce5" });
  for (const side of [-1, 1]) {
    const edge = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 84), edgeMat);
    edge.rotation.x = -Math.PI / 2;
    edge.position.set(side * 4.05, -0.028, -20);
    scene.add(edge);
  }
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
    building.castShadow = true;
    building.receiveShadow = true;
    scene.add(building);
    const windowMat = new THREE.MeshBasicMaterial({ color: i % 3 ? "#f2c879" : "#76d7e8" });
    for (let y = 1.3; y < height - 0.5; y += 1.8) {
      for (let zOffset = -depth / 2 + 0.45; zOffset < depth / 2 - 0.2; zOffset += 0.8) {
        const windowMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.42), windowMat);
        windowMesh.position.set(building.position.x - side * (width / 2 + 0.014), y, building.position.z + zOffset);
        windowMesh.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2;
        windowMesh.castShadow = false;
        scene.add(windowMesh);
      }
    }
  }
  const poleMat = new THREE.MeshStandardMaterial({ color: "#263448", metalness: 0.72, roughness: 0.38 });
  const lampMat = new THREE.MeshStandardMaterial({ color: "#ffe2a3", emissive: "#ffb85c", emissiveIntensity: 2.8, roughness: 0.25 });
  for (const z of [-12, -31, -50]) {
    for (const side of [-1, 1]) {
      const x = side * 5.4;
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.11, 5.2, 10), poleMat);
      pole.position.set(x, 2.6, z); pole.castShadow = true; scene.add(pole);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.09, 0.1), poleMat);
      arm.position.set(x - side * 0.38, 5.12, z); arm.castShadow = true; scene.add(arm);
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 0.32), lampMat);
      lamp.position.set(x - side * 0.78, 5.02, z); scene.add(lamp);
      const glow = new THREE.PointLight("#ffcf86", 18, 15, 2);
      glow.position.set(x - side * 0.78, 4.85, z); scene.add(glow);
    }
  }
}


function makeTaxi() {
  const car = new THREE.Group();
  const paint = new THREE.MeshStandardMaterial({ color: "#f2c52e", roughness: 0.38, metalness: 0.22 });
  const glass = new THREE.MeshStandardMaterial({ color: "#6fa7c8", roughness: 0.18, metalness: 0.12, transparent: true, opacity: 0.78 });
  const rubber = new THREE.MeshStandardMaterial({ color: "#101318", roughness: 0.94 });
  const rim = new THREE.MeshStandardMaterial({ color: "#b8c3cf", metalness: 0.72, roughness: 0.3 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.68, 4.25), paint);
  body.position.y = 0.78; body.castShadow = true; car.add(body);
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.88, 2.25), glass);
  cabin.position.set(0, 1.48, -0.22); cabin.castShadow = true; car.add(cabin);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.12, 2.3), paint);
  roof.position.set(0, 1.94, -0.22); car.add(roof);
  const sign = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.24, 0.36), paint);
  sign.position.set(0, 2.14, -0.18); car.add(sign);
  const signCanvas = document.createElement("canvas");
  signCanvas.width = 256; signCanvas.height = 96;
  const signCtx = signCanvas.getContext("2d");
  signCtx.fillStyle = "#f2c52e"; signCtx.fillRect(0, 0, 256, 96);
  signCtx.fillStyle = "#172334"; signCtx.font = "bold 62px Arial";
  signCtx.textAlign = "center"; signCtx.textBaseline = "middle"; signCtx.fillText("TAXI", 128, 50);
  const signTexture = new THREE.CanvasTexture(signCanvas);
  const signFace = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.2), new THREE.MeshBasicMaterial({ map: signTexture }));
  signFace.position.set(0, 2.145, 0.005); car.add(signFace);
  const wheels = [];
  for (const x of [-1.08, 1.08]) {
    for (const z of [-1.35, 1.35]) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.43, 0.43, 0.22, 24), rubber);
      wheel.rotation.z = Math.PI / 2; wheel.position.set(x, 0.43, z); wheel.castShadow = true; car.add(wheel);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.235, 20), rim);
      hub.rotation.z = Math.PI / 2; hub.position.set(x * 1.006, 0.43, z); car.add(hub);
      wheels.push(wheel);
    }
  }
  for (const x of [-0.72, 0.72]) {
    const headlight = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.2, 0.06), new THREE.MeshBasicMaterial({ color: "#fff2bd" }));
    headlight.position.set(x, 0.9, 2.16); car.add(headlight);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.18, 0.06), new THREE.MeshBasicMaterial({ color: "#e84d4d" }));
    tail.position.set(x, 0.9, -2.16); car.add(tail);
  }
  car.userData.wheels = wheels;
  return car;
}

function drawTaxi(ctx, t, width, height) {
  const x = width * (0.5 + Math.sin(t * 0.42) * 0.12);
  const y = height * 0.66;
  const scale = width * 0.00062;
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = "rgba(0,0,0,.35)";
  ctx.beginPath(); ctx.ellipse(0, 180, 300, 42, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#f2c52e";
  ctx.beginPath(); ctx.roundRect(-290, -35, 580, 190, 38); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-165, -35); ctx.lineTo(-105, -145); ctx.lineTo(120, -145); ctx.lineTo(205, -35); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#75a9c7";
  ctx.beginPath(); ctx.moveTo(-125, -48); ctx.lineTo(-82, -125); ctx.lineTo(-5, -125); ctx.lineTo(-5, -48); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(12, -125); ctx.lineTo(110, -125); ctx.lineTo(170, -48); ctx.lineTo(12, -48); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#172334"; ctx.font = "bold 24px Arial"; ctx.textAlign = "center"; ctx.fillRect(-45, -200, 90, 32);
  ctx.fillStyle = "#f2c52e"; ctx.fillRect(-40, -196, 80, 24);
  ctx.fillStyle = "#172334"; ctx.fillText("TAXI", 0, -177);
  ctx.fillStyle = "#fff2bd"; ctx.fillRect(245, 5, 36, 48);
  ctx.fillStyle = "#e84d4d"; ctx.fillRect(-280, 5, 30, 48);
  for (const wheelX of [-185, 185]) {
    ctx.fillStyle = "#11151c"; ctx.beginPath(); ctx.arc(wheelX, 145, 58, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#aeb8c3"; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(wheelX, 145, 27, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
}

function draw2D(ctx, t, width, height, title, sceneType) {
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
  if (sceneType === "taxi") drawTaxi(ctx, t, w, h);
  const walk = Math.sin(t * 7) * 55;
  const cx = w * 0.5 + Math.sin(t * 0.7) * 35;
  if (sceneType !== "taxi") {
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
}

export default function CodeRenderStudio() {
  const [mode, setMode] = useState("3D");
  const [sceneType, setSceneType] = useState("city");
  const [duration, setDuration] = useState(12);
  const [format, setFormat] = useState("9:16");
  const [title, setTitle] = useState("UNA NUEVA AVENTURA");
  const [dialogue, setDialogue] = useState("TAXISTA: ¿A dónde vamos?  PASAJERO: A donde me espera el pasado.");
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("Elige 2D o 3D. El motor ajusta automáticamente los efectos según la memoria y CPU disponibles.");
  const previewRef = useRef(null);
  const stopRef = useRef(false);
  const qualityProfile = getDeviceQualityProfile();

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
    let renderer, scene, camera, character, taxi, stream, recorder;
    try {
      if (mode === "3D") {
        const glCanvas = document.createElement("canvas");
        renderer = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: qualityProfile.antialias, powerPreference: "default" });
        renderer.setSize(width, height, false);
        renderer.setPixelRatio(1);
        renderer.shadowMap.enabled = qualityProfile.shadows;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        renderer.shadowMap.autoUpdate = true;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.08;
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        scene = new THREE.Scene();
        scene.background = new THREE.Color("#10182e");
        scene.fog = new THREE.Fog("#18233b", 26, 92);
        camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 150);
        camera.position.set(0, 4.25, 10.8);
        camera.lookAt(0, 1.4, -7);
        scene.add(new THREE.HemisphereLight("#c4dcff", "#20283a", 1.85));
        const fill = new THREE.DirectionalLight("#8bb8ff", 0.8);
        fill.position.set(8, 7, 2);
        scene.add(fill);
        const key = new THREE.DirectionalLight("#ffe1b0", 3.2);
        key.position.set(-6, 12, 8);
        key.castShadow = qualityProfile.shadows;
        key.shadow.mapSize.set(qualityProfile.shadowMapSize, qualityProfile.shadowMapSize);
        key.shadow.camera.near = 1;
        key.shadow.camera.far = 65;
        key.shadow.bias = -0.00015;
        key.shadow.normalBias = 0.025;
        scene.add(key);
        const rim = new THREE.PointLight("#6b8cff", 38, 35);
        rim.position.set(5, 5, -8);
        scene.add(rim);
        makeCity(scene);
        if (sceneType === "taxi") {
          taxi = makeTaxi();
          taxi.position.set(0, 0, -7);
          taxi.traverse(object => {
            if (object.isMesh) { object.castShadow = true; object.receiveShadow = true; }
          });
          scene.add(taxi);
        } else {
          character = makeCharacter();
          character.position.set(0, 0, 1.4);
          character.traverse(object => {
            if (object.isMesh) { object.castShadow = true; object.receiveShadow = true; }
          });
          scene.add(character);
        }
        const moon = new THREE.Mesh(new THREE.SphereGeometry(1.8, 20, 16), new THREE.MeshBasicMaterial({ color: "#e6a8b9" }));
        moon.position.set(-13, 16, -38);
        scene.add(moon);
      }
      stream = output.captureStream(30);
      const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
        ? "video/webm;codecs=vp9" : "video/webm";
      recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: qualityProfile.videoBitsPerSecond });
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
      const cameraEase = getCameraSmoothingAlpha(1 / 30, 4);
      const cameraLookTarget = new THREE.Vector3(0, 1.4, -7);
      const cameraLookGoal = new THREE.Vector3(0, 1.4, -7);
      recorder.start(250);
      for (let frame = 0; frame < totalFrames && !stopRef.current; frame++) {
        const frameStartedAt = performance.now();
        const t = frame / 30;
        if (mode === "3D") {
          if (taxi) {
            taxi.position.x = Math.sin(t * 0.42) * 1.1;
            taxi.position.z = -7 + Math.sin(t * 0.24) * 1.8;
            taxi.userData.wheels.forEach(wheel => { wheel.rotation.x = t * 3.8; });
            const desiredCameraX = Math.sin(t * 0.18) * 0.65;
            camera.position.x += (desiredCameraX - camera.position.x) * cameraEase;
            cameraLookGoal.set(taxi.position.x * 0.25, 1.1, -6.5);
            cameraLookTarget.lerp(cameraLookGoal, cameraEase);
            camera.lookAt(cameraLookTarget);
          } else {
            character.position.x = Math.sin(t * 0.7) * 0.55;
            character.position.z = 1.4 - Math.min(t * 0.9, 8);
            const pose = getWalkPose(t);
            const rig = character.userData.rig;
            character.position.y = pose.bob;
            character.rotation.y = Math.sin(t * 0.45) * 0.08;
            rig.torso.rotation.z = pose.torsoCounterLean;
            rig.torso.rotation.x = Math.sin(t * 6.4) * 0.012;
            rig.headPivot.rotation.x = pose.headNod;
            rig.headPivot.rotation.z = -pose.pelvisSway * 0.18;
            rig.legs[0].hip.rotation.x = pose.leftStride * 0.46;
            rig.legs[1].hip.rotation.x = pose.rightStride * 0.46;
            rig.legs[0].hip.rotation.z = pose.pelvisSway;
            rig.legs[1].hip.rotation.z = pose.pelvisSway;
            rig.legs[0].knee.rotation.x = pose.leftKnee;
            rig.legs[1].knee.rotation.x = pose.rightKnee;
            rig.arms[0].shoulder.rotation.x = pose.leftArm;
            rig.arms[1].shoulder.rotation.x = pose.rightArm;
            rig.arms[0].shoulder.rotation.z = -pose.shoulderRoll;
            rig.arms[1].shoulder.rotation.z = pose.shoulderRoll;
            rig.arms[0].elbow.rotation.x = pose.leftElbow;
            rig.arms[1].elbow.rotation.x = pose.rightElbow;
            const desiredCameraX = Math.sin(t * 0.22) * 0.8;
            camera.position.x += (desiredCameraX - camera.position.x) * cameraEase;
            const desiredCameraZ = 10.5 - Math.min(t * 0.12, 1.5);
            camera.position.z += (desiredCameraZ - camera.position.z) * cameraEase;
            cameraLookGoal.set(character.position.x * 0.22, 1.4, -7);
            cameraLookTarget.lerp(cameraLookGoal, cameraEase);
            camera.lookAt(cameraLookTarget);
          }
          renderer.render(scene, camera);
          out.drawImage(renderer.domElement, 0, 0, width, height);
        } else {
          draw2D(out, t, width, height, title, sceneType);
        }
        out.fillStyle = "rgba(5,8,18,.72)";
        out.fillRect(width * 0.055, height * 0.865, width * 0.89, height * 0.075);
        out.fillStyle = "#ffffff";
        out.textAlign = "center";
        out.font = "bold " + Math.round(width * 0.034) + "px Arial";
        const line = dialogue.trim() || (t < duration / 3 ? "La ciudad nunca duerme..." : t < duration * 0.72 ? "Cada paso cuenta." : "El futuro comienza hoy.");
        out.font = "600 " + Math.round(width * 0.025) + "px Arial";
        out.fillText(line, width / 2, height * 0.91, width * 0.84);
        if (previewRef.current) previewRef.current.getContext("2d").drawImage(output, 0, 0, previewRef.current.width, previewRef.current.height);
        setProgress(Math.round(((frame + 1) / totalFrames) * 100));
        await new Promise(resolve => setTimeout(resolve, getFrameWaitMs(performance.now() - frameStartedAt, 30)));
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
      if (recorder && recorder.state !== "inactive") {
        try { recorder.stop(); } catch { /* El grabador puede haberse detenido ya. */ }
      }
      if (stream) stream.getTracks().forEach(track => track.stop());
      if (scene) {
        scene.traverse(object => {
          if (object.geometry) object.geometry.dispose();
          if (object.material) {
            const materials = Array.isArray(object.material) ? object.material : [object.material];
            materials.forEach(material => {
              Object.values(material).forEach(value => {
                if (value && value.isTexture) value.dispose();
              });
              material.dispose();
            });
          }
        });
      }
      if (renderer) {
        renderer.dispose();
        renderer.forceContextLoss();
      }
      setBusy(false);
    }
  }

  function cancelRender() { stopRef.current = true; setStatus("Cancelando el renderizado..."); }

  return (
    <section className="code-render-studio panel">
      <div className="panel-heading">
        <div><span className="step">04</span><h2>Generador de animación por código</h2></div>
        <span className="code-render-tag">2D + 3D · {qualityProfile.tier === "balanced" ? "Calidad equilibrada" : "Calidad alta"}</span>
      </div>
      <p className="code-render-intro">Construye una escena con geometría, luces, cámara y movimiento programado. Renderiza los fotogramas en tu navegador y exporta un video.</p>
      <div className="code-render-grid">
        <div className="code-render-controls">
          <label>TIPO DE ANIMACIÓN</label>
          <div className="code-render-toggle">
            <button className={mode === "3D" ? "active" : ""} onClick={() => setMode("3D")} disabled={busy}>Escena 3D</button>
            <button className={mode === "2D" ? "active" : ""} onClick={() => setMode("2D")} disabled={busy}>Animación 2D</button>
          </div>
          <label>TIPO DE ESCENA</label>
          <select value={sceneType} onChange={e => setSceneType(e.target.value)} disabled={busy}>
            <option value="city">Ciudad y personaje caminando</option>
            <option value="taxi">Taxi amarillo nocturno</option>
          </select>
          <label>TÍTULO DEL CORTO</label>
          <input value={title} onChange={e => setTitle(e.target.value)} maxLength={48} disabled={busy} />
          <label>DIÁLOGO / SUBTÍTULO EN PANTALLA</label>
          <textarea value={dialogue} onChange={e => setDialogue(e.target.value)} rows="3" maxLength={180} disabled={busy} />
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
      <p className="code-render-note">Incluye escenas procedurales de ciudad y taxi nocturno en 2D/3D, con texto de diálogo/subtítulo editable. El texto es visual: todavía no genera voces habladas, actuación facial, sincronización labial ni escenas fotorrealistas. El motor adapta antialiasing, sombras y bitrate a las capacidades detectadas del dispositivo para reducir bloqueos en equipos modestos. La resolución de salida se mantiene en Full HD.</p>
    </section>
  );
}
