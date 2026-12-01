"use client";

import { Button } from "@/components/ui/button";
import { BrandMark } from "@/components/brandmark";
import { markOnboarded } from "@/lib/first-run";
import { bootstrapConnection, joinByEmail, writeConnection } from "@/lib/api/bootstrap";
import { clerkCode, friendlyNetworkError } from "@/lib/clerk-errors";
import { provisionAccount, provisionErrorMessage } from "@/lib/api/provision";
import { useNet } from "@/lib/net";
import { usePos } from "@/lib/store";
import { setSessionUnlocked } from "@/lib/pin";
import { pullAll } from "@/lib/sync/engine";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useAuth, useSignIn, useClerk } from "@clerk/clerk-react";

const EMPTY_DIGITS: string[] = ["", "", "", "", "", ""];

const DRAWER_PASSWORD: string =
  typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
    ? `${crypto.randomUUID()}${crypto.randomUUID()}`
    : `${Date.now()}${Math.random()}`;

export default function AuthCodeScreen() {
  const router = useRouter();
  const sp = useSearchParams();
  const email = sp.get("email") ?? "";
  const isNew = sp.get("new") === "1";
  const fromParam = sp.get("from") ?? "auth";
  const { online } = useNet();
  const { getToken, userId } = useAuth();
  const { signIn } = useSignIn();
  const clerk = useClerk();
  const [digits, setDigits] = useState<string[]>(EMPTY_DIGITS);
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [consent, setConsent] = useState(false);
  const [cool, setCool] = useState(0);
  const cooling = cool > 0;
  const emailSentRef = useRef(false);

  useEffect(() => {
    if (!email) router.replace("/auth");
  }, [email, router]);

  useEffect(() => {
    // New accounts are created server-side: Clerk's client-side sign-up never
    // completes on this instance. The account is provisioned, then the code
    // goes out as an email-code sign-in. Consent comes first, so the code is
    // only sent once the box is ticked.
    if (!isNew || !signIn || !email || !consent || emailSentRef.current) return;
    emailSentRef.current = true;
    void (async () => {
      try {
        const provisioned = await provisionAccount({ email, password: DRAWER_PASSWORD });
        if (!provisioned.ok) {
          emailSentRef.current = false;
          setError(provisionErrorMessage(provisioned.error));
          return;
        }
        await signIn.create({ identifier: email, strategy: "email_code" });
        setCool(30);
      } catch (e) {
        emailSentRef.current = false;
        setError(friendlyNetworkError(e));
      }
    })();
  }, [isNew, signIn, email, consent]);

  const signInStartedRef = useRef(false);

  useEffect(() => {
    if (isNew || !signIn || !email || signInStartedRef.current) return;
    signInStartedRef.current = true;
    const id = setTimeout(() => {
      if (signIn.status) return;
      void (async () => {
        try {
          await signIn.create({ identifier: email, strategy: "email_code" });
          setCool(30);
        } catch (e) {
          const code = clerkCode(e);
          if (code === "form_identifier_not_found" || code === "identifier_not_found") {
            router.replace(`/auth/code?email=${encodeURIComponent(email)}&new=1&from=${fromParam}`);
            return;
          }
          signInStartedRef.current = false;
          setError(friendlyNetworkError(e));
        }
      })();
    }, 400);
    return () => clearTimeout(id);
  }, [isNew, signIn, email, router, fromParam]);

  useEffect(() => {
    if (!cooling) return;
    const id = setInterval(() => setCool((c) => Math.max(0, c - 1)), 1000);
    return () => clearInterval(id);
  }, [cooling]);

  function setDigit(i: number, v: string) {
    setDigits((prev) => {
      const next = [...prev];
      next[i] = v;
      return next;
    });
  }

  function handlePaste(e: React.ClipboardEvent<HTMLInputElement>) {
    e.preventDefault();
    const s = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!s) return;
    setDigits((prev) => {
      const next = [...prev];
      for (let j = 0; j < s.length; j++) next[j] = s[j];
      return next;
    });
    refs.current[Math.min(s.length, 5)]?.focus();
  }

  async function resend() {
    if (cooling || busy) return;
    setBusy(true);
    setError(null);
    try {
      if (!signIn) throw new Error("Sign-in is still loading. Try again.");
      if (isNew) {
        const provisioned = await provisionAccount({ email, password: DRAWER_PASSWORD });
        if (!provisioned.ok) {
          setError(provisionErrorMessage(provisioned.error));
          return;
        }
      }
      await signIn.create({ identifier: email, strategy: "email_code" });
      setCool(30);
    } catch (e) {
      setError(friendlyNetworkError(e));
    } finally {
      setBusy(false);
    }
  }

  async function verify() {
    const code = digits.join("");
    if (!email || code.length < 6) return;
    if (isNew && !consent) {
      setError("Please agree to the Terms and Privacy Policy to create your account.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      if (!signIn) {
        setError("Sign-in state unavailable.");
        return;
      }
      const result = await signIn.attemptFirstFactor({
        strategy: "email_code",
        code,
      });
      if (result.status !== "complete") {
        setError("Couldn't confirm the code — try again.");
        return;
      }
      if (result.createdSessionId) {
        await clerk.setActive({ session: result.createdSessionId });
      }
      markOnboarded();

      if (fromParam === "join") {
        const token = await getToken({ template: "supabase" });
        const uid = userId ?? "";
        if (!token || !uid) {
          setError("Could not confirm your session. Try again.");
          return;
        }
        try {
          const c = await joinByEmail({ access_token: token, user_id: uid, email });
          await pullAll(c);
          const name = email.split("@")[0] || "Member";
          const state = usePos.getState();
          const member =
            state.staff.find((row) => row.name.toLowerCase() === name.toLowerCase()) ??
            state.staff.find((row) => row.role === c.role) ??
            state.staff[0];
          if (member) state.setCurrentStaff(member.id);
          state.updateSettings({
            shopName: c.org_name || "Business",
            ownerId: member?.name ?? name,
          });
          setSessionUnlocked(true);
          usePos.getState().toast(`Joined as ${member?.role ?? c.role}`, "ok");
          router.replace("/home");
        } catch (joinError) {
          setError(joinError instanceof Error ? joinError.message : "Could not join this business.");
        }
        return;
      }

      usePos.getState().toast(
        isNew ? "Account created — connecting your shop" : "Signed in — connecting your shop",
        "ok",
      );
      if (isNew) {
        // Arrived from the Create-your-shop flow with an optional email: create
        // the owner account and immediately bootstrap the new shop onto it.
        let created = false;
        try {
          const token = await getToken({ template: "supabase" });
          const uid = userId ?? "";
          if (token && uid) {
            const c = await bootstrapConnection({
              access_token: token,
              user_id: uid,
              email,
              action: "create",
              businessType: usePos.getState().settings.businessType,
            });
            writeConnection(c);
            created = true;
          }
        } catch {
          /* fall through to connect */
        }
        router.replace(created ? "/" : "/connect");
        return;
      }
      router.replace("/connect");
    } catch (e) {
      if (clerkCode(e) === "form_code_incorrect") {
        setError("That code isn't correct — double-check the latest email, or tap Resend code.");
        return;
      }
      setError(friendlyNetworkError(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="anim-fade flex min-h-dvh flex-col px-5 pt-10">
      <BrandMark />
      <h1 className="mt-5 text-[26px]/7 font-bold text-ink">Enter your code</h1>
      <p className="mt-1 text-[15px] text-ink3">
        {isNew
          ? consent
            ? `Sent to ${email}. Enter the 6-digit code to create your account.`
            : "Agree to the Terms below and we'll send your code by email."
          : `Sent to ${email}. Enter the 6-digit code to sign in.`}
      </p>

      <div className="mt-6 rounded-2xl border border-line bg-surface p-4">
        <div className="flex gap-2" data-testid="code-row">
          {digits.map((d, i) => (
            <input
              key={i}
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={1}
              size={1}
              aria-label={`Digit ${i + 1}`}
              value={d}
              onChange={(e) => {
                const v = e.target.value.replace(/\D/g, "");
                if (!v) {
                  setDigit(i, "");
                  return;
                }
                // Android/email autofill often drops the whole one-time code
                // into the first box. Spread it across the remaining boxes.
                if (v.length > 1) {
                  setDigits((prev) => {
                    const next = [...prev];
                    for (let j = 0; j < v.length && i + j < 6; j++) next[i + j] = v[j];
                    return next;
                  });
                  refs.current[Math.min(5, i + v.length - 1)]?.focus();
                  return;
                }
                setDigit(i, v);
                if (i < 5) refs.current[i + 1]?.focus();
              }}
              onKeyDown={(e) => {
                if (e.key !== "Backspace") return;
                if (!d && i > 0) {
                  e.preventDefault();
                  refs.current[i - 1]?.focus();
                  setDigit(i - 1, "");
                } else if (d) {
                  e.preventDefault();
                  setDigit(i, "");
                }
              }}
              onPaste={i === 0 ? handlePaste : undefined}
              ref={(el) => {
                refs.current[i] = el;
              }}
              className="press h-12 w-full min-w-0 flex-1 rounded-xl border bg-surface2 text-center text-[22px] font-bold text-ink outline-none border-line2 focus:border-accent/60"
            />
          ))}
        </div>
        <Button
          className="mt-4 h-12 rounded-full"
          size="lg"
          block
          loading={busy}
          disabled={digits.some((d) => !d) || busy || !online || !email || (isNew && !consent)}
          onClick={verify}
          data-testid="code-verify"
        >
          Verify &amp; continue
        </Button>
        {isNew && (
          <label className="mt-3 flex cursor-pointer items-start gap-2.5 text-[13px]/5 text-ink3">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              aria-label="Agree to Terms and Privacy Policy"
              data-testid="consent"
              className="mt-0.5 size-4 shrink-0 accent-[var(--accent)]"
            />
            <span>
              I agree to the{" "}
              <a
                href="https://pos.scalmint.com/legal"
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-accent underline-offset-2 hover:underline"
              >
                Terms
              </a>{" "}
              and{" "}
              <a
                href="https://pos.scalmint.com/legal"
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-accent underline-offset-2 hover:underline"
              >
                Privacy Policy
              </a>
              .
            </span>
          </label>
        )}
        <div className="mt-3 flex justify-between text-[14px]">
          <Button variant="ghost" size="sm" disabled={cooling || busy} onClick={resend}>
            {`Resend code${cool > 0 ? ` (${cool}s)` : ""}`}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            disabled={busy}
            onClick={() =>
              router.replace(
                fromParam === "join"
                  ? "/onboarding/join"
                  : fromParam === "connect"
                    ? "/connect"
                    : "/auth",
              )
            }
          >
            Change email
          </Button>
        </div>
      </div>

      {error && <p className="mt-2.5 text-[14px] text-danger">{error}</p>}
    </div>
  );
}

