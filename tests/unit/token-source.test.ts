import test from "node:test";
import assert from "node:assert/strict";
import { chooseToken } from "../../lib/api/token-source.ts";

test("fresh Clerk token is preferred", () => {
  assert.equal(chooseToken("fresh", "stored"), "fresh");
});

test("stored connection token is used when Clerk has no token offline", () => {
  assert.equal(chooseToken(null, "stored"), "stored");
});

test("no token when neither source has one", () => {
  assert.equal(chooseToken(null, null), null);
});
