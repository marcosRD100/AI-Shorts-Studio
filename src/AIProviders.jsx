const groups = [
  { title: "Video e imagen a video", note: "Para generar clips, animar imágenes y crear escenas.", items: [
    ["Google Veo", "Video generativo", "https://deepmind.google/models/veo/"],
    ["Runway", "Video generativo y edición", "https://runwayml.com/"],
    ["Kling AI", "Video e imagen a video", "https://klingai.com/"],
    ["Luma Dream Machine", "Video generativo", "https://lumalabs.ai/dream-machine"],
    ["Pika", "Video y efectos creativos", "https://pika.art/"],
    ["MiniMax Hailuo", "Video generativo", "https://hailuoai.video/"],
    ["OpenAI", "Modelos creativos y video según disponibilidad", "https://openai.com/"],
    ["Adobe Firefly", "Video e imagen generativa", "https://firefly.adobe.com/"],
    ["PixVerse", "Video generativo", "https://pixverse.ai/"]
  ]},
  { title: "Imágenes y personajes", note: "Para crear fondos, personajes, miniaturas y recursos visuales.", items: [
    ["Black Forest Labs FLUX", "Generación de imágenes", "https://blackforestlabs.ai/"],
    ["Stability AI", "Imágenes y modelos generativos", "https://stability.ai/"],
    ["Midjourney", "Arte e imágenes", "https://www.midjourney.com/"],
    ["Ideogram", "Imágenes y texto visual", "https://ideogram.ai/"],
    ["Leonardo AI", "Imágenes y recursos de diseño", "https://leonardo.ai/"],
    ["Recraft", "Diseño e ilustración", "https://www.recraft.ai/"],
    ["Replicate", "Catálogo de modelos de imagen y video", "https://replicate.com/"],
    ["Hugging Face", "Modelos abiertos", "https://huggingface.co/models"]
  ]},
  { title: "Voces, doblaje y audio", note: "Para narración, voces sintéticas, doblaje y limpieza de audio.", items: [
    ["ElevenLabs", "Voces y doblaje", "https://elevenlabs.io/"],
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
  { title: "Guiones, ideas y modelos de texto", note: "Para escribir guiones, resumir, traducir y preparar prompts.", items: [
    ["OpenAI", "Modelos de texto", "https://platform.openai.com/"],
    ["Anthropic Claude", "Modelos de texto y razonamiento", "https://www.anthropic.com/"],
    ["Google Gemini", "Modelos multimodales", "https://ai.google.dev/"],
    ["Mistral", "Modelos de texto", "https://mistral.ai/"],
    ["Groq", "Inferencia de modelos", "https://groq.com/"],
    ["Cohere", "Modelos de lenguaje", "https://cohere.com/"],
    ["DeepSeek", "Modelos de texto y código", "https://www.deepseek.com/"],
    ["OpenRouter", "Acceso a múltiples modelos", "https://openrouter.ai/"]
  ]},
  { title: "Pasarelas y herramientas para desarrolladores", note: "Infraestructura para conectar proveedores sin exponer claves.", items: [
    ["OmniRoute", "Enrutamiento de modelos", "https://github.com/cheaper-inference/OmniRoute"],
    ["OpenCode", "Agente de programación para desarrollar el proyecto", "https://opencode.ai/"],
    ["fal.ai", "API de modelos generativos", "https://fal.ai/"],
    ["Together AI", "Inferencia de modelos", "https://www.together.ai/"],
    ["Fireworks AI", "Inferencia de modelos", "https://fireworks.ai/"],
    ["Cloudflare Workers AI", "Ejecución de modelos", "https://developers.cloudflare.com/workers-ai/"]
  ]}
];

export default function AIProviders() {
  return (
    <section className="ai-hub panel" id="ai-hub">
      <div className="ai-hub-heading">
        <div><span className="step">04</span><div><p className="eyebrow">CENTRO DE INTEGRACIONES</p><h2>Conecta tus IA favoritas</h2></div></div>
        <span className="ai-count">{groups.reduce((total, group) => total + group.items.length, 0)} herramientas catalogadas</span>
      </div>
      <p className="ai-hub-intro">Explora servicios para video, imágenes, voces, música y guiones. Abre sus páginas oficiales para revisar funciones, disponibilidad y planes.</p>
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
      <div className="ai-hub-notice"><strong>Estado de conexión: catálogo, no conectores activos.</strong><span>Estas herramientas todavía no envían trabajos desde AI Shorts Studio. Para activarlas hay que programar sus conectores en un backend seguro y configurar las credenciales allí; no publiques claves API en GitHub.</span></div>
    </section>
  );
}
