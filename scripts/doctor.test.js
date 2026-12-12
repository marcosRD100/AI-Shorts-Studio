import test from "node:test";
import assert from "node:assert/strict";
import { parseNodeVersion, meetsNodeRequirement, checkBinary } from "./doctor.js";

test("Node version parser handles v prefix", () => {
  assert.deepEqual(parseNodeVersion("v22.19.0"), [22, 19, 0]);
  assert.equal(parseNodeVersion("invalid"), null);
});
test("Node requirement accepts 22.19 and newer", () => {
  assert.equal(meetsNodeRequirement("v22.19.0"), true);
  assert.equal(meetsNodeRequirement("v23.0.0"), true);
  assert.equal(meetsNodeRequirement("v22.18.9"), false);
  assert.equal(meetsNodeRequirement("v20.0.0"), false);
});
test("binary check reports missing commands without throwing", () => {
  assert.equal(checkBinary("missing", [], () => ({ error: new Error("missing"), status: null })), false);
  assert.equal(checkBinary("present", [], () => ({ error: null, status: 0 })), true);
});
