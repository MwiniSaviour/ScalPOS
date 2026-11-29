"use client";

import * as Sentry from "@sentry/nextjs";
import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    Sentry.captureException(error, { tags: { boundary: "global" } });
    console.error("[nova] unhandled app error", error);
  }, [error]);

  return (
    <html>
      <body className="flex min-h-dvh flex-col justify-center bg-bg px-6 text-ink">
        <h1 className="text-[22px] font-bold">Something went wrong</h1>
        <p className="mt-2 text-[14px] text-ink3">
          The error has been logged. Try again, or reload the app.
        </p>
        <pre className="mt-4 max-h-40 overflow-auto rounded-xl bg-surface2 p-3 text-[12px] text-danger">
          {error.message || "Unknown error"}
        </pre>
        <button
          onClick={() => reset()}
          className="mt-5 h-12 rounded-xl bg-accent font-semibold text-accentink"
        >
          Try again
        </button>
        <button
          onClick={() => window.location.reload()}
          className="mt-2 h-12 rounded-xl border border-line2 font-semibold"
        >
          Reload app
        </button>
      </body>
    </html>
  );
}
