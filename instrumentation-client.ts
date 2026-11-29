import * as Sentry from "@sentry/nextjs";

const DSN = process.env.NEXT_PUBLIC_SENTRY_DSN;

if (DSN) {
  Sentry.init({
    dsn: DSN,
    tracesSampleRate: 0.1,
    replaysSessionSampleRate: 0,
    replaysOnErrorSampleRate: 0,
    debug: false,
    beforeSend(event) {
      try {
        if (typeof window !== "undefined") {
          event.extra = {
            ...(event.extra ?? {}),
            path: window.location.pathname,
            activeBusiness: localStorage.getItem("nova-pos-businesses-v1")
              ? JSON.parse(localStorage.getItem("nova-pos-businesses-v1")!).activeId
              : "unknown",
          };
        }
      } catch {}
      return event;
    },
  });
}
