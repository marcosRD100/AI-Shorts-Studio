import { useState } from "react";
import "./ai-providers.css";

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
  ]}
];

export default function AIProviders() {
  const [checking, setChecking] = useState(false);
  const [localStatus, setLocalStatus] = useState(null);
  async function checkLocalEngines() {
    setChecking(true);
    try {
      const [healthResponse, comfyResponse] = await Promise.all([
        fetch("http://127.0.0.1:4174/api/health"),
        fetch("http://127.0.0.1:4174/api/providers/comfyui/status")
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
  return (
    <section className="ai-hub panel" id="ai-hub">
      <div className="ai-hub-heading">
        <div><span className="step">04</span><div><p className="eyebrow">CENTRO DE INTEGRACIONES</p><h2>Conecta tus IA favoritas</h2></div></div>
        <span className="ai-count">{groups.reduce((total, group) => total + group.items.length, 0)} herramientas catalogadas</span>
      </div>
      <p className="ai-hub-intro">Usa Claude y ChatGPT normales como asistentes creativos para desarrollar ideas, guiones, personajes, diálogos, storyboards y prompts. También explora motores especializados para generar clips 2D/3D, voces y música. Los asistentes de texto no renderizan videos por sí solos.</p>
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
      <div className="ai-hub-notice"><strong>Estado: catálogo de herramientas actualizado; HyperFrames está añadido como herramienta CLI en el proyecto. Los modelos externos y sus APIs aún requieren configuración.</strong><span>Claude y ChatGPT abren sus sitios oficiales en otra pestaña para usarlos normalmente. Para llamarlos desde dentro de esta aplicación se necesita integrar sus APIs en un backend y configurar claves privadas. Para generar el archivo de video se necesita además un motor de video (por ejemplo Veo, Runway o Kling). Los asistentes de texto ayudan a planificar y escribir, pero no sustituyen ese motor. Revisa límites y posibles costos; nunca publiques claves API en GitHub.</span></div>
    </section>
  );
}
