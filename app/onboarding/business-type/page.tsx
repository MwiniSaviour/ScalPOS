"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ChevronLeft } from "lucide-react";
import { Button, IconButton } from "@/components/ui/button";
import { BusinessTypePicker } from "@/components/ui/business-type-picker";
import { usePos } from "@/lib/store";
import type { BusinessType } from "@/lib/types";

const BUSINESS_TYPES: BusinessType[] = ["retail", "pharmacy", "restaurant", "salon"];

export default function BusinessTypeScreen() {
  const router = useRouter();
  const updateSettings = usePos((s) => s.updateSettings);
  const [selected, setSelected] = useState<BusinessType | null>(null);

  function proceed() {
    if (!selected) return;
    updateSettings({ businessType: selected });
    router.push("/shop/create");
  }

  return (
    <div className="anim-fade flex min-h-dvh flex-col px-5 pt-4">
      <div className="safe-t" />
      <header className="flex items-center gap-1">
        <IconButton label="Back" onClick={() => router.back()} className="-ml-2 shrink-0 text-ink">
          <ChevronLeft className="size-[24px]" strokeWidth={2.2} />
        </IconButton>
        <h1 className="min-w-0 flex-1 truncate text-[22px]/7 font-bold tracking-[-0.02em] text-ink">
          Choose your business type
        </h1>
      </header>

      <div className="mt-8 flex-1">
        <BusinessTypePicker
          value={selected}
          onChange={setSelected}
          values={BUSINESS_TYPES}
          showHeading={false}
        />
      </div>

      <footer className="sticky bottom-0 mt-6 border-t border-line bg-bg2/95 pt-3 pb-[calc(var(--nova-sab)+12px)] backdrop-blur">
        <Button block size="lg" onClick={proceed} disabled={!selected}>
          Continue
        </Button>
      </footer>
    </div>
  );
}
