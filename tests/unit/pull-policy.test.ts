import test from "node:test";
import assert from "node:assert/strict";
import { mayPull } from "../../lib/sync/pull-policy.ts";

test("boot pull works for a linked account even before a plan is cached", () => {
  assert.equal(mayPull(true, false), true);
});

test("routine pull still respects the plan gate", () => {
  assert.equal(mayPull(false, false), false);
  assert.equal(mayPull(false, true), true);
});
