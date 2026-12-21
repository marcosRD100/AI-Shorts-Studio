export function buildNarrationSubtitles(text, sceneCount) {
  if (typeof text !== "string" || !text.trim() || !Number.isInteger(sceneCount) || sceneCount < 1 || sceneCount > 30) return [];
  const sentences = (text.match(/[^.!?]+[.!?]?/g) || [])
    .map(sentence => sentence.replace(/\s+/g, " ").trim())
    .filter(Boolean);
  // Break long sentences into readable cues without cutting words in half.
  const cues = sentences.flatMap(sentence => {
    const words = sentence.split(" ");
    const parts = [];
    let part = "";
    for (const word of words) {
      if (part && (part.split(" ").length >= 12 || part.length + word.length + 1 > 90)) {
        parts.push(part);
        part = "";
      }
      part = part ? part + " " + word : word;
    }
    if (part) parts.push(part);
    return parts;
  }).slice(0, 120);
  if (!cues.length) return [];
  const scenes = Array.from({ length: sceneCount }, () => []);
  cues.forEach((cue, index) => {
    const sceneIndex = Math.min(sceneCount - 1, Math.floor(index * sceneCount / cues.length));
    scenes[sceneIndex].push(cue);
  });
  return scenes.flatMap((items, sceneIndex) => items.map((cue, index) => ({
    sceneIndex,
    startRatio: Number((0.08 + 0.84 * index / items.length).toFixed(6)),
    endRatio: Number((0.08 + 0.84 * (index + 1) / items.length).toFixed(6)),
    text: cue.slice(0, 500)
  })));
}
