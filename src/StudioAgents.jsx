import { useState } from "react";
import { localApiFetch, isPublicWeb } from "./runtime.js";

export default function StudioAgents() {
  const [prompt, setPrompt] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [results, setResults] = useState([]);
  async function run() {
    if (busy || !prompt.trim()) return;
    setBusy(true); setError(""); setResults([]);
    try {
      const res = await localApiFetch("/api/agents/workflow", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "No se pudo completar el flujo.");
      setResults(data.stages || []);
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }
  return <section className="panel" id="studio-agents">
    <h2>Agentes de producción</h2>
    <p>Planificador, director y revisor trabajan en cadena con el proveedor de texto configurado. Cada ejecución realiza tres solicitudes y puede consumir cuota o generar costos. No publica ni renderiza videos.</p>
    <label>Idea del video
      <textarea value={prompt} onChange={e => setPrompt(e.target.value)} maxLength={4000} rows={4} placeholder="Describe tu video corto..." />
    </label>
    <button type="button" disabled={busy || !prompt.trim() || isPublicWeb} onClick={run}>{busy ? "Trabajando..." : "Ejecutar agentes"}</button>
    {isPublicWeb && <p>Disponible en el servidor local.</p>}
    {error && <p role="alert">{error}</p>}
    {results.map(item => <article key={item.id}><h3>{item.name}</h3><p style={{whiteSpace:"pre-wrap"}}>{item.content}</p></article>)}
  </section>;
}
