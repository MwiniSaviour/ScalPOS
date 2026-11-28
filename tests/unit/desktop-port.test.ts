import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { DESKTOP_PORT, desktopBaseUrl } = require("../../apps/desktop/electron/config.cjs");

test("desktop origin uses a fixed loopback port across launches", () => {
  assert.equal(DESKTOP_PORT, 56970);
  assert.equal(desktopBaseUrl(), "http://127.0.0.1:56970");
  assert.equal(desktopBaseUrl(), desktopBaseUrl());
});

test("deep links resolve to the fixed origin", () => {
  assert.equal(desktopBaseUrl() + "/dashboard", "http://127.0.0.1:56970/dashboard");
});
