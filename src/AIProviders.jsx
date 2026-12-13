import { useEffect, useState } from "react";
import "./ai-providers.css";
import { localApiFetch } from "./runtime.js";
import { buildNarrationSubtitles } from "./subtitle-timing.js";

const groups = [
  { title: "Video e imagen a video", note: "APIs reales para texto-a-video, imagen-a-video y referencias. Requieren backend y créditos del proveedor.", items: [
    ["Google Veo", "Video generativo", "https://deepmind.google/models/veo/"],
    ["Runway API", "Texto a video y tareas de generación", "https://docs.dev.runwayml.com/api/"],
    ["Kling API", "Texto, imagen y referencias a video; audio según modelo", "https://kling.ai/dev/api"],
    ["Luma Dream Machine", "Video generativo", "https://lumalabs.ai/dream-machine"],
    ["Pika", "Video y efectos creativos", "https://pika.art/"],
    ["MiniMax Hailuo", "Video generativo", "https://hailuoai.video/"],
    ["OpenAI", "Modelos creativos y video según disponibilidad", "https://openai.com/"],
    ["Adobe Firefly", "Video e imagen generativa", "https://firefly.adobe.com/"],
    ["PixVerse", "Video generativo", "https://pixverse.ai/"],
    ["LTX-2.5", "Modelo abierto de video y audio sincronizado; requiere recursos de cómputo", "https://github.com/Lightricks/LTX-2"],
    ["Wan 2.2", "Modelos abiertos de texto e imagen a video; requiere instalación y modelos", "https://github.com/Wan-Video/Wan2.2"],
    ["HunyuanVideo", "Modelo abierto de generación de video; requiere hardware compatible", "https://github.com/Tencent-Hunyuan/HunyuanVideo"],
    ["fal.ai Video API", "Acceso a varios modelos de video desde una API", "https://fal.ai/video"]
  ]},
  { title: "Imágenes y personajes", note: "Para crear fondos, personajes, miniaturas y recursos visuales.", items: [
    ["Black Forest Labs FLUX", "Generación de imágenes", "https://blackforestlabs.ai/"],
    ["Stability AI", "Imágenes y modelos generativos", "https://stability.ai/"],
    ["Midjourney", "Arte e imágenes", "https://www.midjourney.com/"],
    ["Ideogram", "Imágenes y texto visual", "https://ideogram.ai/"],
    ["Leonardo AI", "Imágenes y recursos de diseño", "https://leonardo.ai/"],
    ["Recraft", "Diseño e ilustración", "https://www.recraft.ai/"],
    ["Replicate", "Catálogo de modelos de imagen y video", "https://replicate.com/"],
    ["ComfyUI", "Flujos visuales para conectar modelos de imagen y video; instalación local separada", "https://github.com/Comfy-Org/ComfyUI"],
    ["Hugging Face", "Modelos abiertos", "https://huggingface.co/models"]
  ]},
  { title: "Voces, doblaje y audio", note: "Para narración, voces sintéticas, doblaje y limpieza de audio.", items: [
    ["ElevenLabs API", "Narración de texto a voz en varios idiomas", "https://elevenlabs.io/docs/overview/capabilities/text-to-speech"],
    ["Cartesia", "Voz generativa", "https://cartesia.ai/"],
    ["PlayHT", "Texto a voz", "https://play.ht/"],
    ["Deepgram", "Transcripción y voz", "https://deepgram.com/"],
    ["AssemblyAI", "Transcripción de audio", "https://www.assemblyai.com/"],
    ["Whisper", "Reconocimiento de voz", "https://github.com/openai/whisper"],
    ["Auphonic", "Mejora y nivelación de audio", "https://auphonic.com/"]
  ]},
  { title: "Música y efectos", note: "Para música original, ambientes y efectos de sonido.", items: [
    ["Suno", "Música generativa", "https://suno.com/"],
    ["Udio", "Música generativa", "https://udio.com/"],
    ["Stable Audio", "Audio y efectos generativos", "https://stableaudio.com/"],
    ["Mubert", "Música para creadores", "https://mubert.com/"]
  ]},
  { title: "Asistentes creativos: Claude y ChatGPT", note: "Abre las versiones normales para crear ideas, guiones, personajes, diálogos, storyboards y prompts. No son motores de renderizado de video.", items: [
    ["Claude (versión normal)", "Asistente para guiones, escenas, diálogos y prompts", "https://claude.ai/"],
    ["ChatGPT (versión normal)", "Asistente para ideas, guiones, storyboard y prompts", "https://chatgpt.com/"]
  ]},
  { title: "APIs de modelos de texto", note: "Conexiones para integrar asistentes dentro de AI Shorts Studio. Requieren claves API y backend seguro.", items: [
    ["OpenAI API", "Integración programática de modelos de texto", "https://platform.openai.com/"],
    ["Anthropic Claude API", "Integración programática de Claude", "https://console.anthropic.com/"],
    ["Google Gemini", "Modelos multimodales", "https://ai.google.dev/"],
    ["Mistral", "Modelos de texto", "https://mistral.ai/"],
    ["Groq", "Inferencia de modelos", "https://groq.com/"],
    ["Cohere", "Modelos de lenguaje", "https://cohere.com/"],
    ["DeepSeek", "Modelos de texto y código", "https://www.deepseek.com/"],
    ["OpenRouter", "Acceso a múltiples modelos", "https://openrouter.ai/"]
  ]},
  { title: "Pasarelas y herramientas para desarrolladores", note: "Infraestructura para conectar proveedores sin exponer claves.", items: [
    ["OmniRoute", "Enrutamiento de modelos", "https://github.com/cheaper-inference/OmniRoute"],
    ["HyperFrames", "Composiciones HTML/CSS/JS, previsualización y renderizado de video MP4", "https://github.com/heygen-com/hyperframes"],
    ["Remotion", "Creación programática de videos con React; revisar licencia", "https://github.com/remotion-dev/remotion"],
    ["OpenCode", "Agente de programación para desarrollar el proyecto", "https://opencode.ai/"],
    ["fal.ai", "API de modelos generativos", "https://fal.ai/"],
    ["Together AI", "Inferencia de modelos", "https://www.together.ai/"],
    ["Fireworks AI", "Inferencia de modelos", "https://fireworks.ai/"],
    ["Cloudflare Workers AI", "Ejecución de modelos", "https://developers.cloudflare.com/workers-ai/"],
    ["LiteLLM", "Gateway unificado para enrutar y observar llamadas a muchos proveedores", "https://www.litellm.ai/"],
    ["Ollama", "Ejecutar modelos abiertos localmente", "https://ollama.com/"],
    ["LM Studio", "Descargar y ejecutar modelos locales con servidor compatible", "https://lmstudio.ai/"],
    ["vLLM", "Servidor de inferencia de alto rendimiento para modelos abiertos", "https://docs.vllm.ai/"],
    ["Portkey", "Gateway y observabilidad para APIs de modelos", "https://portkey.ai/" ]
  ]},

  { title: "Directorio añadido · generación de video (18)", note: "Plataformas de generación de video, modelos y laboratorios creativos. Son accesos al servicio; todavía no implican conexión API dentro de AI Shorts Studio.", items: [
    ["Runway", "Generación y edición de video con IA", "https://runwayml.com/"],
    ["Kling", "Generación de video e imagen con IA", "https://klingai.com/"],
    ["Seedance", "Modelo de generación de video de ByteDance", "https://seed.bytedance.com/"],
    ["Google Veo", "Generación de video de Google DeepMind", "https://deepmind.google/models/veo/"],
    ["Luma Dream Machine", "Generación de video e imagen", "https://lumalabs.ai/dream-machine"],
    ["Pika", "Generación y efectos de video", "https://pika.art/"],
    ["Hailuo (MiniMax)", "Generación de video con IA", "https://hailuoai.video/"],
    ["Higgsfield", "Herramientas de video y cámara con IA", "https://higgsfield.ai/"],
    ["Wan (Alibaba)", "Familia de modelos abiertos de video", "https://github.com/Wan-Video/Wan2.2"],
    ["PixVerse", "Generación de video y efectos", "https://pixverse.ai/"],
    ["Vidu", "Generación de video con referencias", "https://www.vidu.com/"],
    ["Moonvalley", "Investigación y generación de video", "https://moonvalley.com/"],
    ["Midjourney Video", "Funciones de video del ecosistema Midjourney", "https://www.midjourney.com/"],
    ["Adobe Firefly Video", "Generación de video de Adobe Firefly", "https://firefly.adobe.com/"],
    ["Meta Vibes", "Experiencias de video creativo de Meta", "https://www.meta.ai/"],
    ["Grok Imagine", "Generación de imágenes y videos de xAI", "https://grok.com/imagine"],
    ["LTX Studio", "Planificación y producción audiovisual con IA", "https://ltx.studio/"],
    ["Hunyuan Video", "Modelo abierto de generación de video de Tencent", "https://github.com/Tencent-Hunyuan/HunyuanVideo"]
  ]},
  { title: "Directorio añadido · avatares y presentadores (10)", note: "Creación de presentadores, personajes parlantes, portavoces y videos con avatar. Las voces, idiomas y funciones dependen de cada plan.", items: [
    ["HeyGen", "Avatares, traducción y videos con presentadores", "https://www.heygen.com/"],
    ["Synthesia", "Videos de formación con avatares", "https://www.synthesia.io/"],
    ["Colossyan", "Videos explicativos y de capacitación", "https://www.colossyan.com/"],
    ["D-ID", "Avatares parlantes y video desde imágenes", "https://www.d-id.com/"],
    ["Hour One", "Presentadores virtuales y videos", "https://hourone.ai/"],
    ["Elai.io", "Videos con avatares y texto a video", "https://elai.io/"],
    ["Captions", "Edición, doblaje y herramientas para creadores", "https://www.captions.ai/"],
    ["Argil", "Avatares y creación de videos con IA", "https://www.argil.ai/"],
    ["Hedra", "Personajes expresivos y video generado", "https://www.hedra.com/"],
    ["Arcads", "Videos publicitarios con actores generados por IA", "https://www.arcads.ai/"]
  ]},
  { title: "Directorio añadido · creación, edición y redes (22)", note: "Herramientas para montar videos, reutilizar clips, subtitular, crear anuncios, diseños y contenido para redes.", items: [
    ["invideo AI", "Creación y edición de videos desde instrucciones", "https://invideo.io/"],
    ["Pictory", "Conversión de guiones y contenido en videos", "https://pictory.ai/"],
    ["Fliki", "Video con narración y voces sintéticas", "https://fliki.ai/"],
    ["VEED", "Editor de video en línea y herramientas de IA", "https://www.veed.io/"],
    ["Google Vids", "Creación colaborativa de videos en Google Workspace", "https://workspace.google.com/products/vids/"],
    ["Lumen5", "Conversión de texto y artículos en videos", "https://lumen5.com/"],
    ["Revid.ai", "Creación de videos cortos para redes", "https://www.revid.ai/"],
    ["Creatify", "Creación de anuncios y videos de producto", "https://creatify.ai/"],
    ["Vidnoz", "Videos con avatares y herramientas de IA", "https://www.vidnoz.com/"],
    ["Predis.ai", "Creación de contenido para redes sociales", "https://predis.ai/"],
    ["CapCut", "Edición de video y herramientas creativas", "https://www.capcut.com/"],
    ["Descript", "Edición de audio y video basada en texto", "https://www.descript.com/"],
    ["Opus Clip", "Conversión de videos largos en clips cortos", "https://www.opus.pro/"],
    ["Wondershare Filmora", "Editor de video con herramientas de IA", "https://filmora.wondershare.com/"],
    ["Kapwing", "Editor colaborativo de video en línea", "https://www.kapwing.com/"],
    ["Canva", "Diseño y edición de videos y piezas para redes", "https://www.canva.com/"],
    ["Vizard", "Recorte y reutilización de videos largos", "https://vizard.ai/"],
    ["Submagic", "Subtítulos y edición de videos cortos", "https://www.submagic.co/"],
    ["Adobe Premiere", "Edición profesional de video", "https://www.adobe.com/products/premiere.html"],
    ["Wisecut", "Edición automática y limpieza de pausas", "https://www.wisecut.video/"],
    ["Krea", "Herramientas creativas de imagen y video con IA", "https://www.krea.ai/"],
    ["Freepik", "Recursos creativos y herramientas generativas", "https://www.freepik.com/"]
  ]},
];

