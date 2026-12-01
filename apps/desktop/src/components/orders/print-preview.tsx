"use client"

import type { ReactNode } from "react"
import { Printer, X } from "lucide-react"
import { isBackdropClick } from "@/lib/backdrop"

export function PrintPreview({
  children,
  onClose,
  onPrint,
}: {
  children: ReactNode
  onClose: () => void
  onPrint: () => void
}) {
  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-4 print:hidden"
      onClick={(e) => { if (isBackdropClick(e)) onClose() }}
    >
      <div className="flex max-h-[92vh] w-full max-w-md flex-col overflow-hidden rounded-xl border border-border bg-card shadow-xl">
        <div className="flex items-center justify-between border-b border-border px-5 py-3">
          <h2 className="text-base font-bold text-foreground">Receipt preview</h2>
          <button onClick={onClose} className="btn-ghost p-1" aria-label="Close preview">
            <X size={18} />
          </button>
        </div>
        <div className="overflow-y-auto bg-muted-bg/40 p-5">
          <div className="mx-auto w-full max-w-[320px] rounded-md bg-white p-3 shadow-sm">
            {children}
          </div>
        </div>
        <div className="flex gap-3 border-t border-border px-5 py-4">
          <button onClick={onClose} className="btn-secondary flex-1">Close</button>
          <button onClick={onPrint} className="btn-primary flex-1">
            <Printer size={16} />
            Print
          </button>
        </div>
      </div>
    </div>
  )
}
