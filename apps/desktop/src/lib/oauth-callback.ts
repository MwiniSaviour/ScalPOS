export const OAUTH_CONSENT_TARGET = "/auth/sso-callback?step=consent"

export type OAuthCallbackParams = {
  signInFallbackRedirectUrl: string
  signUpFallbackRedirectUrl: string
  continueSignUpUrl: string
}

export type OAuthRedirectClient = {
  handleRedirectCallback: (
    params: OAuthCallbackParams,
    navigate?: (to: string) => void | Promise<unknown>,
  ) => Promise<unknown>
}

export type OAuthCallbackResult =
  | { kind: "consent" }
  | { kind: "redirect"; to: string }
  | { kind: "handled" }

export async function runOAuthCallback(
  client: OAuthRedirectClient,
  fallbackRedirectUrl: string,
): Promise<OAuthCallbackResult> {
  let intercepted: string | null = null
  await client.handleRedirectCallback(
    {
      signInFallbackRedirectUrl: fallbackRedirectUrl,
      signUpFallbackRedirectUrl: fallbackRedirectUrl,
      continueSignUpUrl: OAUTH_CONSENT_TARGET,
    },
    (to) => {
      intercepted = to
    },
  )
  if (intercepted === OAUTH_CONSENT_TARGET) return { kind: "consent" }
  if (intercepted) return { kind: "redirect", to: intercepted }
  return { kind: "handled" }
}

function isRedirectClient(value: unknown): value is OAuthRedirectClient {
  return (
    !!value &&
    typeof value === "object" &&
    typeof (value as { handleRedirectCallback?: unknown }).handleRedirectCallback === "function"
  )
}

export function resolveRawOAuthClient(wrapper: unknown, globalClerk: unknown): OAuthRedirectClient | null {
  if (wrapper && typeof wrapper === "object") {
    const internal = (wrapper as { clerkjs?: unknown }).clerkjs
    if (isRedirectClient(internal)) return internal
  }
  if (isRedirectClient(globalClerk)) return globalClerk
  return null
}
