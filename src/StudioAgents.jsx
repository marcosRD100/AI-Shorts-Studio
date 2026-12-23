import { useEffect, useState } from "react";
import { localApiFetch, isPublicWeb } from "./runtime.js";

export default function StudioAgents() {
  const [prompt, setPrompt] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [results, setResults] = useState([]);
  const [videoUrl, setVideoUrl] = useState("");
  const [storyboard, setStoryboard] = useState(null);
  const [providerStatus, setProviderStatus] = useState(null);

  useEffect(() => {
    if (isPublicWeb) return;
    let active = true;
    Promise.all([
      localApiFetch("/api/models/status").then(response => response.json()),
      localApiFetch("/api/models/gemini/status").then(response => response.json())
    ]).then(([primary, gemini]) => { if (active) setProviderStatus({ primary, gemini }); }).catch(() => {});
    return () => { active = false; };
  }, []);

  useEffect(() => () => { if (videoUrl) URL.revokeObjectURL(videoUrl); }, [videoUrl]);

  async function run() {
    if (busy || !prompt.trim()) return;
    setBusy(true); setError(""); setResults([]); setStoryboard(null);
    if (videoUrl) URL.revokeObjectURL(videoUrl);
    setVideoUrl("");
    try {
      const res = await localApiFetch("/api/agents/workflow", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "No se pudo completar el flujo de agentes.");
      setResults(data.stages || []);
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }

  async function createVideo() {
    if (busy || !prompt.trim()) return;
    setBusy(true); setError(""); setVideoUrl(""); setStoryboard(null);
    try {
      const planResponse = await localApiFetch("/api/agents/create-video", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt })
      });
      const plan = await planResponse.json();
      if (!planResponse.ok) throw new Error(plan.error || "El agente no pudo crear el storyboard.");
      setStoryboard(plan.storyboard);
      const renderResponse = await localApiFetch("/api/render", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(plan.storyboard)
      });
      if (!renderResponse.ok) {
        const failure = await renderResponse.json().catch(() => ({}));
        throw new Error(failure.error || "El motor local no pudo renderizar el MP4.");
      }
      const blob = await renderResponse.blob();
      if (!blob.size) throw new Error("El motor devolvió un video vacío.");
      setVideoUrl(URL.createObjectURL(blob));
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }

  return <section className="panel" id="studio-agents">
    <h2>Agentes de producción</h2>
    <p>Equipo de 16 agentes especializados: investigación, verificación de hechos, guion, retención, ingeniería de prompts visuales, storyboard, recursos visuales, continuidad, miniaturas, dirección de animación, sonido, subtítulos, accesibilidad, optimización para Shorts, originalidad y revisión. El creador genera escenas con 11 movimientos y 5 transiciones, y solicita al motor HyperFrames un MP4 animado. Gemini puede actuar como respaldo si está configurado y el proveedor principal falla. Para clips generativos reales se requiere ComfyUI y modelos compatibles.</p>
    {providerStatus && <p className="agent-provider-status">Proveedor principal: {providerStatus.primary.provider || "no configurado"} ({providerStatus.primary.available ? "conectado" : "sin conexión"}). Gemini: {providerStatus.gemini.configured ? "clave configurada; cuota por verificar" : "no configurado"}. Ollama local no consume créditos API, pero utiliza la memoria y el procesador del equipo.</p>}
    <label>Idea del video
      <textarea value={prompt} onChange={e => setPrompt(e.target.value)} maxLength={3000} rows={4} placeholder="Ej.: un Short de 45 segundos sobre un misterio del océano, con gancho, narración y final sorprendente..." />
    </label>
    <div className="agent-actions">
      <button type="button" disabled={busy || !prompt.trim() || isPublicWeb} onClick={run}>{busy ? "Trabajando..." : "Ejecutar agentes de planificación"}</button>
      <button type="button" disabled={busy || !prompt.trim() || isPublicWeb} onClick={createVideo}>{busy ? "Creando video..." : "Crear video MP4"}</button>
    </div>
    {isPublicWeb && <p>Disponible al ejecutar el servidor local.</p>}
    {error && <p role="alert">{error}</p>}
    {results.map(item => <article key={item.id}><h3>{item.name}</h3><p>{item.provider || "Proveedor"} · {item.model || "Modelo"}{item.fallbackUsed ? " · respaldo Gemini" : ""}</p><p style={{whiteSpace:"pre-wrap"}}>{item.content}</p></article>)}
    {storyboard && <article><h3>Storyboard validado</h3><p>{storyboard.project} · {storyboard.scenes.length} escenas · {storyboard.format}</p><ul>{storyboard.scenes.map((scene, index) => <li key={index}>Escena {index + 1}: {scene.animation || "fade"} · transición {scene.transition || "fade"}</li>)}</ul></article>}
    {videoUrl && <article className="agent-video-result"><h3>Video terminado</h3><video controls playsInline src={videoUrl} style={{width:"100%",maxWidth:360,borderRadius:12}} /><p><a href={videoUrl} download={(storyboard?.project || "ai-shorts-studio").replace(/[^a-z0-9-_]/gi,"-") + ".mp4"}>Descargar MP4</a></p></article>}
  </section>;
}
