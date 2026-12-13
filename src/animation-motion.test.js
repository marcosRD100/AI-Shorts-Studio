import test from "node:test";
import assert from "node:assert/strict";
import { getWalkPose, getCameraSmoothingAlpha, getFrameWaitMs, getRenderQualityProfile } from "./animation-motion.js";

test("walk pose remains finite and bounded over time", () => {
  for (let frame = 0; frame <= 1800; frame += 1) {
    const pose = getWalkPose(frame / 30);
    assert.ok(Number.isFinite(pose.stride));
    assert.ok(pose.stride >= -1 && pose.stride <= 1);
    assert.ok(pose.bob >= 0 && pose.bob <= 0.025);
    assert.ok(Math.abs(pose.headNod) <= 0.012);
    assert.ok(Math.abs(pose.pelvisSway) <= 0.045);
    assert.ok(Math.abs(pose.torsoCounterLean) <= 0.035);
    assert.ok(pose.leftKnee >= 0 && pose.leftKnee <= 0.82);
    assert.ok(pose.rightKnee >= 0 && pose.rightKnee <= 0.82);
    assert.ok(Math.abs(pose.leftStride + pose.rightStride) < 1e-10);
    assert.ok(Math.abs(pose.leftArm + pose.rightArm) < 1e-10);
  }
});

test("camera smoothing is stable and increases with elapsed time", () => {
  const short = getCameraSmoothingAlpha(1 / 60);
  const long = getCameraSmoothingAlpha(1 / 30);
  assert.ok(short > 0 && short < long && long < 1);
  assert.equal(getCameraSmoothingAlpha(0), 0);
  assert.ok(getCameraSmoothingAlpha(1) < 1);
});

test("frame pacing subtracts render time instead of adding delay after every frame", () => {
  assert.ok(Math.abs(getFrameWaitMs(0, 30) - 1000 / 30) < 0.001);
  assert.ok(Math.abs(getFrameWaitMs(20, 30) - (1000 / 30 - 20)) < 0.001);
  assert.equal(getFrameWaitMs(40, 30), 0);
  assert.equal(getFrameWaitMs(10, 0), 1000 / 30 - 10);
});

test("walk cadence stays clamped and pose remains deterministic", () => {
  assert.deepEqual(getWalkPose(1, -20), getWalkPose(1, 0.5));
  assert.deepEqual(getWalkPose(1, 20), getWalkPose(1, 1.8));
  assert.deepEqual(getWalkPose(2.5), getWalkPose(2.5));
});

test("graphics quality adapts safely to low-memory and modest CPU devices", () => {
  const low = getRenderQualityProfile({ deviceMemory: 4, hardwareConcurrency: 4 });
  assert.equal(low.tier, "balanced");
  assert.equal(low.antialias, false);
  assert.equal(low.shadows, false);
  assert.equal(low.videoBitsPerSecond, 10_000_000);

  const high = getRenderQualityProfile({ deviceMemory: 8, hardwareConcurrency: 8 });
  assert.equal(high.tier, "high");
  assert.equal(high.antialias, true);
  assert.equal(high.shadows, true);
  assert.equal(high.shadowMapSize, 1024);

  assert.equal(getRenderQualityProfile({ deviceMemory: 2 }).tier, "balanced");
  assert.equal(getRenderQualityProfile({ hardwareConcurrency: 2 }).tier, "balanced");
  assert.equal(getRenderQualityProfile({}).tier, "high");
});
