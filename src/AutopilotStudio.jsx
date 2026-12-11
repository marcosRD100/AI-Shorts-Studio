import { useEffect, useMemo, useState } from "react";
import "./autopilot-studio.css";

const STORAGE_KEY = "ai-shorts-studio-autopilot-v1";

function loadPreferences() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    return saved && typeof saved === "object" ? saved : {};
  } catch {
    return {};
  }
}

const taxiExample = {
  title: "EL TAXI DE LAS 3:00 A. M.",
  premise: "Un taxista recoge a un pasajero misterioso bajo la lluvia. El pasajero conoce un secreto sobre el conductor y el viaje se convierte en una decisión inesperada.",
  style: "Animación 3D cinematográfica, ciudad nocturna lluviosa, luces de neón, expresiones claras, cámara dinámica, tono de misterio con final emotivo.",
  scenes: [
    { time: "0–8 s", name: "La llamada", visual: "Plano general de una avenida mojada; un taxi amarillo se detiene bajo un letrero iluminado.", dialogue: "NARRADOR: «A las tres de la mañana, aceptar un último viaje parecía una mala idea»." },
    { time: "8–20 s", name: "El pasajero", visual: "Un hombre sube al asiento trasero. Primer plano del retrovisor y del rostro sorprendido del taxista.", dialogue: "PASAJERO: «Lléveme a la calle donde usted creció». TAXISTA: «¿Cómo sabe dónde crecí?»." },
    { time: "20–34 s", name: "La revelación", visual: "El taxi cruza calles casi vacías; luces de la ciudad pasan por las ventanas.", dialogue: "PASAJERO: «Hace veinte años, alguien le dejó una promesa pendiente». TAXISTA: «Esa historia terminó hace mucho»." },
    { time: "34–48 s", name: "La decisión", visual: "El taxi se detiene frente a una casa iluminada. El pasajero deja una fotografía en el asiento.", dialogue: "PASAJERO: «No terminó. Todavía puede arreglarlo». TAXISTA: «Entonces no voy a perder ni un minuto»." },
    { time: "48–60 s", name: "El cierre", visual: "El taxi arranca al amanecer; la cámara sube sobre la ciudad y aparece el título final.", dialogue: "NARRADOR: «A veces, el viaje más importante no es el que te lleva lejos, sino el que te devuelve a casa»." }
  ]
};

