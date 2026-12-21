"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useAuth, useClerk } from "@clerk/clerk-react"
import { AuthError, AuthShell } from "@/components/auth/auth-shell"
import { clerkCode, friendlyClerkError } from "@/lib/clerk-errors"
import { resolveRawOAuthClient, runOAuthCallback } from "@/lib/oauth-callback"

type RawSignUp = {
  update: (params: { legalAccepted: boolean }) => Promise<{
    status: string
    createdSessionId?: string | null
  }>
}

type RawSignedInClerk = {
  client?: { signUp?: RawSignUp | null } | null
}

function isAppPath(to: string): boolean {
  return to.startsWith("/") && !to.startsWith("//")
}

export default function SsoCallbackPage() {
  const router = useRouter()
  const clerk = useClerk()
  const { isLoaded } = useAuth()
  const started = useRef(false)
  const [phase, setPhase] = useState<"working" | "consent" | "error">("working")
  const [consent, setConsent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function rawClerk() {
    const globalClerk =
      typeof window !== "undefined" ? (window as unknown as { Clerk?: unknown }).Clerk : null
    return resolveRawOAuthClient(clerk, globalClerk)
  }

  useEffect(() => {
    if (!isLoaded || started.current) return
    started.current = true

    const raw = rawClerk()
    if (!raw) {
      setError("We couldn't finish signing you in. Go back and try again.")
      setPhase("error")
      return
    }

    void runOAuthCallback(raw, "/dashboard")
      .then((result) => {
        if (result.kind === "consent") {
          setPhase("consent")
          return
        }
        if (result.kind === "redirect") {
          router.replace(isAppPath(result.to) ? result.to : "/auth/login")
          return
        }
        router.replace("/dashboard")
      })
      .catch((cause: unknown) => {
        if (clerkCode(cause) === "session_exists") {
          router.replace("/dashboard")
          return
        }
        console.error("[scalfin] OAuth callback failed:", cause)
        setError(friendlyClerkError(cause))
        setPhase("error")
      })
  }, [clerk, isLoaded, router])

  async function handleConsent() {
    if (!consent || busy) return
    setBusy(true)
    setError(null)
    try {
      const raw = rawClerk() as (RawSignedInClerk & object) | null
      const pending = raw?.client?.signUp
      if (!pending) {
        setError("This sign-up expired. Go back and continue with Google again.")
        return
      }
      const updated = await pending.update({ legalAccepted: true })
      if (updated.status !== "complete" || !updated.createdSessionId) {
        setError("Your account needs one more step. Go back and sign in to continue.")
        return
      }
      await clerk.setActive({ session: updated.createdSessionId })
      router.replace("/dashboard")
    } catch (cause) {
      console.error("[scalfin] OAuth legal consent failed:", cause)
      setError(friendlyClerkError(cause))
    } finally {
      setBusy(false)
    }
  }

  if (phase === "consent") {
    return (
      <AuthShell
        title="One last step"
        subtitle="Accept the Terms and Privacy Policy to finish creating your ScalFin account with Google."
      >
        <AuthError message={error} />
        <label className="flex items-start gap-2 text-sm text-muted">
          <input
            type="checkbox"
            checked={consent}
            onChange={(event) => setConsent(event.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-border text-primary focus:ring-primary/20"
          />
          <span>
            I agree to the{" "}
            <a
              href="/legal?doc=terms"
              target="_blank"
              rel="noreferrer"
              className="font-medium text-primary hover:underline"
            >
              Terms
            </a>{" "}
            and{" "}
            <a
              href="/legal?doc=privacy"
              target="_blank"
              rel="noreferrer"
              className="font-medium text-primary hover:underline"
            >
              Privacy Policy
            </a>
            .
          </span>
        </label>
        <button
          type="button"
          onClick={() => void handleConsent()}
          disabled={!consent || busy}
          className="btn-primary mt-5 w-full py-3 disabled:opacity-60"
        >
          {busy ? "Finishing…" : "Agree & continue"}
        </button>
        <p className="mt-4 text-center text-sm text-muted">
          Wrong account?{" "}
          <Link href="/auth/login" className="font-semibold text-primary hover:underline">
            Sign in
          </Link>
        </p>
      </AuthShell>
    )
  }

  if (phase === "error") {
    return (
      <AuthShell
        title="We couldn't finish signing you in"
        subtitle="Your Google account wasn't connected to ScalFin. Nothing was changed."
      >
        <AuthError message={error} />
        <Link href="/auth/login" className="btn-primary block w-full py-3 text-center">
          Back to sign in
        </Link>
        <p className="mt-4 text-center text-sm text-muted">
          Need a new account?{" "}
          <Link href="/auth/register" className="font-semibold text-primary hover:underline">
            Create one
          </Link>
        </p>
      </AuthShell>
    )
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-3">
        <div className="h-9 w-9 animate-spin rounded-full border-2 border-border border-t-primary" />
        <p className="text-sm text-muted">Finishing sign in…</p>
      </div>
    </div>
  )
}
