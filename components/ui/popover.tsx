"use client";

import { X } from "lucide-react";
import { useEffect, type ReactNode } from "react";

export function Popover({
  open,
  onClose,
  children,
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-5">
      <div className="anim-fade absolute inset-0 bg-[var(--scrim)]" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        className="anim-pop relative w-full max-w-sm rounded-2xl border border-line2 bg-bg2 p-4 shadow-xl"
      >
        <button
          aria-label="Close"
          onClick={onClose}
          className="press absolute right-2 top-2 flex size-9 items-center justify-center rounded-full text-ink3 hover:bg-surface2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <X className="size-4" />
        </button>
        {children}
      </div>
    </div>
  );
}
