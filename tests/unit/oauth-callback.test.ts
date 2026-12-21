import test from "node:test";
import assert from "node:assert/strict";
import {
  OAUTH_CONSENT_TARGET,
  resolveRawOAuthClient,
  runOAuthCallback,
  type OAuthRedirectClient,
} from "../../apps/desktop/src/lib/oauth-callback.ts";

test("a missing legal consent step stays on the app instead of opening the Account Portal", async () => {
  const seen: Record<string, string> = {};
  const client: OAuthRedirectClient = {
    handleRedirectCallback: async (params, navigate) => {
      seen.signInFallbackRedirectUrl = params.signInFallbackRedirectUrl;
      seen.signUpFallbackRedirectUrl = params.signUpFallbackRedirectUrl;
      seen.continueSignUpUrl = params.continueSignUpUrl;
      await navigate?.(params.continueSignUpUrl);
    },
  };

  const result = await runOAuthCallback(client, "/dashboard");

  assert.deepEqual(result, { kind: "consent" });
  assert.equal(seen.signInFallbackRedirectUrl, "/dashboard");
  assert.equal(seen.signUpFallbackRedirectUrl, "/dashboard");
  assert.equal(seen.continueSignUpUrl, OAUTH_CONSENT_TARGET);
});

test("a callback error reaches the caller instead of leaving the spinner up", async () => {
  const blocked = {
    errors: [{ code: "action_blocked", message: "We couldn't verify your browser" }],
  };
  const client: OAuthRedirectClient = {
    handleRedirectCallback: async () => {
      throw blocked;
    },
  };

  await assert.rejects(runOAuthCallback(client, "/dashboard"), (error) => error === blocked);
});

test("another required step is returned for the page to route inside the app", async () => {
  const client: OAuthRedirectClient = {
    handleRedirectCallback: async (_params, navigate) => {
      await navigate?.("/auth/factor-one");
    },
  };

  assert.deepEqual(await runOAuthCallback(client, "/dashboard"), {
    kind: "redirect",
    to: "/auth/factor-one",
  });
});

test("a callback that already completed activation has no extra navigation", async () => {
  const client: OAuthRedirectClient = {
    handleRedirectCallback: async () => undefined,
  };

  assert.deepEqual(await runOAuthCallback(client, "/dashboard"), { kind: "handled" });
});

test("the raw ClerkJS callback is used, never the wrapper that swallows errors", () => {
  const wrapperCallback = async () => undefined;
  const rawCallback = async () => undefined;
  const wrapper = {
    handleRedirectCallback: wrapperCallback,
    clerkjs: { handleRedirectCallback: rawCallback },
  };

  const raw = { handleRedirectCallback: rawCallback };

  assert.equal(resolveRawOAuthClient(wrapper, null), wrapper.clerkjs);
  assert.equal(resolveRawOAuthClient({ handleRedirectCallback: wrapperCallback }, null), null);
  assert.equal(resolveRawOAuthClient(null, raw), raw);
});