export default function AutopilotStudio() {
  const [initial] = useState(loadPreferences);
  const [idea, setIdea] = useState(() => initial.idea || "");
  const [dailyTarget, setDailyTarget] = useState(() => [1, 2, 3].includes(initial.dailyTarget) ? initial.dailyTarget : 2);
  const [firstTime, setFirstTime] = useState(() => initial.firstTime || "10:00");
  const [secondTime, setSecondTime] = useState(() => initial.secondTime || "18:00");
  const [approval, setApproval] = useState(() => initial.approval !== false);
  const [platforms, setPlatforms] = useState(() => ({
    YouTube: initial.platforms?.YouTube ?? true,
    Instagram: initial.platforms?.Instagram ?? true,
    TikTok: initial.platforms?.TikTok ?? true,
    X: initial.platforms?.X ?? false
  }));
  const [example, setExample] = useState(() => initial.example === true);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        idea, dailyTarget, firstTime, secondTime, approval, platforms, example
      }));
    } catch {
      // Private browsing or storage restrictions should not break the studio.
    }
  }, [idea, dailyTarget, firstTime, secondTime, approval, platforms, example]);

  const draft = useMemo(() => {
    if (!example) return null;
    return taxiExample;
  }, [example]);

  const brief = draft ? [
    draft.title, draft.premise, draft.style, "",
    ...draft.scenes.map((scene, i) => `ESCENA ${i + 1} · ${scene.time} · ${scene.name}\nVisual: ${scene.visual}\nDiálogo: ${scene.dialogue}`)
  ].join("\n\n") : "";

  async function copyBrief() {
    try { await navigator.clipboard.writeText(brief); } catch { /* clipboard may be unavailable */ }
  }

  return (
    <section className="autopilot-panel panel" id="autopilot-studio">
      <div className="autopilot-heading">
        <div><span className="step">09</span><div><p className="eyebrow">PRODUCTORA AUTÓNOMA</p><h2>Autopiloto de videos diarios</h2></div></div>
        <span className="autopilot-status">Configuración · backend pendiente</span>
      </div>
      <p className="autopilot-intro">La meta es que escribas una idea o cargues una referencia y el equipo de IA prepare concepto, guion, diálogos, escenas, voces, animación, edición y publicación. Aquí puedes definir el ritmo y probar un ejemplo; la ejecución automática todavía necesita el backend y las conexiones reales.</p>
      <div className="autopilot-settings">
        <label>Videos por día<select value={dailyTarget} onChange={e => setDailyTarget(Number(e.target.value))}><option value={1}>1 video diario</option><option value={2}>2 videos diarios</option><option value={3}>3 videos diarios</option></select></label>
        <label>Hora del primer video<input type="time" value={firstTime} onChange={e => setFirstTime(e.target.value)} /></label>
        <label>Hora del segundo video<input type="time" value={secondTime} onChange={e => setSecondTime(e.target.value)} disabled={dailyTarget < 2} /></label>
      </div>
      <div className="autopilot-platforms">
        <strong>Redes que quieres usar</strong>
        <div>{Object.entries(platforms).map(([name, checked]) => <label key={name}><input type="checkbox" checked={checked} onChange={e => setPlatforms(current => ({ ...current, [name]: e.target.checked }))} /> {name}</label>)}</div>
      </div>
      <label className="autopilot-approval"><input type="checkbox" checked={approval} onChange={e => setApproval(e.target.checked)} /> Revisar y aprobar cada video antes de publicarlo (recomendado)</label>
      <label className="autopilot-idea">Describe el video que tienes en mente<textarea value={idea} onChange={e => { setIdea(e.target.value); setExample(false); }} rows="3" placeholder="Ej.: Un taxi recoge a un pasajero misterioso en Santiago, con animación 3D, diálogos dominicanos y un giro al final..." /></label>
      <div className="autopilot-actions">
        <button type="button" onClick={() => { setIdea("Un taxi recoge a un pasajero misterioso de madrugada y descubre algo que cambia su vida."); setExample(true); }}>Ver ejemplo del taxi</button>
        <span>Objetivo configurado: {dailyTarget} video(s) al día · {firstTime}{dailyTarget > 1 ? ` y ${secondTime}` : ""}</span>
      </div>
      {draft && <div className="taxi-example">
        <div className="taxi-example-head"><div><p className="eyebrow">EJEMPLO DE PRODUCCIÓN</p><h3>{draft.title}</h3></div><button type="button" onClick={copyBrief}>Copiar guion completo</button></div>
        <p>{draft.premise}</p><p className="taxi-style"><strong>Dirección visual:</strong> {draft.style}</p>
        <div className="taxi-scenes">{draft.scenes.map((scene, i) => <article key={scene.name}><span>ESCENA {i + 1} · {scene.time}</span><strong>{scene.name}</strong><p>{scene.visual}</p><small>{scene.dialogue}</small></article>)}</div>
      </div>}
      <div className="autopilot-warning">
        <strong>Lo que falta para que sea verdaderamente autónoma</strong>
        <p>La configuración se guarda en este navegador para que siga disponible cuando vuelvas a abrir el estudio. Eso no programa trabajos en segundo plano: todavía no genera ni publica videos. Para funcionar aunque cierres la página, hace falta un servidor siempre activo con programador diario, cola de trabajos, proveedores de video/voz conectados, almacenamiento, revisión de fallos y OAuth oficial de cada red. La publicación automática depende de los permisos que cada plataforma conceda. No se deben guardar contraseñas ni claves API en el navegador o en GitHub.</p>
        <p>La configuración seleccionada: {approval ? "requiere tu aprobación antes de publicar" : "permite publicación sin revisión cuando el backend y las plataformas lo autoricen"}. Redes seleccionadas: {Object.entries(platforms).filter(([, active]) => active).map(([name]) => name).join(", ") || "ninguna"}.</p>
      </div>
    </section>
  );
}
