export function buildNarrationSubtitles(text, sceneCount) {
  if (typeof text !== "string" || !text.trim() || !Number.isInteger(sceneCount) || sceneCount < 1 || sceneCount > 30) return [];
  const sentences = (text.match(/[^.!?]+[.!?]?/g) || [])
    .map(sentence => sentence.replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .slice(0, 120);
  if (!sentences.length) return [];
  const scenes = Array.from({ length: sceneCount }, () => []);
  sentences.forEach((sentence, index) => {
    const sceneIndex = Math.min(sceneCount - 1, Math.floor(index * sceneCount / sentences.length));
    scenes[sceneIndex].push(sentence);
  });
  return scenes.flatMap((items, sceneIndex) => items.map((sentence, index) => ({
    sceneIndex,
    startRatio: Number((0.08 + 0.84 * index / items.length).toFixed(6)),
    endRatio: Number((0.08 + 0.84 * (index + 1) / items.length).toFixed(6)),
    text: sentence.slice(0, 500)
  })));
}
