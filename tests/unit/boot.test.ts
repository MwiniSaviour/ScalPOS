import test from "node:test";
import assert from "node:assert/strict";
import { shouldRevealApp } from "../../lib/boot.ts";

test("boot overlay stays until the store is hydrated", () => {
  assert.equal(
    shouldRevealApp({
      hydrated: false,
      isLanding: false,
      legal: false,
      route: "/home",
      onboarded: true,
    }),
    false,
  );
});

test("native root never reveals the marketing page", () => {
  assert.equal(
    shouldRevealApp({
      hydrated: true,
      isLanding: true,
      legal: true,
      route: "/",
      onboarded: false,
    }),
    false,
  );
});

test("other marketing pages can reveal", () => {
  assert.equal(
    shouldRevealApp({
      hydrated: true,
      isLanding: true,
      legal: true,
      route: "/legal",
      onboarded: false,
    }),
    true,
  );
});

test("home stays hidden until onboarding redirects", () => {
  assert.equal(
    shouldRevealApp({
      hydrated: true,
      isLanding: false,
      legal: false,
      route: "/home",
      onboarded: false,
    }),
    false,
  );
  assert.equal(
    shouldRevealApp({
      hydrated: true,
      isLanding: false,
      legal: false,
      route: "/home",
      onboarded: true,
    }),
    true,
  );
});

test("onboarding route reveals after hydration", () => {
  assert.equal(
    shouldRevealApp({
      hydrated: true,
      isLanding: false,
      legal: false,
      route: "/onboarding",
      onboarded: false,
    }),
    true,
  );
});
