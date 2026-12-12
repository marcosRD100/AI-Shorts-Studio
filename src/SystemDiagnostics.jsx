import { useState } from "react";
import { localApiFetch, isPublicWeb } from "./runtime.js";
import "./system-diagnostics.css";

const labels = [
  ["node", "Node.js", value => value.version + " · requiere " + value.required],
  ["ffmpeg", "FFmpeg", () => "Necesario para unir y exportar clips"],
  ["ffprobe", "FFprobe", () => "Verifica duración y propiedades del video"],
  ["piper", "Piper TTS", () => "Motor opcional de voz local"],
  ["comfyui", "ComfyUI", () => "Servidor opcional de generación local"]
];

function StatusRow({ label, ok, detail, warning = false, attention = false, readyLabel = "Listo", warningLabel = "Opcional" }) {
  const state = attention && !ok ? "attention" : ok ? "ready" : warning ? "optional" : "missing";
  return <div className="diagnostic-row">
    <span className={"diagnostic-indicator " + state} aria-hidden="true" />
    <div><strong>{label}</strong><small>{detail}</small></div>
    <span className={"diagnostic-state " + state}>{ok ? readyLabel : attention ? "Atención" : warning ? warningLabel : "Falta"}</span>
  </div>;
}

export default function SystemDiagnostics() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  async function check() {
    setLoading(true);
    setError("");
    try {
      const response = await localApiFetch("/api/diagnostics");
      if (!response.ok) throw new Error("El servidor respondió con HTTP " + response.status);
      setResult(await response.json());
    } catch (cause) {
      setError(cause.message || "No se pudo consultar el diagnóstico.");
      setResult(null);
    } finally {
      setLoading(false);
    }
  }
  return <section className="system-diagnostics panel" id="system-diagnostics">
    <div className="system-diagnostics-heading">
      <div><span className="step">06</span><div><p className="eyebrow">REVISIÓN DEL EQUIPO</p><h2>Diagnóstico del sistema</h2></div></div>
      <button type="button" onClick={check} disabled={loading || isPublicWeb}>{loading ? "Revisando..." : "Comprobar equipo"}</button>
    </div>
    <p className="diagnostic-intro">Comprueba si tu PC tiene las herramientas locales necesarias antes de intentar generar y montar un video. No instala programas ni descarga modelos.</p>
    {isPublicWeb ? <p className="diagnostic-message">El diagnóstico está disponible al ejecutar el servidor local en tu PC. GitHub Pages solo muestra la interfaz pública.</p> :
      <>{error && <p className="diagnostic-message error" role="alert">{error} · Inicia el proyecto con START-WINDOWS.bat y vuelve a comprobar.</p>}
      {result && <div className="diagnostic-results" aria-live="polite">
        {labels.map(([key, label, detail]) => <StatusRow key={key} label={label} ok={result.diagnostics?.[key]?.ok} warning={key === "piper" || key === "comfyui"} detail={detail(result.diagnostics?.[key] || {})} />)}
        <StatusRow label="Voz española" ok={result.diagnostics?.voices?.es} warning detail="Modelo Piper en español configurado" />
        <StatusRow label="Voz inglesa" ok={result.diagnostics?.voices?.en} warning detail="Modelo Piper en inglés configurado" />
        <StatusRow label="RAM" ok={!result.diagnostics?.memory?.lowMemory} attention detail={result.diagnostics?.memory?.gb + " GB detectados; con 8 GB o menos conviene trabajar escena por escena"} />
        <StatusRow label="Configuración Gemini" ok={result.gemini?.configured} warning readyLabel="Clave detectada" warningLabel="Sin configurar" detail={result.gemini?.configured ? "La clave está en el servidor; la conexión y la cuota no se han probado" : "Opcional: configura GEMINI_API_KEY en .env para usar Gemini"} />
        <p className="diagnostic-summary">{result.ok ? "Herramientas básicas detectadas. Aún debes probar una exportación real." : "Faltan herramientas obligatorias para el render local."}</p>
      </div>}</>}
  </section>;
}
