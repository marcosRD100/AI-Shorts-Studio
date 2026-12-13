export function getWalkPose(timeSeconds, cadence = 1) {
  const time = Math.max(0, Number(timeSeconds) || 0);
  const rate = Math.max(0.5, Math.min(1.8, Number(cadence) || 1));
  const phase = time * 6.4 * rate;
  const left = Math.sin(phase);
  const right = Math.sin(phase + Math.PI);
  const bounce = Math.max(0, Math.sin(phase * 2));
  return {
    stride: left,
    leftStride: left,
    rightStride: right,
    leftKnee: Math.max(0, -left) * 0.82,
    rightKnee: Math.max(0, -right) * 0.82,
    leftArm: right * 0.34,
    rightArm: left * 0.34,
    leftElbow: 0.12 + Math.max(0, left) * 0.2,
    rightElbow: 0.12 + Math.max(0, right) * 0.2,
    pelvisSway: Math.sin(phase) * 0.045,
    torsoCounterLean: -Math.sin(phase) * 0.035,
    bob: bounce * 0.025,
    headNod: Math.sin(phase * 2) * 0.012,
    shoulderRoll: Math.sin(phase) * 0.025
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

export function getRenderQualityProfile({ deviceMemory = 8, hardwareConcurrency = 8 } = {}) {
  const memory = Number(deviceMemory);
  const cores = Number(hardwareConcurrency);
  const lowMemory = Number.isFinite(memory) && memory > 0 && memory <= 4;
  const lowCpu = Number.isFinite(cores) && cores > 0 && cores <= 4;
  if (lowMemory || lowCpu) {
    return {
      tier: "balanced",
      antialias: false,
      shadows: false,
      shadowMapSize: 512,
      videoBitsPerSecond: 10_000_000
    };
  }
  return {
    tier: "high",
    antialias: true,
    shadows: true,
    shadowMapSize: 1024,
    videoBitsPerSecond: 18_000_000
  };
}
