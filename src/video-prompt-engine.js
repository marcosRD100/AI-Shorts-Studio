const clean = (value, max = 1200) => String(value ?? "").replace(/[\u0000-\u001f]+/g, " ").trim().slice(0, max);

export function buildLtxScenePrompt({ project, topic, style, styleGuide, format, language, mood, negativePrompt, characters = [], scenes = [], sceneIndex = 0 }) {
  const safeIndex = Number.isInteger(sceneIndex) ? Math.min(Math.max(sceneIndex, 0), Math.max(0, scenes.length - 1)) : 0;
  const scene = scenes[safeIndex] || {};
  const previous = scenes[safeIndex - 1];
  const next = scenes[safeIndex + 1];
  const words = (value, limit) => clean(value, 1200).split(/\s+/).filter(Boolean).slice(0, limit).join(" ");
  const characterNotes = characters.slice(0, 3).map((character, index) =>
    (index + 1) + ") " + words(character.name, 4) + ": " + words(character.appearance, 18)
  ).join("; ");
  const parts = [
    "Project: " + words(project, 8) + ". Story: " + words(topic, 18) + ".",
    "Duration: " + (Number(scene.seconds) || 8) + " seconds. Scene " + (safeIndex + 1) + " of " + scenes.length + ".",
    "Scene objective: " + words(scene.title, 8) + ". Action: " + words(scene.action || topic, 42),
    "Setting: " + words(scene.setting, 18) + ".",
    characterNotes ? "Keep character identity and appearance unchanged: " + words(characterNotes, 34) + "." : "",
    "Visual style: " + words(style, 5) + "; " + words(styleGuide, 12) + ".",
    "Camera: " + words(scene.camera, 10) + ". Mood and lighting: " + words(mood, 7) + ".",
    previous ? "Continue after " + words(previous.title, 5) + ": " + words(previous.action, 12) + "; transition was " + words(previous.transition, 5) + "; preserve screen direction, positions, clothing and props." : "Establish the location and initial character positions clearly.",
    "Transition at the end: " + words(scene.transition, 6) + ".",
    next ? "Prepare a final pose that connects to " + words(next.title, 5) + " at " + words(next.setting, 8) + "; next action: " + words(next.action, 18) + "." : "Complete the action with a clear final composition.",
    scene.dialogue ? "Dialogue, preserve exactly for later dubbing: " + words(scene.speaker, 4) + ": " + words(scene.dialogue, 18) + "." : "",
    negativePrompt ? "Avoid: " + words(negativePrompt, 10) + "." : "",
    "One continuous animated shot, visible motion throughout, stable anatomy and coherent physics; " + words(format, 4) + ", " + words(language, 4) + "."
  ].filter(Boolean);
  return parts.join(" ").split(/\s+/).slice(0, 200).join(" ");
}
export function buildCinematicScenePrompt({ project, topic, style, styleGuide, format, language, mood, negativePrompt, characters = [], scenes = [], sceneIndex = 0 }) {
  const scene = scenes[sceneIndex] || {};
  const previous = scenes[sceneIndex - 1];
  const next = scenes[sceneIndex + 1];
  const characterBible = characters.map((character, index) => [
    `PERSONAJE ${index + 1}: ${clean(character.name, 80)}`,
    `Identidad visual invariable: ${clean(character.appearance, 700)}`,
    `Personalidad y actuación: ${clean(character.personality, 240)}`,
    `Voz de referencia: ${clean(character.voice, 180)}`
  ].join("\n")).join("\n\n");
  const continuity = [
    previous ? `CONTINUIDAD DE ENTRADA: esta escena ocurre después de "${clean(previous.title, 120)}". Conserva la posición, orientación, vestuario, objetos, clima, hora del día y estado emocional que deja esa escena; no reinicies la acción.` : "APERTURA: establece claramente el lugar, la hora, la atmósfera y la posición inicial de cada personaje.",
    next ? `CONTINUIDAD DE SALIDA: termina en una pose, dirección de mirada y posición que permitan enlazar naturalmente con "${clean(next.title, 120)}". No anticipes acontecimientos de la siguiente escena.` : "CIERRE: termina con una composición visual intencional y una acción que se complete de forma natural."
  ].join("\n");
  return [
    "DIRECCIÓN DE VIDEO CINEMATOGRÁFICO — GENERAR MOVIMIENTO REAL, NO UNA IMAGEN FIJA NI UNA PRESENTACIÓN DE DIAPOSITIVAS.",
    `PROYECTO: ${clean(project, 100)}. PREMISA: ${clean(topic, 700)}. ESCENA ${sceneIndex + 1} DE ${scenes.length}. DURACIÓN: ${Number(scene.seconds) || 8} segundos. FORMATO: ${clean(format, 40)}. IDIOMA: ${clean(language, 50)}. TONO: ${clean(mood, 180)}.`,
    `ESTILO VISUAL: ${clean(style, 80)}. ${clean(styleGuide, 700)}` ,
    "CALIDAD DE IMAGEN: composición cinematográfica intencional, sujeto claramente legible, profundidad espacial real, materiales y texturas coherentes, iluminación motivada por fuentes visibles, sombras naturales, exposición estable, color grading consistente, detalle fino sin sobreenfoque y sin parpadeo entre fotogramas.",
    "CÁMARA Y ÓPTICA: respeta exactamente la indicación de cámara de la escena. Usa perspectiva y distancia focal coherentes; movimientos suaves con aceleración y frenado naturales; evita zooms bruscos, vibración accidental, cambios de eje y cortes de cámara no solicitados. Mantén la regla de 180 grados cuando haya diálogo.",
    "ANIMACIÓN Y FÍSICA: cada acción debe desarrollarse en el tiempo con anticipación, movimiento principal y asentamiento; peso corporal creíble, contacto con el suelo, inercia, ropa y cabello con movimiento secundario sutil; manos, rostro y articulaciones estables; evita teletransportes, deformaciones y movimientos repetitivos mecánicos.",
    "ACTUACIÓN: expresa la emoción mediante mirada, postura, gestos y ritmo. Los personajes reaccionan entre sí y al entorno; no miran a cámara salvo que la acción lo pida. Mantén anatomía, proporciones, rostro, peinado, vestuario, accesorios y colores idénticos en todos los planos.",
    `BIBLIA DE PERSONAJES — NO REDISEÑAR: ${characterBible || "No se definieron personajes; conserva una identidad visual estable para cada sujeto."}` ,
    `CONTINUIDAD ENTRE PLANOS: ${continuity}` ,
    `ACCIÓN DE ESTA ESCENA: título "${clean(scene.title, 120)}". Lugar y ambiente: ${clean(scene.setting, 500)}. Acción concreta: ${clean(scene.action, 900)}. Cámara: ${clean(scene.camera, 240)}. Transición deseada: ${clean(scene.transition, 160)}.`,
    `DIÁLOGO: ${clean(scene.speaker, 80)} dice exactamente: "${clean(scene.dialogue, 500)}". Si el motor no puede generar audio, no inventes texto en pantalla; deja el diálogo disponible para doblaje posterior. Sincroniza labios solo si el modelo lo soporta.`,
    "TEMPORALIDAD: comienza con la acción ya preparada, desarrolla un cambio visible durante el clip y termina en un estado claro; distribuye el movimiento durante toda la duración. Evita cámara lenta involuntaria, congelamientos y bucles.",
    `RESTRICCIONES: ${clean(negativePrompt, 900)}. No añadas logotipos, marcas de agua, subtítulos ni letras aleatorias. No cambies el estilo, la paleta ni el diseño de producción entre escenas.`,
    "ENTREGA: un único clip continuo, visualmente pulido, con movimiento fluido y coherencia temporal. Prioriza fidelidad al guion y consistencia por encima de adornos aleatorios."
  ].filter(Boolean).join("\n\n");
}