export default function AIProviders() {
  const [checking, setChecking] = useState(false);
  const [localStatus, setLocalStatus] = useState(null);
  const [workflowText, setWorkflowText] = useState("");
  const [generationPrompt, setGenerationPrompt] = useState("");
  const [generationSeconds, setGenerationSeconds] = useState("8");
  const [generationFormat, setGenerationFormat] = useState("9:16");
  const [submitting, setSubmitting] = useState(false);
  const [job, setJob] = useState(null);
  const [jobMessage, setJobMessage] = useState("");
  const [workflowFileName, setWorkflowFileName] = useState("");
  const [voiceText, setVoiceText] = useState("");
  const [voiceLanguage, setVoiceLanguage] = useState("es");
  const [voiceStatus, setVoiceStatus] = useState(null);
  const [voiceBusy, setVoiceBusy] = useState(false);
  const [voiceMessage, setVoiceMessage] = useState("");
  const [assembling, setAssembling] = useState(false);
  const [assemblyMessage, setAssemblyMessage] = useState("");
  const [includeNarrationSubtitles, setIncludeNarrationSubtitles] = useState(true);
  async function checkLocalEngines() {
    setChecking(true);
    try {
      const [healthResponse, comfyResponse] = await Promise.all([
        localApiFetch("/api/health"),
        localApiFetch("/api/providers/comfyui/status")
      ]);
      if (!healthResponse.ok || !comfyResponse.ok) throw new Error("El servidor local respondió con un error.");
      const [health, comfy] = await Promise.all([healthResponse.json(), comfyResponse.json()]);
      setLocalStatus({ server: health, comfy });
    } catch (error) {
      setLocalStatus({ error: error.message || "No se pudo contactar el servidor local." });
    } finally {
      setChecking(false);
    }
  }
  async function checkPiper() {
    try { const response = await localApiFetch("/api/providers/piper/status"); const data = await response.json(); setVoiceStatus(data); }
    catch { setVoiceStatus({ available: false, note: "No se pudo consultar el servidor local." }); }
  }
  async function createVoice() {
    if (!voiceText.trim()) { setVoiceMessage("Escribe un texto para generar la voz."); return; }
    setVoiceBusy(true); setVoiceMessage("Generando voz local con Piper...");
    try {
      const response = await localApiFetch("/api/providers/piper/synthesize", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: voiceText, language: voiceLanguage }) });
      if (!response.ok) { const data = await response.json().catch(() => ({})); throw new Error(data.error || "No se pudo generar la voz."); }
      const blob = await response.blob(); const url = URL.createObjectURL(blob); const link = document.createElement("a"); link.href = url; link.download = "ai-shorts-voice-" + voiceLanguage + ".wav"; document.body.appendChild(link); link.click(); link.remove(); URL.revokeObjectURL(url); setVoiceMessage("Voz WAV generada y descargada.");
    } catch (error) { setVoiceMessage(error.message || "Error al generar la voz."); }
    finally { setVoiceBusy(false); }
  }
  async function importWorkflow(file) {
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) { setJobMessage("El workflow supera 4 MB."); return; }
    try {
      const text = await file.text();
      JSON.parse(text);
      setWorkflowText(text);
      setWorkflowFileName(file.name);
      setJobMessage("Workflow cargado. Comprueba que contiene {{PROMPT}} en el campo de texto positivo.");
    } catch { setJobMessage("El archivo no contiene JSON válido."); }
  }
  async function submitComfyJob() {
    let workflow;
    try { workflow = JSON.parse(workflowText); }
    catch { setJobMessage("Importa o pega un workflow JSON válido en formato API."); return; }
    if (!generationPrompt.trim()) { setJobMessage("Escribe qué video quieres generar."); return; }
    setSubmitting(true);
    setJob(null);
    setJobMessage("Enviando el trabajo a ComfyUI...");
    try {
      const response = await localApiFetch("/api/providers/comfyui/queue", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workflow, prompt: generationPrompt, seconds: Number(generationSeconds), format: generationFormat })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "No se pudo enviar el trabajo.");
      setJob({ promptId: data.promptId, status: "running", outputs: [] });
      setJobMessage("Trabajo enviado. ComfyUI está generando el resultado.");
    } catch (error) { setJobMessage(error.message || "No se pudo conectar con ComfyUI."); }
    finally { setSubmitting(false); }
  }
  async function assembleComfyVideos() {
    const videos = (job?.outputs || []).filter(output => output.kind === "videos");
    if (!videos.length) { setAssemblyMessage("No hay clips de video para montar."); return; }
    setAssembling(true);
    setAssemblyMessage("Preparando el MP4 y comprobando su calidad...");
    try {
      const response = await localApiFetch("/api/providers/comfyui/assemble", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          outputs: videos.map(({ filename, subfolder, type, kind }) => ({ filename, subfolder, type, kind })),
          format: generationFormat,
          voiceoverText: voiceText.trim(),
          voiceoverLanguage: voiceLanguage,
          subtitles: includeNarrationSubtitles ? buildNarrationSubtitles(voiceText, videos.length) : []
        })
      });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || "No se pudo montar el MP4.");
      }
      const blob = await response.blob();
      if (!blob.size || !blob.type.includes("video")) throw new Error("El servidor no devolvió un archivo de video válido.");
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "ai-shorts-studio-final.mp4";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 30000);
      const duration = response.headers.get("X-AI-Shorts-Duration");
      const voice = response.headers.get("X-AI-Shorts-Voiceover");
      setAssemblyMessage("MP4 verificado y descargado" + (duration ? " · " + duration + " s" : "") + (voice && voice !== "none" ? " · narración " + voice : "") + ". Calidad comprobada por el servidor.");
    } catch (error) {
      setAssemblyMessage(error.message || "No se pudo montar el MP4.");
    } finally {
      setAssembling(false);
    }
  }

  async function refreshComfyJob() {
    if (!job?.promptId) return;
    setJobMessage("Consultando el trabajo...");
    try {
      const response = await localApiFetch("/api/providers/comfyui/jobs/" + encodeURIComponent(job.promptId));
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "No se pudo consultar el trabajo.");
      setJob(data);
      setJobMessage(data.error || (data.status === "completed" ? "Generación terminada. Abre o guarda el resultado." : "El trabajo sigue en proceso. Vuelve a comprobar en un momento."));
    } catch (error) { setJobMessage(error.message || "No se pudo consultar ComfyUI."); }
  }

  useEffect(() => {
    if (!job?.promptId || job.status !== "running") return undefined;
    let cancelled = false;
    let timer;
    let attempts = 0;
    const poll = async () => {
      attempts += 1;
      if (attempts > 180) {
        if (!cancelled) {
          setJob(current => current?.promptId === job.promptId ? { ...current, status: "timeout" } : current);
          setJobMessage("La comprobación automática llegó a 15 minutos. El trabajo puede seguir en ComfyUI; pulsa «Comprobar ahora» para consultar manualmente.");
        }
        return;
      }
      try {
        const response = await localApiFetch("/api/providers/comfyui/jobs/" + encodeURIComponent(job.promptId));
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "No se pudo consultar el trabajo.");
        if (cancelled) return;
        setJob(data);
        if (data.status === "completed") {
          setJobMessage("Generación terminada. Abre o guarda el resultado.");
        } else if (data.status === "failed") {
          setJobMessage(data.error || "ComfyUI no pudo completar la generación.");
        } else {
          setJobMessage("ComfyUI está generando. La comprobación se repetirá automáticamente.");
          timer = setTimeout(poll, 5000);
        }
      } catch (error) {
        if (cancelled) return;
        setJobMessage((error.message || "No se pudo consultar ComfyUI.") + " Reintentando automáticamente...");
        timer = setTimeout(poll, 8000);
      }
    };
    timer = setTimeout(poll, 2500);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [job?.promptId, job?.status]);
  return (
    <section className="ai-hub panel" id="ai-hub">
      <div className="ai-hub-heading">
        <div><span className="step">04</span><div><p className="eyebrow">CENTRO DE INTEGRACIONES</p><h2>Conecta tus IA favoritas</h2></div></div>
        <span className="ai-count">{groups.reduce((total, group) => total + group.items.length, 0)} herramientas catalogadas</span>
      </div>
      <p className="ai-hub-intro">Usa Claude y ChatGPT normales como asistentes creativos para desarrollar ideas, guiones, personajes, diálogos, storyboards y prompts. También explora un directorio ampliado de 50 plataformas de video, avatares, edición y diseño. Los enlaces abren los servicios oficiales; no significan que sus motores estén conectados ni que sean gratuitos. Los asistentes de texto no renderizan videos por sí solos.</p>
      <section className="recommended-stack" aria-labelledby="recommended-stack-title">
        <div className="recommended-stack-heading">
          <div><p className="eyebrow">SELECCIÓN PARA ESTE PROYECTO</p><h3 id="recommended-stack-title">Las que sí vale la pena priorizar</h3></div>
          <span>8 piezas · no 50 integraciones duplicadas</span>
        </div>
        <p className="recommended-stack-intro">La mejor combinación es un motor de video en la nube para calidad, un flujo abierto para experimentar y nuestro propio editor para terminar el MP4.</p>
        <div className="recommended-stack-grid">
          <article className="recommended-tool recommended-primary"><span className="recommended-tag">Primera integración API</span><strong>Runway Dev</strong><p>Una sola API y un Model Router para acceder a modelos de varios laboratorios. Es la ruta más práctica para comparar calidad sin programar 10 conectores distintos. El uso se cobra por generación.</p><a href="https://dev.runwayml.com/pricing" target="_blank" rel="noreferrer">API y precios ↗</a></article>
          <article className="recommended-tool"><span className="recommended-tag">Alternativa premium</span><strong>Kling 4.0</strong><p>Muy buena opción para clips con referencias, keyframes y continuidad visual. Lo conectaremos como proveedor separado si aporta ventajas frente al modelo elegido en Runway.</p><a href="https://kling.ai/document-api/quickStart/productIntroduction/overview" target="_blank" rel="noreferrer">API oficial ↗</a></article>
          <article className="recommended-tool"><span className="recommended-tag">Modelo abierto avanzado</span><strong>LTX-2.5</strong><p>Destaca por escenas multi-shot y audio/video sincronizados. Conviene usarlo en GPU remota; no es realista instalarlo en una laptop básica.</p><a href="https://docs.ltx.io/models/ltx-2-5" target="_blank" rel="noreferrer">Modelo y requisitos ↗</a></article>
          <article className="recommended-tool"><span className="recommended-tag">Modelo abierto alternativo</span><strong>Wan 2.2 + ComfyUI</strong><p>Para flujos personalizables de texto/imagen a video. ComfyUI coordina nodos y modelos; no genera por sí solo y necesita una GPU potente.</p><a href="https://github.com/Wan-Video/Wan2.2" target="_blank" rel="noreferrer">Código y modelos ↗</a></article>
          <article className="recommended-tool"><span className="recommended-tag">Nuestro renderizador</span><strong>HyperFrames + FFmpeg</strong><p>Para montar escenas, títulos, subtítulos, audio, transiciones y exportar el video final a 1080p/30 FPS. No es un modelo generativo.</p><a href="https://github.com/heygen-com/hyperframes" target="_blank" rel="noreferrer">HyperFrames ↗</a></article>
          <article className="recommended-tool"><span className="recommended-tag">Voces sin API de pago</span><strong>Piper</strong><p>Se queda como opción local para narración en español e inglés, usando un modelo de voz por idioma.</p><a href="https://github.com/rhasspy/piper" target="_blank" rel="noreferrer">Piper ↗</a></article>
          <article className="recommended-tool"><span className="recommended-tag">Avatares opcionales</span><strong>Hedra</strong><p>Interesante para personajes expresivos y presentadores. Lo dejamos como módulo opcional, no como motor principal de todas las escenas.</p><a href="https://www.hedra.com/" target="_blank" rel="noreferrer">Sitio oficial ↗</a></article>
          <article className="recommended-tool"><span className="recommended-tag">Edición visual extra</span><strong>DaVinci Resolve / CapCut</strong><p>Herramientas externas útiles para retoques manuales. No hace falta integrarlas para que nuestro editor exporte videos.</p><a href="https://www.capcut.com/" target="_blank" rel="noreferrer">CapCut ↗</a></article>
        </div>
        <p className="recommended-stack-warning"><strong>Transparencia:</strong> solo Piper, ComfyUI y el renderizador local tienen una base de integración en el proyecto. Runway, Kling, LTX-2.5 y Hedra todavía necesitan conexión real, credenciales privadas y, salvo que exista una cuota promocional, pueden costar dinero. No se hará ninguna compra ni generación de pago automáticamente.</p>
      </section>
      <div className="local-engine-check">
        <div>
          <strong>Comprobar motores locales</strong>
          <p>Verifica que el servidor de render esté encendido y si ComfyUI responde en este equipo. Esto detecta ComfyUI; no instala modelos ni genera clips por sí solo.</p>
        </div>
        <button type="button" onClick={checkLocalEngines} disabled={checking}>{checking ? "Comprobando..." : "Comprobar ahora"}</button>
        {localStatus && <div className="local-engine-results" role="status">
          {localStatus.error ? <p className="engine-error">{localStatus.error} Ejecuta START-WINDOWS.bat y vuelve a comprobar.</p> : <>
            <p><strong>Servidor de render:</strong> {localStatus.server.ok ? "Disponible" : "No disponible"} · Cola: {localStatus.server.queue?.running || 0} activo(s), {localStatus.server.queue?.waiting || 0} en espera.</p>
            <p><strong>ComfyUI:</strong> {localStatus.comfy.available ? "Detectado en localhost:8188" : "No detectado (opcional)"}.</p>
            <small>{localStatus.comfy.note || "ComfyUI responde. Para generar, todavía hace falta cargar un workflow y modelos compatibles."}</small>
          </>}
        </div>}
      </div>
      <div className="piper-voice-panel">
        <div className="piper-heading"><div><strong>Generador de voz local · Piper</strong><p>Convierte diálogos en archivos WAV sin enviar el texto a servicios externos. Requiere instalar Piper y descargar un modelo de voz compatible.</p></div><button type="button" onClick={checkPiper}>Comprobar Piper</button></div>
        {voiceStatus && <p className={voiceStatus.available ? "piper-ok" : "piper-note"} role="status">{voiceStatus.available ? "Modelo configurado." : "No está listo."} {voiceStatus.note}</p>}
        <label className="comfyui-label">Idioma de la voz</label>
        <select className="piper-language" value={voiceLanguage} onChange={event => setVoiceLanguage(event.target.value)}><option value="es">Español</option><option value="en">English</option></select>
        <label className="comfyui-label">Texto para narración o diálogo (máximo 1500 caracteres)</label>
        <textarea rows="3" maxLength={1500} value={voiceText} onChange={event => setVoiceText(event.target.value)} placeholder="Escribe aquí la narración o el diálogo del personaje..." />
        <div className="piper-actions"><span>{voiceText.length}/1500</span><button type="button" onClick={createVoice} disabled={voiceBusy || !voiceText.trim()}>{voiceBusy ? "Generando..." : "Generar y descargar WAV"}</button></div>
        {voiceMessage && <p className="comfyui-message" role="status">{voiceMessage}</p>}
        <details className="comfyui-help"><summary>Configurar Piper en Windows</summary><ol><li>Instala Piper desde su repositorio oficial y descarga un modelo ONNX en español y otro en inglés (cada uno con su configuración si la distribución la incluye).</li><li>Configura PIPER_BIN, PIPER_MODEL_ES_PATH y PIPER_MODEL_EN_PATH en el entorno donde arrancas el servidor.</li><li>Reinicia AI Shorts Studio y pulsa «Comprobar Piper» para ver qué idiomas están listos.</li></ol><p>Cada idioma utiliza su propio modelo. Puedes descargar un WAV independiente o escribir la narración y usarla al montar el MP4 final desde los clips de ComfyUI.</p><a href="https://github.com/rhasspy/piper" target="_blank" rel="noreferrer">Documentación oficial de Piper</a></details>
      </div>
      <div className="comfyui-generator">
        <div className="comfyui-generator-heading">
          <div><strong>Generador local con ComfyUI</strong><p>Envía prompts a un workflow que tú importes desde ComfyUI. No descarga modelos ni incluye un workflow universal: los nodos y modelos dependen de tu instalación.</p></div>
          <span>Local · sin API de pago</span>
        </div>
        <label className="comfyui-label">Descripción del video</label>
        <textarea rows="3" value={generationPrompt} onChange={event => setGenerationPrompt(event.target.value)} placeholder="Ej.: Una animación 3D cinematográfica de un robot explorando una ciudad futurista al atardecer..." />
        <div className="comfyui-workflow-row">
          <label className="comfyui-label">Duración (1–60 segundos)
            <input type="number" min="1" max="60" step="1" value={generationSeconds} onChange={event => setGenerationSeconds(event.target.value)} />
          </label>
          <label className="comfyui-label">Formato de video
            <select value={generationFormat} onChange={event => setGenerationFormat(event.target.value)}>
              <option value="9:16">Vertical 9:16 · Shorts</option>
              <option value="16:9">Horizontal 16:9 · YouTube</option>
              <option value="1:1">Cuadrado 1:1</option>
            </select>
          </label>
        </div>
        <small>Salida objetivo: Full HD a 30 FPS. El workflow debe usar los marcadores de duración, fotogramas y resolución para recibir estos ajustes.</small>
        <div className="comfyui-workflow-row">
          <label className="comfyui-file">Importar workflow API JSON<input type="file" accept=".json,application/json" onChange={event => importWorkflow(event.target.files?.[0])} /></label>
          <span>{workflowFileName || "Ningún workflow cargado"}</span>
          <a href="/workflows/comfyui-basic-image-api.json" download>Descargar workflow de imagen de ejemplo</a>
        </div>
        <label className="comfyui-label">Workflow JSON (debe contener el marcador {"{{PROMPT}}"} en el prompt positivo)</label>
        <textarea rows="5" value={workflowText} onChange={event => setWorkflowText(event.target.value)} placeholder="Pega aquí el JSON exportado desde ComfyUI: Workflow → Export (API)." spellCheck="false" />
        <div className="comfyui-actions">
          <button type="button" onClick={submitComfyJob} disabled={submitting || !workflowText.trim() || !generationPrompt.trim() || !Number.isInteger(Number(generationSeconds)) || Number(generationSeconds) < 1 || Number(generationSeconds) > 60}>{submitting ? "Enviando..." : "Generar con ComfyUI"}</button>
          <button type="button" className="comfyui-refresh" onClick={refreshComfyJob} disabled={!job?.promptId || job.status === "completed" || job.status === "failed"}>Comprobar ahora</button>
          {job?.promptId && <small>ID: {job.promptId} · Estado: {job.status === "running" ? "Generando" : job.status === "completed" ? "Completado" : job.status === "failed" ? "Fallido" : job.status === "timeout" ? "Comprobación pausada" : "En espera"}</small> }
        </div>
        {jobMessage && <p className="comfyui-message" role="status">{jobMessage}</p>}
        {job?.outputs?.length > 0 && <div className="comfyui-outputs">
          {job.outputs.map((output, index) => <div className="comfyui-output-item" key={output.nodeId + "-" + index}>
            {output.kind === "videos" || output.kind === "gifs" ? <video controls preload="metadata" src={output.url} /> : output.kind === "images" ? <img loading="lazy" src={output.url} alt={"Resultado " + output.filename} /> : <audio controls preload="metadata" src={output.url} />}
            <a href={output.url} target="_blank" rel="noreferrer">Abrir o guardar · {output.filename}</a>
          </div>)}
        </div>}
        {job?.status === "completed" && job.outputs?.some(output => output.kind === "videos") && <div className="comfyui-assemble-panel">
          <strong>Montar video final MP4</strong>
          <p>Une los clips de ComfyUI, normaliza el formato y comprueba resolución, H.264, 30 FPS y audio. Si escribes una narración arriba, también la mezcla en el MP4.</p>
          <label className="comfyui-subtitle-toggle"><input type="checkbox" checked={includeNarrationSubtitles} onChange={event => setIncludeNarrationSubtitles(event.target.checked)} /> Añadir subtítulos de la narración (distribuidos por escena)</label>
          <small>Los subtítulos se calculan desde el texto escrito; no son una transcripción automática del audio.</small>
          <button type="button" onClick={assembleComfyVideos} disabled={assembling}>{assembling ? "Montando y verificando..." : "Montar y descargar MP4"}</button>
          {assemblyMessage && <p className="comfyui-message" role="status">{assemblyMessage}</p>}
        </div>}
        <details className="comfyui-help"><summary>¿Cómo preparo el workflow?</summary>
          <ol>
            <li>Instala y abre ComfyUI por separado en tu computadora.</li>
            <li>Prepara un workflow que genere imagen o video con modelos y nodos compatibles.</li>
            <li>En el nodo de texto positivo, sustituye el prompt por el marcador exacto <code>{"{{PROMPT}}"}</code>.</li>
            <li>Exporta el workflow en formato API, impórtalo aquí y escribe la descripción.</li>
            <li>Genera y comprueba el resultado. Los archivos aparecen en ComfyUI.</li>
          </ol>
          <p>La generación real depende de los modelos instalados y de la memoria de tu equipo. Empieza con un workflow ligero de imagen para comprobar la conexión.</p>
        </details>
      </div>
      <div className="ai-groups">
        {groups.map(group => <section className="ai-group" key={group.title}>
          <div className="ai-group-title"><h3>{group.title}</h3><p>{group.note}</p></div>
          <div className="ai-provider-grid">
            {group.items.map(([name, capability, url]) => <a className="ai-provider" href={url} target="_blank" rel="noreferrer" key={name}>
              <span className="ai-provider-icon">✦</span><span className="ai-provider-copy"><strong>{name}</strong><small>{capability}</small></span><span className="ai-provider-arrow">↗</span>
            </a>)}
          </div>
        </section>)}
      </div>
      <div className="ai-hub-notice"><strong>Estado: directorio de 50 plataformas añadido. Los enlaces están catalogados, pero sus APIs no quedan conectadas automáticamente; HyperFrames sigue siendo una herramienta de composición/render, no un modelo generativo.</strong><span>Claude y ChatGPT abren sus sitios oficiales en otra pestaña para usarlos normalmente. Para llamarlos desde dentro de esta aplicación se necesita integrar sus APIs en un backend y configurar claves privadas. Para generar el archivo de video se necesita además un motor de video (por ejemplo Veo, Runway o Kling). Los asistentes de texto ayudan a planificar y escribir, pero no sustituyen ese motor. Revisa límites y posibles costos; nunca publiques claves API en GitHub.</span></div>
    </section>
  );
}
