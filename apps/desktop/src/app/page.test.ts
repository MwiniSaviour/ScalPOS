import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const page = readFileSync(new URL("./page.tsx", import.meta.url), "utf8");

test("web root renders the marketing landing page", () => {
  assert.match(page, /LandingScreen/);
});

test("web root only redirects into the desktop app in offline desktop builds", () => {
  const redirectLine =
    /if \(process\.env\.NEXT_PUBLIC_OFFLINE_DESKTOP === "1"\) redirect\("\/dashboard"\)/;
  assert.match(page, redirectLine);
  assert.doesNotMatch(page.replace(redirectLine, ""), /redirect\(/);
});
