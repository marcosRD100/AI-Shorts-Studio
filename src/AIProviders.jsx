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
      <p className="ai-hub-intro">Explora proveedores con APIs para clips animados 2D/3D, voces, música y guiones. El objetivo es crear historias completas con personajes, diálogos entre ellos, voces diferenciadas, subtítulos y escenas animadas. Revisa límites y costos antes de generar.</p>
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
      <div className="ai-hub-notice"><strong>Estado: proveedores identificados; todavía no conectados.</strong><span>Objetivo: videos 2D/3D con escenas en movimiento, personajes consistentes y diálogos multi-personaje → voces por personaje y lip-sync cuando el modelo lo soporte → música, subtítulos y montaje MP4. Kling 4.0 anuncia clips de hasta 30 s por generación; otros modelos tienen límites distintos. Para activarlos hay que crear un backend seguro, guardar las claves allí y revisar el costo de cada trabajo. Nunca publiques claves API en GitHub.</span></div>
    </section>
  );
}
