import { useMemo, useState } from "react";
import "./ai-orchestrator.css";

const roles = [
  { id: "director", title: "Director creativo", task: "Idea, concepto, tono y estructura narrativa", options: ["ChatGPT", "Claude", "Gemini"] },
  { id: "script", title: "Guionista y diálogos", task: "Guion, diálogos naturales y continuidad", options: ["Claude", "ChatGPT", "Gemini", "DeepSeek"] },
  { id: "visual", title: "Director visual 2D/3D", task: "Diseño de personajes, escenarios, cámara y prompts visuales", options: ["ChatGPT", "Claude", "Gemini", "FLUX"] },
  { id: "video", title: "Generador de video", task: "Render de escenas y movimiento a partir de prompts/referencias", options: ["Veo", "Runway", "Kling", "Luma", "ComfyUI"] },
  { id: "voice", title: "Voces y doblaje", task: "Narración, voces de personajes y sincronización cuando esté disponible", options: ["ElevenLabs", "Cartesia", "PlayHT", "Whisper"] },
  { id: "sound", title: "Música y sonido", task: "Música, ambiente y efectos sonoros", options: ["Stable Audio", "Suno", "Udio", "Mubert"] },
  { id: "editor", title: "Editor y montaje", task: "Unir clips, subtítulos, ritmo, mezcla y exportación", options: ["FFmpeg", "Remotion", "ChatGPT"] },
  { id: "review", title: "Control de calidad", task: "Revisar coherencia, errores, audio, subtítulos y resultado final", options: ["Claude", "ChatGPT", "Gemini"] },
  { id: "devagents", title: "Agentes de código y automatización", task: "Ayudar a desarrollar funciones, integrar herramientas, revisar código y automatizar flujos; no generan el video final", options: ["OpenCode", "Claude Code", "OpenAI Codex", "Gemini CLI", "OpenHands", "Goose", "Cline", "Roo Code"] },
  { id: "router", title: "Enrutador de modelos y APIs", task: "Conectar y dirigir solicitudes a distintos modelos/proveedores desde una capa de backend", options: ["OmniRoute", "LiteLLM", "OpenRouter", "Portkey"] }
];

export default function AIOrchestrator() {
  const [mode, setMode] = useState("auto");
  const [parallel, setParallel] = useState(4);
  const [brief, setBrief] = useState("");
  const [assignments, setAssignments] = useState(Object.fromEntries(roles.map(role => [role.id, role.options[0]])));
  const [enabled, setEnabled] = useState(Object.fromEntries(roles.map(role => [role.id, true])));
  const [copied, setCopied] = useState(false);

  const activeRoles = useMemo(() => roles.filter(role => enabled[role.id]), [enabled]);
  const plan = useMemo(() => {
    const lines = [
      "AI SHORTS STUDIO — PLAN DE TRABAJO MULTI-IA",
      "Modo: " + (mode === "auto" ? "Preselección recomendada por especialidad" : "Asignación manual"),
      "Máximo de tareas simultáneas: " + parallel,
      "Solicitud: " + (brief.trim() || "Pendiente de describir"),
      "",
      ...activeRoles.map((role, index) => (index + 1) + ". " + role.title + " — " + assignments[role.id] + "\n   Tarea: " + role.task),
      "",
      "Regla de coordinación: cada especialista trabaja solo en su entregable; las tareas independientes pueden ejecutarse en paralelo. El editor espera los recursos necesarios y el control de calidad revisa el resultado antes de exportar.",
      "Estado: este plan organiza el trabajo, pero la ejecución automática requiere conectar las APIs y el backend seguro de cada proveedor."
    ];
    return lines.join("\n");
  }, [mode, parallel, brief, assignments, activeRoles]);

  async function copyPlan() {
    try {
      await navigator.clipboard.writeText(plan);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section className="orchestrator-panel panel" id="ai-orchestrator">
      <div className="orchestrator-heading">
        <div><span className="step">08</span><div><p className="eyebrow">ORQUESTADOR MULTI-IA</p><h2>Configura tu equipo de IA</h2></div></div>
        <span className="orchestrator-pill">Distribución por especialidad</span>
      </div>
      <p className="orchestrator-intro">Organiza cada solicitud como un equipo de producción: modelos creativos, generadores de video, audio, control de calidad, agentes de código y pasarelas como OmniRoute/LiteLLM. Los agentes de código construyen el estudio; los motores de video crean los clips. Son funciones distintas.</p>
      <div className="orchestrator-controls">
        <label>Modo de asignación<select value={mode} onChange={event => setMode(event.target.value)}><option value="auto">Recomendado · selección inicial por especialidad</option><option value="manual">Manual · elegir cada IA</option></select></label>
        <label>Máximo de tareas en paralelo <strong>{parallel}</strong><input type="range" min="1" max="8" value={parallel} onChange={event => setParallel(Number(event.target.value))} /></label>
      </div>
      <label className="orchestrator-brief">¿Qué quieres crear?<textarea value={brief} onChange={event => setBrief(event.target.value)} placeholder="Ej.: Un corto animado 3D de aventura, con dos personajes, diálogos en español y formato vertical..." rows="3" /></label>
      <div className="orchestrator-roles">
        {roles.map(role => <article className="orchestrator-role" key={role.id}>
          <label className="orchestrator-role-enable"><input type="checkbox" checked={enabled[role.id]} onChange={event => setEnabled(current => ({ ...current, [role.id]: event.target.checked }))} /><span><strong>{role.title}</strong><small>{role.task}</small></span></label>
          <label className="orchestrator-select">IA asignada<select value={assignments[role.id]} disabled={mode === "auto"} onChange={event => setAssignments(current => ({ ...current, [role.id]: event.target.value }))}>{role.options.map(option => <option key={option}>{option}</option>)}</select></label>
        </article>)}
      </div>
      <div className="orchestrator-plan">
        <div><strong>Plan de producción</strong><span>{activeRoles.length} especialidades activas · hasta {parallel} en paralelo</span></div>
        <button type="button" onClick={copyPlan}>{copied ? "Plan copiado" : "Copiar plan de trabajo"}</button>
      </div>
      <p className="orchestrator-disclaimer"><strong>Estado actual: configurador de equipo, no ejecución multi-IA todavía.</strong> Esta sección permite definir y copiar la distribución. Para que las IA realmente reciban tareas, trabajen simultáneamente, compartan resultados y entreguen el video, falta conectar las APIs de cada proveedor mediante un backend seguro con cola de trabajos, seguimiento, control de costos y manejo de errores. No se simula que ya están trabajando.</p>
    </section>
  );
}
