import test from "node:test";
import assert from "node:assert/strict";
import { buildCinematicScenePrompt } from "./video-prompt-engine.js";

const base = {
  project: "Corto de prueba", topic: "Una exploradora encuentra una ciudad", style: "3D cinematográfico",
  styleGuide: "Modelos detallados e iluminación cinematográfica", format: "Vertical 9:16", language: "Español latino", mood: "Misterioso",
  negativePrompt: "rostros deformados",
  characters: [{ name: "Luna", appearance: "Cabello negro corto, chaqueta roja", personality: "Valiente", voice: "Clara y serena" }],
  scenes: [
    { title: "Llegada", setting: "Entrada de la ciudad al amanecer", action: "Luna camina hacia la puerta y se detiene", camera: "Travelling lento desde atrás", transition: "Corte por movimiento", seconds: 8, speaker: "Luna", dialogue: "¿Qué es este lugar?" },
    { title: "La puerta", setting: "Frente a la puerta antigua", action: "Luna toca la puerta y esta comienza a abrirse", camera: "Primer plano que retrocede suavemente", transition: "Fundido breve", seconds: 7, speaker: "Luna", dialogue: "Hay alguien aquí." }
  ]
};

test("incluye dirección cinematográfica y movimiento temporal", () => {
  const prompt = buildCinematicScenePrompt({ ...base, sceneIndex: 0 });
  assert.match(prompt, /CÁMARA Y ÓPTICA/);
  assert.match(prompt, /ANIMACIÓN Y FÍSICA/);
  assert.match(prompt, /un único clip continuo/);
});

test("mantiene identidad del personaje y continuidad con escenas vecinas", () => {
  const prompt = buildCinematicScenePrompt({ ...base, sceneIndex: 1 });
  assert.match(prompt, /Cabello negro corto, chaqueta roja/);
  assert.match(prompt, /CONTINUIDAD DE ENTRADA/);
  assert.match(prompt, /Llegada/);
});

test("protege el prompt de controles y limita campos excesivos", () => {
  const prompt = buildCinematicScenePrompt({ ...base, project: "X".repeat(500), sceneIndex: 0 });
  assert.ok(prompt.length < 12000);
  assert.doesNotMatch(prompt, /\u0000/);
});
test("LTX prompt is chronological, scene-specific and stays within 200 words", async () => {
  const { buildLtxScenePrompt } = await import("./video-prompt-engine.js");
  const prompt = buildLtxScenePrompt({ ...base, sceneIndex: 0 });
  assert.ok(prompt.split(/\s+/).length <= 200);
  assert.match(prompt, /Luna camina hacia la puerta/);
  assert.match(prompt, /Cabello negro corto/);
  assert.match(prompt, /Travelling lento desde atrás/);
  assert.match(prompt, /Duration: 8 seconds/);
});

test("LTX prompt includes project context, lighting, negative constraints and next-scene continuity", async () => {
  const { buildLtxScenePrompt } = await import("./video-prompt-engine.js");
  const prompt = buildLtxScenePrompt({ ...base, sceneIndex: 0 });
  assert.match(prompt, /Project: Corto de prueba/);
  assert.match(prompt, /Story: Una exploradora encuentra una ciudad/);
  assert.match(prompt, /Mood and lighting: Misterioso/);
  assert.match(prompt, /Avoid: rostros deformados/);
  assert.match(prompt, /Prepare a final pose that connects to La puerta/);
  assert.match(prompt, /next action: Luna toca la puerta/);
  assert.ok(prompt.split(/\s+/).length <= 200);
});

test("LTX prompt includes scene title and requested transition", async () => {
  const { buildLtxScenePrompt } = await import("./video-prompt-engine.js");
  const prompt = buildLtxScenePrompt({ ...base, sceneIndex: 0 });
  assert.match(prompt, /Scene objective: Llegada/);
  assert.match(prompt, /Transition at the end: Corte por movimiento/);
});

test("LTX prompt uses neighboring scene action and setting to improve continuity", async () => {
  const { buildLtxScenePrompt } = await import("./video-prompt-engine.js");
  const prompt = buildLtxScenePrompt({ ...base, sceneIndex: 1 });
  assert.match(prompt, /Continue after Llegada/);
  assert.match(prompt, /Luna camina hacia la puerta/);
  assert.match(prompt, /Complete the action with a clear final composition/);
  assert.match(prompt, /Frente a la puerta antigua/);
  assert.match(prompt, /Dialogue, preserve exactly for later dubbing/);
});

test("LTX prompt safely clamps an invalid scene index", async () => {
  const { buildLtxScenePrompt } = await import("./video-prompt-engine.js");
  const prompt = buildLtxScenePrompt({ ...base, sceneIndex: 999 });
  assert.match(prompt, /Scene 2 of 2/);
  assert.match(prompt, /Hay alguien aquí/);
});
