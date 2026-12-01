import test from "node:test";
import assert from "node:assert/strict";
import { chooseToken, refreshConnectionToken } from "../../lib/api/token-source.ts";

test("fresh Clerk token is preferred", () => {
  assert.equal(chooseToken("fresh", "stored"), "fresh");
});

test("stored connection token is used when Clerk has no token offline", () => {
  assert.equal(chooseToken(null, "stored"), "stored");
});

test("no token when neither source has one", () => {
  assert.equal(chooseToken(null, null), null);
});

test("a refreshed Clerk token replaces the stale stored connection token", () => {
  const connection = { org_id: "org-1", access_token: "stale" };
  assert.deepEqual(refreshConnectionToken(connection, "fresh"), {
    org_id: "org-1",
    access_token: "fresh",
  });
});

test("the connection is left alone when the token did not change", () => {
  const connection = { org_id: "org-1", access_token: "same" };
  assert.equal(refreshConnectionToken(connection, "same"), connection);
  assert.equal(refreshConnectionToken(connection, null), connection);
  assert.equal(refreshConnectionToken(null, "fresh"), null);
});
