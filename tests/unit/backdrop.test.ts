import test from "node:test";
import assert from "node:assert/strict";
import { isBackdropClick } from "../../apps/desktop/src/lib/backdrop.ts";

test("clicking the dark area around a popup is a backdrop click", () => {
  const backdrop = {};
  assert.equal(isBackdropClick({ target: backdrop, currentTarget: backdrop }), true);
});

test("clicking inside the popup is not a backdrop click", () => {
  const backdrop = {};
  const panel = {};
  assert.equal(isBackdropClick({ target: panel, currentTarget: backdrop }), false);
});
