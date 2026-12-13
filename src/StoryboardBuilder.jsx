import { useEffect, useMemo, useRef, useState } from "react";
import "./storyboard-builder.css";
import { localApiFetch } from "./runtime.js";
import { buildCinematicScenePrompt, buildLtxScenePrompt } from "./video-prompt-engine.js";

const initialScene = (id = 1) => ({ id, title: "Escena 1", setting: "Una ciudad futurista al atardecer", action: "El personaje principal entra en escena y mira a cámara", dialogue: "¿Estás listo para descubrir lo que viene?", speaker: "Narrador", camera: "Plano medio con acercamiento suave", transition: "Corte dinámico", seconds: 8 });
const styles = [
  "Anime", "Cartoon clásico", "Caricatura moderna", "Plastilina (Claymation)", "Stop motion",
  "Pixel art", "Voxel art", "Low poly", "Bloques de juguete", "2D dibujado a mano",
  "2D digital", "3D cinematográfico", "3D estilizado", "Realista", "Cel shading",
  "Cómic", "Manga en blanco y negro", "Vector plano", "Motion graphics", "Infografía animada",
  "Cuento ilustrado", "Acuarela", "Pintura al óleo", "Papel recortado", "Títeres y marionetas",
  "Rotoscopia", "Siluetas", "2.5D parallax", "Isométrico", "Neón futurista",
  "Fantasía pictórica", "Retro 8-bit", "Retro 16-bit", "Chalkboard", "Tipografía cinética"
];
const styleGuides = {
  "Anime": "Animación 2D estilo anime: diseño original, expresiones claras, líneas limpias, fondos detallados, poses dinámicas y continuidad de personajes.",
  "Cartoon clásico": "Cartoon clásico dibujado: siluetas legibles, timing elástico, expresiones exageradas, contornos expresivos y movimiento fluido.",
  "Caricatura moderna": "Caricatura moderna: formas simplificadas, actuación facial expresiva, colores vivos y movimientos ágiles.",
  "Plastilina (Claymation)": "Stop-motion de plastilina: huellas sutiles, materiales moldeados a mano, formas suaves y poses sucesivas deliberadas.",
  "Stop motion": "Animación stop-motion artesanal: objetos físicos, pequeñas variaciones entre fotogramas, iluminación constante y movimiento cuadro a cuadro.",
  "Pixel art": "Pixel art auténtico: cuadrícula visible, paleta limitada, siluetas legibles, sombreado por bloques y sprites consistentes.",
  "Voxel art": "Mundo voxel tridimensional construido con cubos, geometría modular, materiales sencillos y movimiento 3D coherente.",
  "Low poly": "3D low-poly con geometría facetada, pocos polígonos, texturas simples, sombras limpias y composición clara.",
  "Bloques de juguete": "Mundo original construido con bloques encajables, superficies plásticas, personajes articulados y movimiento stop-motion o 3D.",
  "2D dibujado a mano": "Animación 2D tradicional dibujada a mano, líneas orgánicas, variación natural de trazos y movimiento cuadro a cuadro.",
  "2D digital": "Animación 2D digital con capas, rigging o dibujo cuadro a cuadro, fondos separados y movimientos consistentes.",
  "3D cinematográfico": "Animación 3D cinematográfica con modelos volumétricos, materiales detallados, iluminación cuidada, profundidad y cámara suave.",
  "3D estilizado": "Animación 3D estilizada con proporciones artísticas, materiales suaves, iluminación expresiva y actuación corporal clara.",
  "Realista": "Video de apariencia realista y cinematográfica, movimiento natural, iluminación física y continuidad visual entre planos.",
  "Cel shading": "3D o 2D con sombreado por bandas, contornos definidos y apariencia de ilustración animada.",
  "Cómic": "Cómic animado original: tinta marcada, viñetas, tramas, colores contrastados y transiciones entre paneles.",
  "Manga en blanco y negro": "Estética manga monocromática original, tramas, líneas de velocidad, contraste de tinta y composición expresiva.",
  "Vector plano": "Ilustración vectorial plana, formas geométricas limpias, colores sólidos, contornos uniformes y sombras sencillas.",
  "Motion graphics": "Motion graphics 2D/2.5D con formas, iconos, tipografía animada y transiciones sincronizadas con el ritmo.",
  "Infografía animada": "Infografía en movimiento con diagramas legibles, iconos consistentes, jerarquía visual y transiciones claras.",
  "Cuento ilustrado": "Libro ilustrado animado, fondos pictóricos, textura de papel, composición narrativa y movimientos suaves.",
  "Acuarela": "Ilustración de acuarela con pigmentos translúcidos, bordes suaves, textura de papel y animación delicada.",
  "Pintura al óleo": "Apariencia de pintura al óleo con pinceladas visibles, capas de color, luz pictórica y movimiento cinematográfico moderado.",
  "Papel recortado": "Animación de recortes de papel en capas, bordes visibles, sombras entre planos y movimiento articulado artesanal.",
  "Títeres y marionetas": "Personajes tipo títere o marioneta, articulaciones visibles de forma estilizada, gestos claros y actuación teatral.",
  "Rotoscopia": "Animación basada en movimiento de referencia real, contornos ilustrados y transiciones suaves; personajes originales.",
  "Siluetas": "Animación de siluetas con formas oscuras legibles, fondos atmosféricos, contraluz y movimiento expresivo.",
  "2.5D parallax": "Escena 2.5D con capas de profundidad, desplazamiento parallax, cámara controlada y elementos separados en planos.",
  "Isométrico": "Mundo isométrico con perspectiva axonométrica constante, arquitectura modular, personajes pequeños y desplazamiento ordenado.",
  "Neón futurista": "Estética futurista con luces neón, reflejos, arquitectura tecnológica, contraste cromático y movimiento de cámara fluido.",
  "Fantasía pictórica": "Animación de fantasía con escenarios pintados, atmósfera envolvente, partículas sutiles y personajes originales.",
  "Retro 8-bit": "Estética de videojuegos 8-bit, resolución visual baja, paleta muy limitada y animación sprite sencilla.",
  "Retro 16-bit": "Estética 16-bit con sprites detallados, paleta retro, fondos por capas y animación de videojuego clásico.",
  "Chalkboard": "Dibujos tipo pizarra con trazos de tiza, textura mate, elementos que aparecen como dibujados y alto contraste.",
  "Tipografía cinética": "Tipografía cinética con palabras animadas, escalas, ritmo, composición tipográfica y sincronía con la narración."
};
const looks = ["Vertical 9:16", "Horizontal 16:9", "Cuadrado 1:1"];
const newCharacter = (id = 1) => ({ id, name: "Personaje " + id, appearance: "Describe aquí su rostro, ropa, colores y rasgos que no deben cambiar.", personality: "Curioso y valiente", voice: "Voz juvenil, clara y expresiva" });

