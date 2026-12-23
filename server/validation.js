export function validateStoryboard(input) {
  const maxScenes = 30;
  if (!input || typeof input !== "object" || Array.isArray(input)) return { ok: false, error: "Proyecto JSON inválido." };
  if (!Array.isArray(input.scenes) || input.scenes.length < 1 || input.scenes.length > maxScenes) return { ok: false, error: "El storyboard debe tener entre 1 y 30 escenas." };
  const scenes = [];
  const animations = ["fade", "zoom-in", "zoom-out", "slide-left", "slide-right", "slide-up", "bounce", "rotate", "glitch", "ken-burns", "parallax"];
  const transitions = ["fade", "cut", "wipe-left", "wipe-right", "zoom"];
  let total = 0;
  for (let i = 0; i < input.scenes.length; i += 1) {
    const scene = input.scenes[i];
    if (!scene || typeof scene !== "object" || Array.isArray(scene)) return { ok: false, error: "Escena inválida: " + (i + 1) };
    const seconds = Number(scene.seconds ?? 5);
    if (!Number.isFinite(seconds) || seconds < 1 || seconds > 60) return { ok: false, error: "Cada escena debe durar entre 1 y 60 segundos." };
    total += seconds;
    const field = (value, max, fallback = "") => typeof value === "string" ? value.trim().slice(0, max) : fallback;
    scenes.push({ title: field(scene.title, 120, "Escena " + (i + 1)), setting: field(scene.setting, 300), action: field(scene.action, 500), visualPrompt: field(scene.visualPrompt, 900), camera: field(scene.camera, 180), lighting: field(scene.lighting, 180), soundCue: field(scene.soundCue, 180), dialogue: field(scene.dialogue, 400), speaker: field(scene.speaker, 80, "Narrador"), animation: animations.includes(scene.animation) ? scene.animation : "fade", transition: transitions.includes(scene.transition) ? scene.transition : "fade", seconds });
  }
  if (total > 180) return { ok: false, error: "El proyecto no puede superar 180 segundos." };
  const formats = ["Vertical 9:16", "Horizontal 16:9", "Cuadrado 1:1"];
  return { ok: true, data: { project: fieldProject(input.project), format: formats.includes(input.format) ? input.format : "Vertical 9:16", scenes, estimatedSeconds: total } };
}
function fieldProject(value) {
  return typeof value === "string" && value.trim() ? value.trim().slice(0, 100) : "AI Shorts Studio";
}
