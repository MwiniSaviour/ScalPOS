"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ChevronLeft } from "lucide-react";
import { Button, IconButton } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useNet } from "@/lib/net";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function JoinScreen() {
  const router = useRouter();
  const { online } = useNet();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);

  function proceed() {
    const clean = email.trim();
    if (!EMAIL_RE.test(clean)) {
      setError("Enter the email your owner added you with.");
      return;
    }
    setError(null);
    router.push(`/auth/code?email=${encodeURIComponent(clean)}&from=join`);
  }

  return (
    <div className="anim-fade flex min-h-dvh flex-col px-5 pt-4">
      <div className="safe-t" />
      <header className="flex items-center gap-1">
        <IconButton label="Back" onClick={() => router.back()} className="-ml-2 shrink-0 text-ink">
          <ChevronLeft className="size-[24px]" strokeWidth={2.2} />
        </IconButton>
        <h1 className="min-w-0 flex-1 truncate text-[22px]/7 font-bold tracking-[-0.02em] text-ink">
          Join existing business
        </h1>
      </header>

      <div className="mt-8 flex-1">
        <p className="text-[15px] leading-6 text-ink2">
          Enter the email your owner added you with. Your owner adds your email. We check it and open the business.
        </p>
        <div className="mt-6">
          <Input
            label="Work email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@business.com"
            type="email"
            inputMode="email"
            autoCapitalize="none"
            autoCorrect="off"
            error={error ?? undefined}
          />
        </div>
        {!online && (
          <p className="mt-4 text-[13px] text-warn">
            You need a connection to join. Your data stays on this device until then.
          </p>
        )}
      </div>

      <footer className="sticky bottom-0 mt-6 border-t border-line bg-bg2/95 pt-3 pb-[calc(var(--nova-sab)+12px)] backdrop-blur">
        <Button block size="lg" onClick={proceed} disabled={!email.trim()}>
          Continue
        </Button>
      </footer>
    </div>
  );
}