export default function StoryboardBuilder() {
  const [project, setProject] = useState("Mi nuevo video");
  const [topic, setTopic] = useState("Una historia sorprendente");
  const [style, setStyle] = useState(styles[0]);
  const [format, setFormat] = useState(looks[0]);
  const [language, setLanguage] = useState("Español latino");
  const [mood, setMood] = useState("Dinámico y emocionante");
  const [negativePrompt, setNegativePrompt] = useState("personajes diferentes entre escenas, cambios de ropa, caras deformadas, texto ilegible, marcas de agua, imágenes estáticas");
  const [scenes, setScenes] = useState([initialScene()]);
  const [characters, setCharacters] = useState([newCharacter()]);
  const [notice, setNotice] = useState("");
  const [aiBusy, setAiBusy] = useState(false);
  const [aiStatus, setAiStatus] = useState(null);
  const [aiProvider, setAiProvider] = useState("gemini");
  const [collaborationBusy, setCollaborationBusy] = useState(false);
  const [collaborationResult, setCollaborationResult] = useState(null);
  const [voiceDirection, setVoiceDirection] = useState("Voces naturales, expresivas y diferentes para cada personaje");
  const [musicDirection, setMusicDirection] = useState("Música original cinematográfica, volumen bajo bajo los diálogos");
  const [soundDirection, setSoundDirection] = useState("Efectos ambientales y sonidos sincronizados con las acciones");
  const [ready, setReady] = useState(false);
  const [referenceVideo, setReferenceVideo] = useState(null);
  const [referenceUrl, setReferenceUrl] = useState("");
  const [referenceFrames, setReferenceFrames] = useState([]);
  const [extractingFrames, setExtractingFrames] = useState(false);
  const [renderingHyperFrames, setRenderingHyperFrames] = useState(false);
  const [comfyWorkflowText, setComfyWorkflowText] = useState("");
  const [comfyBusy, setComfyBusy] = useState(false);
  const [comfyProgress, setComfyProgress] = useState("");
  const [generatedClips, setGeneratedClips] = useState([]);
  const [assemblingClips, setAssemblingClips] = useState(false);
  const [voiceoverText, setVoiceoverText] = useState("");
  const [voiceoverLanguage, setVoiceoverLanguage] = useState("es");
  const [includeSubtitles, setIncludeSubtitles] = useState(true);
  const comfyWorkflowRef = useRef(null);
  const [speaking, setSpeaking] = useState(false);
  const fileRef = useRef(null);
  const referenceInputRef = useRef(null);
  const referencePlayerRef = useRef(null);
  useEffect(() => {
    try {
      const saved = localStorage.getItem("ai-shorts-studio-storyboard-v2");
      if (saved) {
        const data = JSON.parse(saved);
        if (Array.isArray(data.scenes) && data.scenes.length) {
          setProject(data.project || "Mi nuevo video"); setTopic(data.topic || "");
          setStyle(styles.includes(data.visualStyle) ? data.visualStyle : styles[0]); setFormat(data.format || looks[0]);
          setLanguage(data.language || "Español latino"); setMood(data.mood || "");
          setNegativePrompt(data.negativePrompt || "");
          setScenes(data.scenes); setCharacters(Array.isArray(data.characters) && data.characters.length ? data.characters : [newCharacter()]);
          setVoiceDirection(data.voiceDirection || "Voces naturales y expresivas");
          setMusicDirection(data.musicDirection || "Música original suave");
          setSoundDirection(data.soundDirection || "Efectos sincronizados");
          setNotice("Se recuperó tu último proyecto guardado en este navegador.");
        }
      }
    } catch { setNotice("No se pudo recuperar el guardado automático anterior."); }
    setReady(true);
  }, []);
  const duration = useMemo(() => scenes.reduce((sum, scene) => sum + Number(scene.seconds || 0), 0), [scenes]);
  useEffect(() => () => { if (referenceUrl) URL.revokeObjectURL(referenceUrl); }, [referenceUrl]);
  function chooseReferenceVideo(file) {
    if (!file) return;
    if (!file.type.startsWith("video/")) { setNotice("Selecciona un archivo de video."); return; }
    if (file.size > 150 * 1024 * 1024) { setNotice("El video de referencia debe pesar 150 MB o menos."); return; }
    const url = URL.createObjectURL(file);
    setReferenceUrl(url);
    setReferenceVideo({ name: file.name, size: file.size, type: file.type });
    setReferenceFrames([]);
    setNotice("Video de referencia cargado. Extrae fotogramas para estudiar su estilo visual.");
  }
  async function extractReferenceFrames() {
    const video = referencePlayerRef.current;
    if (!video || !Number.isFinite(video.duration) || video.duration <= 0) { setNotice("Espera a que termine de cargar el video."); return; }
    setExtractingFrames(true);
    try {
      const canvas = document.createElement("canvas");
      const scale = Math.min(1, 640 / (video.videoWidth || 640));
      canvas.width = Math.max(1, Math.round((video.videoWidth || 640) * scale));
      canvas.height = Math.max(1, Math.round((video.videoHeight || 360) * scale));
      const ctx = canvas.getContext("2d");
      const points = [0.12, 0.5, 0.88].map(ratio => Math.min(Math.max(0, video.duration - 0.15), video.duration * ratio));
      const frames = [];
      for (let index = 0; index < points.length; index += 1) {
        video.currentTime = points[index];
        await new Promise((resolve, reject) => {
          const timer = setTimeout(() => reject(new Error("Tiempo agotado al leer un fotograma.")), 10000);
          video.addEventListener("seeked", () => { clearTimeout(timer); resolve(); }, { once: true });
        });
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        frames.push({ label: ["Inicio", "Mitad", "Final"][index], time: points[index], dataUrl: canvas.toDataURL("image/jpeg", 0.86) });
      }
      setReferenceFrames(frames);
      setNotice("Se extrajeron 3 fotogramas. Descárgalos y adjúntalos como referencias visuales al motor de video que uses.");
    } catch (error) {
      setNotice("No se pudieron extraer los fotogramas: " + error.message);
    } finally {
      setExtractingFrames(false);
    }
  }
  function downloadReferenceFrame(frame, index) {
    const anchor = document.createElement("a");
    anchor.href = frame.dataUrl;
    anchor.download = "referencia-estilo-" + (index + 1) + ".jpg";
    anchor.click();
  }
  const update = (id, field, value) => setScenes(current => current.map(scene => scene.id === id ? { ...scene, [field]: value } : scene));
  const updateCharacter = (id, field, value) => setCharacters(current => current.map(character => character.id === id ? { ...character, [field]: value } : character));
  const addScene = () => setScenes(current => [...current, { ...initialScene(Math.max(0, ...current.map(scene => scene.id)) + 1), title: "Escena " + (current.length + 1), setting: "", action: "", dialogue: "", speaker: "Narrador" }]);
  const moveScene = (index, direction) => setScenes(current => { const target = index + direction; if (target < 0 || target >= current.length) return current; const next = [...current]; [next[index], next[target]] = [next[target], next[index]]; return next; });
  const duplicateScene = (scene) => setScenes(current => [...current, { ...scene, id: Math.max(0, ...current.map(item => item.id)) + 1, title: scene.title + " (copia)" }]);
  const addCharacter = () => setCharacters(current => [...current, newCharacter(Math.max(0, ...current.map(character => character.id)) + 1)]);
  const payload = { version: 5, project, topic, visualStyle: style, visualStyleGuide: styleGuides[style], format, language, mood, negativePrompt, voiceDirection, musicDirection, soundDirection, estimatedSeconds: duration, referenceVideo: referenceVideo ? { name: referenceVideo.name, size: referenceVideo.size, type: referenceVideo.type, extractedFrames: referenceFrames.length } : null, characters, scenes };
  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem("ai-shorts-studio-storyboard-v2", JSON.stringify(payload)); }
    catch { setNotice("No hay espacio disponible para el guardado automático. Descarga el JSON para no perder el proyecto."); }
  }, [ready, project, topic, style, format, language, mood, negativePrompt, voiceDirection, musicDirection, soundDirection, duration, characters, scenes, referenceVideo, referenceFrames.length]);
  const prompt = useMemo(() => [
    "Crea un video animado original con estas especificaciones.",
    "Proyecto: " + project, "Tema: " + topic, "Estilo visual: " + style, "Guía técnica del estilo: " + styleGuides[style], "Formato: " + format,
    "Idioma de voces: " + language, "Tono: " + mood, "Duración objetivo: " + duration + " segundos.",
    referenceVideo ? "VIDEO DE REFERENCIA: " + referenceVideo.name + ". Usa los fotogramas de referencia extraídos para orientar paleta, diseño, composición, ritmo y tipo de movimiento. Los archivos de fotogramas deben adjuntarse por separado al motor de generación; no están incrustados en este texto." : "No se adjuntó video de referencia.",
    "Dirección de voces: " + voiceDirection, "Música: " + musicDirection, "Diseño sonoro: " + soundDirection,
    "BIBLIA DE PERSONAJES (respeta su diseño y voz en todas las escenas):",
    ...characters.map(character => character.name + "\nApariencia fija: " + character.appearance + "\nPersonalidad: " + character.personality + "\nVoz: " + character.voice),
    "ELEMENTOS QUE DEBES EVITAR: " + negativePrompt,
    "Mantén continuidad visual de personajes, vestuario, paleta y escenarios entre escenas. Anima las acciones; no uses una presentación de imágenes estáticas. Los diálogos deben sonar naturales, con voces distinguibles, pausas y reacciones. Respeta cada salto de línea como una intervención separada; divide frases largas en subtítulos breves y sincronizados. Sincroniza labios cuando el motor lo permita. Añade música y subtítulos sincronizados cuando el sistema de generación lo permita.",
    ...scenes.map((scene, index) => "ESCENA " + (index + 1) + " (" + scene.seconds + " s)\nObjetivo: " + scene.title + "\nLugar: " + scene.setting + "\nAcción: " + scene.action + "\nCámara: " + scene.camera + "\nTransición: " + scene.transition + "\nDiálogo de " + scene.speaker + ": " + scene.dialogue)
  ].join("\n\n"), [project, topic, style, format, language, mood, duration, voiceDirection, musicDirection, soundDirection, characters, negativePrompt, scenes, referenceVideo, referenceFrames.length]);

  async function checkModelRouter() {
    try {
      const response = await localApiFetch(aiProvider === "gemini" ? "/api/models/gemini/status" : "/api/models/status");
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "No se pudo comprobar el proveedor.");
      setAiStatus(data);
      setNotice(data.available
        ? "IA configurada mediante " + data.provider + ". Modelo: " + (data.model || "automático") + "."
        : data.note || data.error || "El proveedor todavía no está disponible. Revisa la configuración local.");
    } catch (error) {
      setAiStatus({ available: false, error: error.message });
      setNotice(error.message);
    }
  }

  async function reviewStoryboardWithModels() {
    setCollaborationBusy(true);
    setCollaborationResult(null);
    setNotice("Gemini está preparando una propuesta y el segundo modelo la está revisando...");
    try {
      const response = await localApiFetch("/api/models/gemini/collaborate", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ task: "Revisa este proyecto de video y propón mejoras concretas para su guion, continuidad visual, ritmo, diálogos y facilidad de producción. No cambies el objetivo del creador.\n\n" + prompt })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "No se pudo completar la revisión de dos modelos.");
      setCollaborationResult(data);
      setNotice("Revisión terminada: Gemini propuso mejoras y el segundo modelo hizo una crítica independiente. Lee el resultado antes de aplicarlo.");
    } catch (error) {
      setNotice(error.message || "No se pudo completar la colaboración.");
    } finally {
      setCollaborationBusy(false);
    }
  }

  async function generateStoryboardWithAI() {
    if (!topic.trim()) { setNotice("Escribe primero el tema del video."); return; }
    setAiBusy(true);
    setNotice("La IA está creando el guion y el storyboard...");
    try {
      const system = [
        "Eres el guionista y director de producción de AI Shorts Studio.",
        "Diseña una historia original, atractiva y producible. Devuelve SOLO JSON válido, sin markdown ni explicaciones.",
        "Esquema exacto: {\"project\":string,\"mood\":string,\"characters\":[{\"name\":string,\"appearance\":string,\"personality\":string,\"voice\":string}],\"scenes\":[{\"title\":string,\"setting\":string,\"action\":string,\"dialogue\":string,\"speaker\":string,\"camera\":string,\"transition\":string,\"seconds\":number}]}",
        "Crea entre 3 y 5 escenas. Cada escena debe durar entre 4 y 12 segundos. Diálogos breves y naturales. Mantén continuidad exacta de personajes, ropa, colores y lugares. La primera escena debe tener un gancho inmediato y la última un cierre memorable.",
        "No incluyas instrucciones peligrosas, datos inventados presentados como hechos ni personajes protegidos existentes. Usa nombres y diseños originales."
      ].join(" ");
      const user = [
        "Tema: " + topic, "Estilo: " + style + " (" + styleGuides[style] + ")",
        "Formato: " + format, "Idioma: " + language, "Tono: " + mood,
        "Duración objetivo aproximada: " + Math.max(15, Math.min(60, duration || 30)) + " segundos.",
        "Dirección de voces: " + voiceDirection,
        "Personajes existentes que se pueden conservar o mejorar: " + JSON.stringify(characters.map(({name,appearance,personality,voice}) => ({name,appearance,personality,voice}))),
        "Crea un guion completo, visual y fácil de producir."
      ].join("\n");
      const response = await localApiFetch(aiProvider === "gemini" ? "/api/models/gemini" : "/api/models/chat", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: [{ role: "system", content: system }, { role: "user", content: user }], temperature: 0.75, max_tokens: 2400 })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "El modelo no pudo generar el storyboard.");
      let raw = String(data.content || "").trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
      const first = raw.indexOf("{");
      const last = raw.lastIndexOf("}");
      if (first < 0 || last <= first) throw new Error("La IA no devolvió un JSON de storyboard válido. Inténtalo de nuevo.");
      const result = JSON.parse(raw.slice(first, last + 1));
      if (!Array.isArray(result.scenes) || result.scenes.length < 1) throw new Error("La respuesta no contiene escenas.");
      const nextCharacters = (Array.isArray(result.characters) ? result.characters : []).slice(0, 8).map((item, index) => ({
        id: index + 1,
        name: String(item.name || "Personaje " + (index + 1)).slice(0, 80),
        appearance: String(item.appearance || "Diseño original consistente").slice(0, 1200),
        personality: String(item.personality || "Expresivo").slice(0, 300),
        voice: String(item.voice || "Voz clara y natural").slice(0, 300)
      }));
      const safeCharacters = nextCharacters.length ? nextCharacters : [newCharacter()];
      const nextScenes = result.scenes.slice(0, 12).map((item, index) => ({
        id: index + 1,
        title: String(item.title || "Escena " + (index + 1)).slice(0, 120),
        setting: String(item.setting || "").slice(0, 500),
        action: String(item.action || "").slice(0, 1200),
        dialogue: String(item.dialogue || "").slice(0, 1200),
        speaker: String(item.speaker || "Narrador").slice(0, 80),
        camera: String(item.camera || "Plano medio").slice(0, 300),
        transition: String(item.transition || "Corte").slice(0, 160),
        seconds: Math.max(4, Math.min(12, Number(item.seconds) || 8))
      }));
      setProject(String(result.project || project).slice(0, 120));
      setMood(String(result.mood || mood).slice(0, 240));
      setCharacters(safeCharacters);
      setScenes(nextScenes);
      setAiStatus({ available: true, provider: data.provider, model: data.model, usage: data.usage || null });
      setNotice("Storyboard creado con " + (data.model || data.provider) + ": " + nextScenes.length + " escenas. Revísalo y edítalo antes de generar video.");
    } catch (error) {
      setNotice(error.message || "No se pudo crear el storyboard con IA.");
    } finally { setAiBusy(false); }
  }

  async function generateStoryboardClips() {
    let workflow;
    try { workflow = JSON.parse(comfyWorkflowText); }
    catch { setNotice("Importa o pega un workflow API JSON válido de ComfyUI."); return; }
    if (!comfyWorkflowText.trim()) { setNotice("Primero importa el workflow API de video de ComfyUI."); return; }
    if (!scenes.length || scenes.length > 30) { setNotice("El storyboard debe tener entre 1 y 30 escenas."); return; }
    setComfyBusy(true);
    setGeneratedClips([]);
    const collected = [];
    try {
      for (let index = 0; index < scenes.length; index += 1) {
        const scene = scenes[index];
        const promptOptions = {
          project, topic, style, styleGuide: styleGuides[style], format, language, mood,
          negativePrompt, characters, scenes, sceneIndex: index
        };
        const scenePrompt = /ltx/i.test(comfyWorkflowText)
          ? buildLtxScenePrompt(promptOptions)
          : buildCinematicScenePrompt(promptOptions);
        setComfyProgress("Escena " + (index + 1) + "/" + scenes.length + ": enviando a ComfyUI...");
        const queued = await localApiFetch("/api/providers/comfyui/queue", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ workflow, prompt: scenePrompt, seconds: scene.seconds, format })
        });
        const queueData = await queued.json().catch(() => ({}));
        if (!queued.ok) throw new Error(queueData.error || "ComfyUI rechazó la escena " + (index + 1) + ".");
        let finished = false;
        for (let attempt = 0; attempt < 480; attempt += 1) {
          await new Promise(resolve => setTimeout(resolve, 2500));
          const statusResponse = await localApiFetch("/api/providers/comfyui/jobs/" + encodeURIComponent(queueData.promptId));
          const statusData = await statusResponse.json().catch(() => ({}));
          if (!statusResponse.ok) throw new Error(statusData.error || "No se pudo consultar el trabajo de ComfyUI.");
          if (statusData.error) throw new Error(statusData.error);
          if (statusData.status === "completed") {
            const outputs = Array.isArray(statusData.outputs) ? statusData.outputs : [];
            if (!outputs.length) throw new Error("La escena " + (index + 1) + " terminó sin archivos de salida.");
            collected.push(...outputs.map(output => ({ ...output, scene: index + 1 })));
            setGeneratedClips([...collected]);
            setComfyProgress("Escena " + (index + 1) + "/" + scenes.length + " terminada. " + collected.length + " archivo(s) generados.");
            finished = true;
            break;
          }
          setComfyProgress("Escena " + (index + 1) + "/" + scenes.length + ": generando... (consulta " + (attempt + 1) + ")");
        }
        if (!finished) throw new Error("La generación de la escena " + (index + 1) + " tardó demasiado. Comprueba ComfyUI y vuelve a intentarlo.");
      }
      const videoCount = collected.filter(output => output.kind === "videos").length;
      setNotice(videoCount
        ? "Storyboard generado: " + videoCount + " clip(s) de video listos para unir."
        : "ComfyUI terminó las escenas, pero el workflow produjo imágenes u otros archivos, no clips de video. Importa un workflow API de video para poder unirlos.");
    } catch (error) {
      setNotice("Generación detenida: " + error.message);
    } finally {
      setComfyBusy(false);
      setComfyProgress("");
    }
  }

  function buildTimedSubtitles() {
    const entries = [];
    scenes.forEach((scene, sceneIndex) => {
      const lines = String(scene.dialogue || "").split(/\n+/)
        .flatMap(part => part.match(/[^.!?]+[.!?]?/g) || [])
        .map(line => line.trim()).filter(Boolean);
      if (!lines.length) return;
      const weights = lines.map(line => Math.max(1, line.split(/\s+/).filter(Boolean).length));
      const total = weights.reduce((sum, value) => sum + value, 0);
      let elapsed = 0;
      lines.forEach((line, index) => {
        const startRatio = elapsed / total;
        elapsed += weights[index];
        const endRatio = elapsed / total;
        entries.push({ sceneIndex, startRatio, endRatio, text: (scene.speaker ? scene.speaker + ": " : "") + line });
      });
    });

    // Si el creador añadió una narración aparte, también la subtitulamos y la
    // distribuimos por escenas según su duración, manteniendo el orden del guion.
    const narrationLines = String(voiceoverText || "").match(/[^.!?]+[.!?]?/g)?.map(line => line.trim()).filter(Boolean) || [];
    if (narrationLines.length && scenes.length) {
      const words = narrationLines.join(" ").split(/\s+/).filter(Boolean);
      const sceneWeights = scenes.map(scene => Math.max(1, Number(scene.seconds) || 1));
      const totalSceneWeight = sceneWeights.reduce((sum, value) => sum + value, 0);
      let wordCursor = 0;
      scenes.forEach((scene, sceneIndex) => {
        const count = sceneIndex === scenes.length - 1
          ? words.length - wordCursor
          : Math.min(words.length - wordCursor, Math.floor(words.length * sceneWeights[sceneIndex] / totalSceneWeight));
        const chunk = words.slice(wordCursor, wordCursor + Math.max(0, count)).join(" ");
        wordCursor += Math.max(0, count);
        if (!chunk) return;
        const phrases = chunk.match(/[^.!?]+[.!?]?/g)?.map(line => line.trim()).filter(Boolean) || [chunk];
        const phraseWeights = phrases.map(line => Math.max(1, line.split(/\s+/).filter(Boolean).length));
        const totalPhraseWeight = phraseWeights.reduce((sum, value) => sum + value, 0);
        let elapsed = 0;
        phrases.forEach((line, index) => {
          const startRatio = elapsed / totalPhraseWeight;
          elapsed += phraseWeights[index];
          const endRatio = elapsed / totalPhraseWeight;
          entries.push({ sceneIndex, startRatio, endRatio, text: "Narrador: " + line });
        });
      });
    }
    return entries;
  }

  async function assembleStoryboardClips() {
    const videos = generatedClips.filter(output => output.kind === "videos");
    if (!videos.length) { setNotice("Todavía no hay clips de video para unir."); return; }
    setAssemblingClips(true);
    setNotice("Descargando y uniendo los clips con FFmpeg...");
    try {
      const response = await localApiFetch("/api/providers/comfyui/assemble", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ outputs: videos, format, voiceoverText: voiceoverText.trim(), voiceoverLanguage, subtitles: includeSubtitles ? buildTimedSubtitles() : [] })
      });
      if (!response.ok) {
        const problem = await response.json().catch(() => ({}));
        throw new Error(problem.error || "No se pudieron unir los clips.");
      }
      const blob = await response.blob();
      if (!blob.size) throw new Error("El MP4 final está vacío.");
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = (project || "ai-shorts-studio").replace(/[^a-z0-9-_]/gi, "-") + "-final.mp4";
      anchor.click();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
      setNotice("¡Video final descargado! " + (includeSubtitles ? "Subtítulos sincronizados integrados en la imagen. " : "Sin subtítulos. ") + (voiceoverText.trim() ? "Narración " + (voiceoverLanguage === "en" ? "en inglés" : "en español") + " mezclada con el audio." : "Se conservó el audio de las escenas."));
    } catch (error) {
      setNotice("No se pudo unir el video: " + error.message + " Comprueba que FFmpeg esté instalado y disponible en PATH.");
    } finally {
      setAssemblingClips(false);
    }
  }

  function importComfyWorkflow(file) {
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) { setNotice("El workflow no puede superar 4 MB."); return; }
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("El archivo no es un workflow API.");
        setComfyWorkflowText(JSON.stringify(parsed, null, 2));
        setNotice("Workflow API cargado. Comprueba que sea un workflow de video y que contenga {{PROMPT}}.");
      } catch (error) { setNotice("No se pudo importar el workflow: " + error.message); }
    };
    reader.readAsText(file);
  }

  async function renderWithHyperFrames() {
    setRenderingHyperFrames(true);
    setNotice("Preparando el render local con HyperFrames...");
    try {
      const response = await localApiFetch("/api/render", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (!response.ok) {
        const problem = await response.json().catch(() => ({}));
        throw new Error(problem.error || "No se pudo iniciar el render local.");
      }
      const blob = await response.blob();
      if (!blob.size) throw new Error("El servidor devolvió un archivo vacío.");
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = (project || "ai-shorts-storyboard").replace(/[^a-z0-9-_]/gi, "-") + ".mp4";
      anchor.click();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
      setNotice("¡Render MP4 terminado con HyperFrames! El archivo se descargó en tu dispositivo.");
    } catch (error) {
      setNotice("No se pudo renderizar: " + error.message + " Abre otra terminal en la carpeta del proyecto y ejecuta npm run server. Verifica también npm run video:doctor.");
    } finally {
      setRenderingHyperFrames(false);
    }
  }

  async function previewDialogue() {
    if (!("speechSynthesis" in window)) {
      setNotice("Este navegador no ofrece voces del sistema. Prueba Chrome o Edge actualizado.");
      return;
    }
    window.speechSynthesis.cancel();
    const lines = scenes.filter(scene => scene.dialogue && scene.dialogue.trim());
    if (!lines.length) {
      setNotice("Añade diálogos a las escenas para escuchar una previsualización.");
      return;
    }
    setSpeaking(true);
    setNotice("Reproduciendo una previsualización con las voces disponibles en tu navegador. No se guarda ni se incluye en el MP4.");
    for (const scene of lines) {
      const utterance = new SpeechSynthesisUtterance((scene.speaker || "Narrador") + ". " + scene.dialogue);
      utterance.lang = language.toLowerCase().includes("inglés") ? "en-US" : "es-DO";
      utterance.rate = 0.96;
      await new Promise(resolve => {
        utterance.onend = resolve;
        utterance.onerror = resolve;
        window.speechSynthesis.speak(utterance);
      });
    }
    setSpeaking(false);
    setNotice("Terminó la previsualización de diálogos. La voz depende de las voces instaladas en Windows/navegador.");
  }
  function stopDialoguePreview() {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setSpeaking(false);
    setNotice("Previsualización de voz detenida.");
  }
  async function copyPrompt() {
    try { await navigator.clipboard.writeText(prompt); setNotice("Prompt copiado."); }
    catch { setNotice("No se pudo copiar automáticamente. Selecciona y copia el texto."); }
  }
  function downloadProject() {
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url; anchor.download = "ai-shorts-storyboard.json"; anchor.click();
    URL.revokeObjectURL(url); setNotice("Storyboard descargado en JSON.");
  }
  function downloadDialogueScript() {
    const lines = [
      "GUION DE DIÁLOGOS — " + project,
      "Tema: " + topic,
      "Duración estimada: " + duration + " segundos",
      ""
    ];
    scenes.forEach((scene, index) => {
      lines.push("ESCENA " + (index + 1) + " — " + scene.title + " (" + scene.seconds + " s)");
      if (scene.setting) lines.push("Lugar: " + scene.setting);
      if (scene.action) lines.push("Acción: " + scene.action);
      if (scene.camera) lines.push("Cámara: " + scene.camera);
      if (scene.dialogue && scene.dialogue.trim()) {
        lines.push((scene.speaker || "Narrador") + ": " + scene.dialogue.trim());
      } else {
        lines.push("[Sin diálogo]");
      }
      lines.push("");
    });
    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "guion-dialogos-ai-shorts.txt";
    anchor.click();
    URL.revokeObjectURL(url);
    setNotice("Guion de diálogos descargado en TXT.");
  }
  function exportSubtitles() {
    let cursor = 0;
    const stamp = seconds => {
      const ms = Math.max(0, Math.round(seconds * 1000));
      const h = String(Math.floor(ms / 3600000)).padStart(2, "0");
      const m = String(Math.floor((ms % 3600000) / 60000)).padStart(2, "0");
      const s = String(Math.floor((ms % 60000) / 1000)).padStart(2, "0");
      const milli = String(ms % 1000).padStart(3, "0");
      return h + ":" + m + ":" + s + "," + milli;
    };
    const entries = [];
    scenes.forEach(scene => {
      const sceneStart = cursor;
      const sceneDuration = Math.max(1, Number(scene.seconds) || 1);
      cursor += sceneDuration;
      const lines = String(scene.dialogue || "")
        .split(/\n+/)
        .flatMap(part => part.match(/[^.!?]+[.!?]?/g) || [])
        .map(line => line.trim())
        .filter(Boolean);
      if (!lines.length) return;
      const weights = lines.map(line => Math.max(1, line.split(/\s+/).filter(Boolean).length));
      const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);
      let elapsedWeight = 0;
      lines.forEach((line, index) => {
        const lineStart = sceneStart + sceneDuration * elapsedWeight / totalWeight;
        elapsedWeight += weights[index];
        const lineEnd = sceneStart + sceneDuration * elapsedWeight / totalWeight;
        entries.push((entries.length + 1) + "\n" + stamp(lineStart) + " --> " + stamp(lineEnd) + "\n" + (scene.speaker ? scene.speaker + ": " : "") + line);
      });
    });
    const blob = new Blob([entries.join("\n\n") + (entries.length ? "\n" : "")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "subtitulos-ai-shorts.srt";
    anchor.click();
    URL.revokeObjectURL(url);
    setNotice("Subtítulos SRT descargados, divididos por frases y distribuidos dentro de cada escena. Ajusta los tiempos al audio final.");
  }
  function clearSavedProject() {
    try { localStorage.removeItem("ai-shorts-studio-storyboard-v2"); setNotice("Guardado automático eliminado de este navegador."); }
    catch { setNotice("No se pudo eliminar el guardado local."); }
  }
  function loadProject(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result));
        if (!Array.isArray(data.scenes) || !data.scenes.length) throw new Error("El archivo no contiene escenas válidas.");
        setProject(data.project || "Proyecto importado"); setTopic(data.topic || ""); setStyle(data.visualStyle || styles[0]); setFormat(data.format || looks[0]); setLanguage(data.language || "Español latino"); setMood(data.mood || ""); setNegativePrompt(data.negativePrompt || "");
        setVoiceDirection(data.voiceDirection || "Voces naturales y expresivas"); setMusicDirection(data.musicDirection || "Música original suave"); setSoundDirection(data.soundDirection || "Efectos sincronizados");
        setScenes(data.scenes.map((scene, index) => ({ ...initialScene(index + 1), ...scene, id: Number(scene.id) || index + 1 })));
        setCharacters(Array.isArray(data.characters) && data.characters.length ? data.characters : [newCharacter()]);
        setNotice("Proyecto cargado correctamente.");
      } catch (error) { setNotice("No se pudo abrir el proyecto: " + error.message); }
    };
    reader.readAsText(file);
  }
  return (
    <section className="storyboard-panel panel" id="storyboard-builder">
      <div className="storyboard-heading">
        <div><span className="step">06</span><div><p className="eyebrow">PREPRODUCCIÓN</p><h2>Guiones y storyboard inteligente</h2></div></div>
        <span className="storyboard-total">{scenes.length} escenas · {duration} s</span>
      </div>
      <p className="storyboard-intro">Organiza historias, personajes, diálogos y movimientos de cámara. Guarda tu proyecto y continúa editándolo cuando quieras.</p>
      <div className="storyboard-ai-panel">
        <div><strong>Director IA · Gemini + modelos auxiliares</strong><p>Elige Gemini para crear el guion. También puedes pedir una revisión independiente usando el segundo proveedor configurado. Las respuestas son sugerencias: tú revisas y decides qué aplicar.</p></div>
        <label>Modelo para crear el storyboard
          <select value={aiProvider} onChange={event => { setAiProvider(event.target.value); setAiStatus(null); }}>
            <option value="gemini">Google Gemini (nivel gratuito, sujeto a cuota)</option>
            <option value="router">OmniRoute / OpenRouter (según proveedor y cuota)</option>
          </select>
        </label>
        <div className="storyboard-ai-actions">
          <button type="button" className="storyboard-ai-check" onClick={checkModelRouter}>Comprobar conexión</button>
          <button type="button" onClick={generateStoryboardWithAI} disabled={aiBusy}>{aiBusy ? "Creando storyboard..." : "✦ Crear guion y escenas con IA"}</button>
          <button type="button" className="storyboard-ai-check" onClick={reviewStoryboardWithModels} disabled={collaborationBusy}>{collaborationBusy ? "Revisando..." : "Gemini + revisión independiente"}</button>
        </div>
        {aiStatus && <small role="status">{aiStatus.available ? "Configurado: " + (aiStatus.provider || "modelo") + (aiStatus.model ? " · " + aiStatus.model : "") : "No conectado todavía. " + (aiStatus.note || aiStatus.error || "Configura el proveedor en .env.")}</small>}
        {collaborationResult && <details className="storyboard-collaboration-result">
          <summary>Ver propuesta de Gemini y revisión independiente</summary>
          <strong>Propuesta de Gemini</strong><p>{collaborationResult.gemini?.content || "Sin propuesta."}</p>
          <strong>Revisión del segundo modelo</strong><p>{collaborationResult.review?.content || "Sin revisión."}</p>
        </details>}
      </div>
      <div className="storyboard-reference">
        <div className="storyboard-reference-head"><div><strong>Video de referencia visual</strong><p>Sube un video guía y extrae tres fotogramas descargables. Actualmente no se envían automáticamente a ComfyUI: debes incorporarlos manualmente en un workflow que admita imágenes de referencia.</p></div><button type="button" onClick={() => referenceInputRef.current?.click()}>＋ Subir referencia</button></div>
        <input ref={referenceInputRef} type="file" accept="video/*" hidden onChange={event => chooseReferenceVideo(event.target.files?.[0])} />
        {referenceUrl && <div className="storyboard-reference-body">
          <video ref={referencePlayerRef} src={referenceUrl} controls onLoadedMetadata={() => setNotice("Referencia lista: " + referenceVideo?.name)} />
          <div className="storyboard-reference-meta"><span>{referenceVideo?.name}</span><button type="button" disabled={extractingFrames} onClick={extractReferenceFrames}>{extractingFrames ? "Extrayendo..." : "Extraer 3 fotogramas"}</button></div>
          {referenceFrames.length > 0 && <div className="storyboard-reference-frames">{referenceFrames.map((frame, index) => <div key={frame.label}><img src={frame.dataUrl} alt={"Fotograma de referencia: " + frame.label} /><span>{frame.label}</span><button type="button" onClick={() => downloadReferenceFrame(frame, index)}>Descargar JPG</button></div>)}</div>}
        </div>}
        <small>Privacidad y límite actual: el video y los fotogramas se procesan en tu navegador; no se envían al servidor ni se guardan en el proyecto. Descárgalos y cárgalos manualmente en tu workflow si este admite referencias de imagen.</small>
      </div>
      <div className="storyboard-project-grid">
        <label>Nombre del proyecto<input value={project} onChange={e => setProject(e.target.value)} /></label>
        <label>Tema del video<input value={topic} onChange={e => setTopic(e.target.value)} /></label>
        <label>Estilo de animación<select value={style} onChange={e => setStyle(e.target.value)}>{styles.map(item => <option key={item}>{item}</option>)}</select><small className="storyboard-style-help">{styleGuides[style]}</small></label>
        <label>Formato<select value={format} onChange={e => setFormat(e.target.value)}>{looks.map(item => <option key={item}>{item}</option>)}</select></label>
        <label>Idioma de voces<input value={language} onChange={e => setLanguage(e.target.value)} /></label>
        <label>Ambiente / tono<input value={mood} onChange={e => setMood(e.target.value)} /></label>
      </div>
      <div className="storyboard-scene-heading"><strong>Personajes y continuidad</strong><button onClick={addCharacter}>＋ Añadir personaje</button></div>
      <small className="storyboard-character-note">La apariencia, personalidad y voz se añaden a las instrucciones de cada escena. Esto ayuda a orientar al modelo, pero no garantiza que conserve exactamente el mismo rostro; para eso se necesita un workflow/modelo con referencias visuales.</small>
      <div className="storyboard-character-grid">
        {characters.map(character => <article className="storyboard-character" key={character.id}>
          <div className="storyboard-character-top"><strong>{character.name || "Personaje sin nombre"}</strong><button className="remove-scene" disabled={characters.length === 1} onClick={() => setCharacters(current => current.filter(item => item.id !== character.id))}>Eliminar</button></div>
          <label>Nombre<input value={character.name} onChange={e => updateCharacter(character.id, "name", e.target.value)} /></label>
          <label>Apariencia fija / vestuario<textarea rows="2" value={character.appearance} onChange={e => updateCharacter(character.id, "appearance", e.target.value)} /></label>
          <label>Personalidad<input value={character.personality} onChange={e => updateCharacter(character.id, "personality", e.target.value)} /></label>
          <label>Tipo de voz<input value={character.voice} onChange={e => updateCharacter(character.id, "voice", e.target.value)} /></label>
        </article>)}
      </div>
      <div className="storyboard-project-grid storyboard-audio-grid">
        <label>Dirección de voces<input value={voiceDirection} onChange={e => setVoiceDirection(e.target.value)} /></label>
        <label>Música de fondo<input value={musicDirection} onChange={e => setMusicDirection(e.target.value)} /></label>
        <label>Diseño de sonido<input value={soundDirection} onChange={e => setSoundDirection(e.target.value)} /></label>
        <label>Elementos que debe evitar el generador<textarea rows="2" value={negativePrompt} onChange={e => setNegativePrompt(e.target.value)} /></label>
      </div>
      <div className="storyboard-scene-heading"><strong>Escenas y diálogos</strong><button onClick={addScene}>＋ Añadir escena</button></div>
      <div className="storyboard-scenes">
        {scenes.map((scene, index) => <article className="storyboard-scene" key={scene.id}>
          <div className="storyboard-scene-top"><strong>Escena {index + 1}</strong><div className="storyboard-scene-tools"><button className="remove-scene" disabled={index === 0} onClick={() => moveScene(index, -1)}>↑ Subir</button><button className="remove-scene" disabled={index === scenes.length - 1} onClick={() => moveScene(index, 1)}>↓ Bajar</button><button className="remove-scene" onClick={() => duplicateScene(scene)}>Duplicar</button><label>Duración <input type="number" min="1" max="60" value={scene.seconds} onChange={e => update(scene.id, "seconds", Math.max(1, Math.min(60, Number(e.target.value) || 1)))} /> s</label><button className="remove-scene" disabled={scenes.length === 1} onClick={() => setScenes(current => current.filter(item => item.id !== scene.id))}>Eliminar</button></div></div>
          <div className="storyboard-fields">
            <label>Nombre / objetivo<input value={scene.title} onChange={e => update(scene.id, "title", e.target.value)} /></label>
            <label>Escenario<input value={scene.setting} onChange={e => update(scene.id, "setting", e.target.value)} placeholder="¿Dónde ocurre?" /></label>
            <label>Acción y movimiento<textarea value={scene.action} onChange={e => update(scene.id, "action", e.target.value)} placeholder="¿Qué hacen los personajes?" rows="2" /></label>
            <label>Movimiento de cámara<input value={scene.camera} onChange={e => update(scene.id, "camera", e.target.value)} /></label>
            <label>Personaje que habla<select value={scene.speaker} onChange={e => update(scene.id, "speaker", e.target.value)}><option>Narrador</option>{characters.map(character => <option key={character.id} value={character.name}>{character.name || "Personaje sin nombre"}</option>)}</select></label>
            <label>Transición de escena<input value={scene.transition} onChange={e => update(scene.id, "transition", e.target.value)} placeholder="Corte, fundido, barrido..." /></label>
            <label className="storyboard-dialogue">Diálogo<textarea value={scene.dialogue} onChange={e => update(scene.id, "dialogue", e.target.value)} placeholder="Escribe lo que dice el personaje..." rows="2" /></label>
          </div>
        </article>)}
      </div>
      <div className="storyboard-comfy">
        <div className="storyboard-comfy-head"><strong>Generar cada escena con ComfyUI</strong><span>Motor de video local</span></div>
        <p>Importa un workflow API de ComfyUI que genere video. El estudio enviará las escenas una por una, esperará cada resultado y reunirá los clips compatibles.</p>
        <input ref={comfyWorkflowRef} type="file" accept="application/json,.json" hidden onChange={event => { importComfyWorkflow(event.target.files?.[0]); event.target.value = ""; }} />
        <button type="button" className="storyboard-comfy-import" onClick={() => comfyWorkflowRef.current?.click()}>＋ Importar workflow API JSON</button>
        <label className="storyboard-comfy-label">Workflow API JSON
          <textarea rows="5" value={comfyWorkflowText} onChange={event => setComfyWorkflowText(event.target.value)} placeholder='Usa {{PROMPT}} en el prompt positivo. Opcionales: {{DURATION_SECONDS}}, {{FRAMES}}, {{LTX_FRAMES}} (LTX-2.5), {{FPS}}, {{WIDTH}}, {{HEIGHT}} en los nodos de duración/resolución.' />
        </label>
        <div className="storyboard-audio-grid">
          <label> Narración opcional para el video final
            <textarea rows="3" maxLength="1500" value={voiceoverText} onChange={event => setVoiceoverText(event.target.value)} placeholder="Escribe aquí lo que quieres que diga la voz en off. Déjalo vacío para conservar solo el audio de los clips." />
          </label>
          <label>Idioma de la voz
            <select value={voiceoverLanguage} onChange={event => setVoiceoverLanguage(event.target.value)}>
              <option value="es">Español</option>
              <option value="en">English</option>
            </select>
          </label>
          <small>La voz se genera con Piper instalado en tu PC. La narración se ajusta a la duración del montaje; el sonido original de los clips baja de volumen para que se entienda mejor.</small>
        </div>
        <label className="storyboard-subtitle-toggle"><input type="checkbox" checked={includeSubtitles} onChange={event => setIncludeSubtitles(event.target.checked)} /> Incluir subtítulos sincronizados dentro del MP4 (activado por defecto)</label>
        <div className="storyboard-comfy-actions">
          <button type="button" onClick={generateStoryboardClips} disabled={comfyBusy || !comfyWorkflowText.trim()}>{comfyBusy ? "Generando escenas..." : "✦ Generar clips de todas las escenas"}</button>
          <button type="button" className="storyboard-secondary" onClick={assembleStoryboardClips} disabled={comfyBusy || assemblingClips || !generatedClips.some(output => output.kind === "videos")}>{assemblingClips ? "Uniendo clips..." : "⇩ Unir clips y descargar MP4"}</button>
        </div>
        {comfyProgress && <p className="storyboard-comfy-progress" role="status">{comfyProgress}</p>}
        {generatedClips.length > 0 && <div className="storyboard-comfy-results">
          <strong>Resultados generados ({generatedClips.length})</strong>
          {generatedClips.map((output, index) => <div className="storyboard-comfy-result" key={output.scene + "-" + output.filename + "-" + index}>
            <span>Escena {output.scene} · {output.kind} · {output.filename}</span>
            {output.kind === "videos" ? <video src={output.url} controls preload="metadata" /> : output.kind === "images" ? <img src={output.url} alt={"Resultado de la escena " + output.scene} /> : <a href={output.url} target="_blank" rel="noreferrer">Abrir resultado</a>}
          </div>)}
        </div>}
        <small>Necesitas ComfyUI encendido y un workflow API de video con sus modelos y nodos instalados. La unión requiere FFmpeg y FFprobe en PATH. Se conserva el audio original; si una escena no trae audio, se rellena con silencio. Puedes añadir una narración en español o inglés con Piper (requiere instalar Piper y configurar el modelo de voz correspondiente). El workflow de ejemplo de imagen no sirve para generar clips.</small>
      </div>
      <div className="storyboard-actions"><button onClick={renderWithHyperFrames} disabled={renderingHyperFrames}>{renderingHyperFrames ? "Renderizando MP4..." : "✦ Renderizar MP4 con HyperFrames"}</button><button onClick={speaking ? stopDialoguePreview : previewDialogue} className="storyboard-secondary">{speaking ? "Detener voces" : "Escuchar diálogos"}</button><button onClick={copyPrompt}>Copiar prompt completo</button><button className="storyboard-secondary" onClick={downloadProject}>Descargar proyecto JSON</button><button className="storyboard-secondary" onClick={() => fileRef.current?.click()}>Abrir proyecto JSON</button><button className="storyboard-secondary" onClick={downloadDialogueScript}>Descargar guion TXT</button><button className="storyboard-secondary" onClick={exportSubtitles}>Exportar subtítulos SRT</button><button className="storyboard-secondary" onClick={clearSavedProject}>Borrar guardado local</button><input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={e => { loadProject(e.target.files?.[0]); e.target.value = ""; }} /></div>
      {notice && <p className="storyboard-notice" role="status">{notice}</p>}
      <details className="storyboard-preview"><summary>Ver prompt preparado</summary><pre>{prompt}</pre></details>
      <p className="storyboard-disclaimer">HyperFrames renderiza localmente una composición animada con los textos y escenas del storyboard. Este render por código no genera imágenes, personajes 3D, voces ni clips fotorrealistas con IA; para eso hace falta conectar modelos generativos externos.</p>
    </section>
  );
}
