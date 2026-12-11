import { useMemo, useState } from "react";
import "./storyboard-builder.css";

const initialScene = (id = 1) => ({ id, title: "Escena 1", setting: "Una ciudad futurista al atardecer", action: "El personaje principal entra en escena y mira a cámara", dialogue: "¿Estás listo para descubrir lo que viene?", speaker: "Narrador", camera: "Plano medio con acercamiento suave", seconds: 8 });
const styles = ["2D vectorial", "2D dibujado a mano", "Anime / manga", "Motion graphics", "Pixel art", "3D caricaturesco", "3D cinematográfico", "Low-poly", "Stop motion / plastilina", "Realista"];
const looks = ["Vertical 9:16", "Horizontal 16:9", "Cuadrado 1:1"];

export default function StoryboardBuilder() {
  const [project, setProject] = useState("Mi nuevo video");
  const [topic, setTopic] = useState("Una historia sorprendente");
  const [style, setStyle] = useState(styles[0]);
  const [format, setFormat] = useState(looks[0]);
  const [language, setLanguage] = useState("Español latino");
  const [mood, setMood] = useState("Dinámico y emocionante");
  const [scenes, setScenes] = useState([initialScene()]);
  const [notice, setNotice] = useState("");
  const duration = useMemo(() => scenes.reduce((sum, scene) => sum + Number(scene.seconds || 0), 0), [scenes]);
  const update = (id, field, value) => setScenes(current => current.map(scene => scene.id === id ? { ...scene, [field]: value } : scene));
  const addScene = () => setScenes(current => [...current, { ...initialScene(Math.max(0, ...current.map(scene => scene.id)) + 1), title: "Escena " + (current.length + 1), setting: "", action: "", dialogue: "", speaker: "Narrador" }]);
  const payload = { project, topic, visualStyle: style, format, language, mood, estimatedSeconds: duration, scenes };
  const prompt = useMemo(() => [
    "Crea un video animado original con estas especificaciones.",
    "Proyecto: " + project, "Tema: " + topic, "Estilo visual: " + style, "Formato: " + format,
    "Idioma de voces: " + language, "Tono: " + mood, "Duración objetivo: " + duration + " segundos.",
    "Mantén continuidad visual de personajes, vestuario, paleta y escenarios entre escenas. Anima las acciones; no uses una presentación de imágenes estáticas. Los diálogos deben sonar naturales y las voces distinguirse por personaje. Añade música y subtítulos sincronizados cuando el sistema de generación lo permita.",
    ...scenes.map((scene, index) => "ESCENA " + (index + 1) + " (" + scene.seconds + " s)\nLugar: " + scene.setting + "\nAcción: " + scene.action + "\nCámara: " + scene.camera + "\nDiálogo de " + scene.speaker + ": " + scene.dialogue)
  ].join("\n\n"), [project, topic, style, format, language, mood, duration, scenes]);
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
  return (
    <section className="storyboard-panel panel" id="storyboard-builder">
      <div className="storyboard-heading">
        <div><span className="step">06</span><div><p className="eyebrow">PREPRODUCCIÓN</p><h2>Guiones y storyboard inteligente</h2></div></div>
        <span className="storyboard-total">{scenes.length} escenas · {duration} s</span>
      </div>
      <p className="storyboard-intro">Organiza una historia escena por escena, escribe diálogos y prepara un prompt completo para un generador de video o un agente creativo.</p>
      <div className="storyboard-project-grid">
        <label>Nombre del proyecto<input value={project} onChange={e => setProject(e.target.value)} /></label>
        <label>Tema del video<input value={topic} onChange={e => setTopic(e.target.value)} /></label>
        <label>Estilo de animación<select value={style} onChange={e => setStyle(e.target.value)}>{styles.map(item => <option key={item}>{item}</option>)}</select></label>
        <label>Formato<select value={format} onChange={e => setFormat(e.target.value)}>{looks.map(item => <option key={item}>{item}</option>)}</select></label>
        <label>Idioma de voces<input value={language} onChange={e => setLanguage(e.target.value)} /></label>
        <label>Ambiente / tono<input value={mood} onChange={e => setMood(e.target.value)} /></label>
      </div>
      <div className="storyboard-scene-heading"><strong>Escenas y diálogos</strong><button onClick={addScene}>＋ Añadir escena</button></div>
      <div className="storyboard-scenes">
        {scenes.map((scene, index) => <article className="storyboard-scene" key={scene.id}>
          <div className="storyboard-scene-top"><strong>Escena {index + 1}</strong><div><label>Duración <input type="number" min="1" max="60" value={scene.seconds} onChange={e => update(scene.id, "seconds", Math.max(1, Math.min(60, Number(e.target.value) || 1)))} /> s</label><button className="remove-scene" disabled={scenes.length === 1} onClick={() => setScenes(current => current.filter(item => item.id !== scene.id))}>Eliminar</button></div></div>
          <div className="storyboard-fields">
            <label>Nombre / objetivo<input value={scene.title} onChange={e => update(scene.id, "title", e.target.value)} /></label>
            <label>Escenario<input value={scene.setting} onChange={e => update(scene.id, "setting", e.target.value)} placeholder="¿Dónde ocurre?" /></label>
            <label>Acción y movimiento<textarea value={scene.action} onChange={e => update(scene.id, "action", e.target.value)} placeholder="¿Qué hacen los personajes?" rows="2" /></label>
            <label>Movimiento de cámara<input value={scene.camera} onChange={e => update(scene.id, "camera", e.target.value)} /></label>
            <label>Personaje que habla<input value={scene.speaker} onChange={e => update(scene.id, "speaker", e.target.value)} /></label>
            <label>Diálogo<textarea value={scene.dialogue} onChange={e => update(scene.id, "dialogue", e.target.value)} placeholder="Escribe lo que dice el personaje..." rows="2" /></label>
          </div>
        </article>)}
      </div>
      <div className="storyboard-actions"><button onClick={copyPrompt}>Copiar prompt completo</button><button className="storyboard-secondary" onClick={downloadProject}>Descargar proyecto JSON</button></div>
      {notice && <p className="storyboard-notice" role="status">{notice}</p>}
      <details className="storyboard-preview"><summary>Ver prompt preparado</summary><pre>{prompt}</pre></details>
      <p className="storyboard-disclaimer">Esta herramienta crea un guion estructurado y un prompt exportable. No genera video ni voces por sí misma; para eso se necesitará conectar un proveedor compatible.</p>
    </section>
  );
}
