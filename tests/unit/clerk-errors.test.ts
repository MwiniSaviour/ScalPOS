import test from "node:test";
import assert from "node:assert/strict";
import { friendlyClerkError } from "../../apps/desktop/src/lib/clerk-errors.ts";

test("Clerk Protect browser verification failures give the user a next step", () => {
  const blocked = {
    errors: [{ code: "action_blocked", message: "We couldn't verify your browser" }],
  };

  assert.equal(
    friendlyClerkError(blocked),
    "We couldn't verify this browser. Try again in a different browser or network.",
  );
});
