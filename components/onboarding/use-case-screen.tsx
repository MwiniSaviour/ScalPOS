"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, BriefcaseBusiness, UserRound, Wallet } from "lucide-react";
import { IconButton } from "@/components/ui/button";
import { usePos } from "@/lib/store";

const CHOICES = [
  {
    key: "personal",
    label: "Personal finance",
    note: "Track your money, spending and savings.",
    icon: Wallet,
  },
  {
    key: "business",
    label: "My own business",
    note: "Set up a shop of your own.",
    icon: BriefcaseBusiness,
  },
  {
    key: "join",
    label: "Join existing business",
    note: "You work for someone else — use the email your employer gave you.",
    icon: UserRound,
  },
] as const;

export function UseCaseScreen() {
  const router = useRouter();
  const updateSettings = usePos((s) => s.updateSettings);

  function choose(key: (typeof CHOICES)[number]["key"]) {
    if (key === "personal") {
      updateSettings({ businessType: "personal" });
      router.push("/shop/create");
    } else if (key === "business") {
      router.push("/onboarding/business-type");
    } else {
      router.push("/onboarding/join");
    }
  }

  return (
    <div className="anim-fade flex min-h-dvh flex-col px-5 pt-4">
      <div className="safe-t" />
      <header className="flex items-center gap-1">
        <IconButton
          label="Back"
          onClick={() => router.back()}
          className="-ml-2 shrink-0 text-ink"
        >
          <span className="text-[22px] leading-none">‹</span>
        </IconButton>
        <h1 className="min-w-0 flex-1 truncate text-[22px]/7 font-bold tracking-[-0.02em] text-ink">
          What will you use ScalFin for?
        </h1>
      </header>

      <div className="mt-8 flex flex-1 flex-col gap-3">
        {CHOICES.map((choice) => {
          const Icon = choice.icon;
          return (
            <button
              key={choice.key}
              type="button"
              onClick={() => choose(choice.key)}
              className="press flex w-full items-center gap-4 rounded-2xl border border-line2 bg-surface px-4 py-5 text-left"
            >
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-accentsoft text-accent">
                <Icon className="size-[21px]" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[17px] font-semibold text-ink">{choice.label}</span>
                <span className="mt-1 block text-[14px] leading-5 text-ink3">{choice.note}</span>
              </span>
              <ArrowRight className="size-[18px] shrink-0 text-ink3" />
            </button>
          );
        })}
      </div>

      <footer className="sticky bottom-0 mt-6 border-t border-line bg-bg2/95 pt-4 pb-[calc(var(--nova-sab)+12px)] backdrop-blur">
        <p className="text-center text-[13px] text-ink3">
          Already have an account? <Link href="/auth" className="font-semibold text-accent">Log in</Link>
        </p>
      </footer>
    </div>
  );
}
