export function getWalkPose(timeSeconds) {
  const time = Math.max(0, Number(timeSeconds) || 0);
  const phase = time * 7;
  return {
    stride: Math.sin(phase),
    bob: Math.abs(Math.sin(phase * 2)) * 0.035,
    headNod: Math.sin(phase * 2) * 0.018
  };
}

export function getCameraSmoothingAlpha(deltaSeconds, responsiveness = 5) {
  const delta = Math.max(0, Math.min(0.25, Number(deltaSeconds) || 0));
  const speed = Math.max(0.1, Number(responsiveness) || 5);
  return 1 - Math.exp(-speed * delta);
}

export function getFrameWaitMs(elapsedMilliseconds, targetFps = 30) {
  const elapsed = Math.max(0, Number(elapsedMilliseconds) || 0);
  const fps = Number(targetFps);
  const frameBudget = 1000 / (Number.isFinite(fps) && fps > 0 ? fps : 30);
  return Math.max(0, frameBudget - elapsed);
}
