import StudioAgents from "./StudioAgents.jsx";
import { useMemo, useState } from "react";
import "./developer-tools.css";

const tools = [
  { name: "Claude Code", kind: "Agente de programación", detail: "Trabaja en un proyecto desde la terminal, entiende archivos y puede proponer cambios.", url: "https://docs.anthropic.com/en/docs/claude-code/overview", tag: "Terminal" },
  { name: "OpenCode", kind: "Agente de programación", detail: "Agente de código de código abierto para trabajar con distintos modelos.", url: "https://opencode.ai/", tag: "Open source" },
  { name: "OpenAI Codex", kind: "Agente de programación", detail: "Ayuda a implementar tareas de software y revisar cambios.", url: "https://openai.com/codex/", tag: "Agente" },
  { name: "Gemini CLI", kind: "Agente de programación", detail: "Asistente de código desde la terminal con modelos Gemini.", url: "https://github.com/google-gemini/gemini-cli", tag: "Terminal" },
  { name: "Cursor", kind: "Editor con IA", detail: "Editor de código con chat, edición contextual y ayuda sobre el repositorio.", url: "https://cursor.com/", tag: "Editor" },
  { name: "Windsurf", kind: "Editor con IA", detail: "Entorno de desarrollo con asistencia de IA integrada.", url: "https://windsurf.com/", tag: "Editor" },
  { name: "Cline", kind: "Agente para VS Code", detail: "Agente extensible que puede ayudar a modificar y probar proyectos.", url: "https://github.com/cline/cline", tag: "Extensión" },
  { name: "Roo Code", kind: "Agente para VS Code", detail: "Asistente configurable para tareas de programación dentro del editor.", url: "https://roocode.com/", tag: "Extensión" },
  { name: "Continue", kind: "Asistente open source", detail: "Asistencia de código y chat integrada en editores compatibles.", url: "https://www.continue.dev/", tag: "Open source" },
  { name: "Aider", kind: "Agente de terminal", detail: "Asistente de programación que trabaja con repositorios Git.", url: "https://aider.chat/", tag: "Terminal" },
  { name: "OpenHands", kind: "Agente autónomo", detail: "Agente abierto para tareas de ingeniería de software en un entorno controlado.", url: "https://www.all-hands.dev/", tag: "Open source" },
  { name: "Goose", kind: "Agente autónomo", detail: "Agente local y extensible que puede usar herramientas y modelos configurados.", url: "https://block.github.io/goose/", tag: "Open source" },
  { name: "Plandex", kind: "Agente de terminal", detail: "Agente para planificar e implementar cambios amplios en proyectos.", url: "https://plandex.ai/", tag: "Terminal" },
  { name: "Mentat", kind: "Agente de terminal", detail: "Agente de código abierto para colaborar con cambios en repositorios.", url: "https://github.com/AbanteAI/mentat", tag: "Open source" }
];

const starterPrompt = "Actúa como ingeniero senior de software y trabaja dentro del repositorio AI-Shorts-Studio. Primero inspecciona la estructura, explica el plan y revisa las pruebas existentes. Implementa cambios pequeños y funcionales, no solo documentación. Objetivo: convertir el proyecto en un estudio de creación audiovisual con editor multipista, storyboard, escenas 2D/3D, personajes consistentes, diálogos, voces, subtítulos, audio y exportación. No afirmes que una API está conectada si no lo está. Nunca expongas claves API en el frontend ni las guardes en Git. Usa variables de entorno en un backend seguro, valida entradas, controla costos y añade pruebas. No rompas las funciones actuales. Ejecuta npm run build y las pruebas disponibles; informa exactamente qué funciona, qué falta y qué archivos cambiaste.";

export default function DeveloperTools() {
  const [copied, setCopied] = useState(false);
  const [filter, setFilter] = useState("Todas");
  const visible = useMemo(() => filter === "Todas" ? tools : tools.filter(tool => tool.kind.includes(filter)), [filter]);
  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(starterPrompt);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  }
  return (
    <section className="developer-panel panel" id="developer-tools">
      <div className="developer-heading">
        <div><span className="step">05</span><div><p className="eyebrow">LABORATORIO DE DESARROLLO</p><h2>Programa el estudio con IA</h2></div></div>
        <span className="developer-count">{tools.length} herramientas</span>
      </div>
      <p className="developer-intro">Usa agentes de programación para construir funciones, corregir errores, crear componentes y mejorar este repositorio. Son herramientas de desarrollo: no generan el video final por sí solas.</p>
      <StudioAgents />
      <div className="developer-filters" role="group" aria-label="Filtrar herramientas">
        {["Todas", "Agente", "Editor", "Extensión", "open source"].map(item => <button key={item} className={filter === item ? "active" : ""} onClick={() => setFilter(item)}>{item}</button>)}
      </div>
      <div className="developer-grid">
        {visible.map(tool => <a className="developer-tool" href={tool.url} target="_blank" rel="noreferrer" key={tool.name}>
          <span className="developer-tool-top"><strong>{tool.name}</strong><small>{tool.tag}</small></span>
          <span className="developer-kind">{tool.kind}</span>
          <span className="developer-detail">{tool.detail}</span>
          <span className="developer-open">Sitio oficial ↗</span>
        </a>)}
      </div>
      <div className="developer-prompt">
        <div><strong>Prompt inicial para un agente de código</strong><p>Copia estas instrucciones y pégalas en Claude Code, OpenCode, Codex u otro agente que tengas instalado y configurado.</p></div>
        <button onClick={copyPrompt}>{copied ? "✓ Copiado" : "Copiar prompt"}</button>
        <pre>{starterPrompt}</pre>
      </div>
      <p className="developer-disclaimer">Disponibilidad, planes, límites y requisitos de cuenta dependen de cada herramienta. Algunas pueden requerir instalación o servicios de pago. Esta sección es un directorio y generador de instrucciones; no ejecuta agentes dentro de AI Shorts Studio.</p>
    </section>
  );
}
