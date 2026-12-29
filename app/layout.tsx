import type { Metadata, Viewport } from "next";
import { AffiliateRefCapture } from "@/components/affiliate-ref-capture";
import { AppShell } from "@/components/shell/appshell";
import { ClerkGate } from "@/components/shell/clerk-gate";
import "./globals.css";

export const metadata: Metadata = {
  title: "ScalFin — Business & Personal Finance",
  description: "Offline-first POS and personal finance manager for everyone",
  applicationName: "ScalFin",
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48", type: "image/x-icon" },
      { url: "/favicon.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  keywords: [
    "ScalFin", "ScalPOS", "point of sale", "POS", "personal finance", "budgeting",
    "savings goals", "offline-first", "barcode scanning", "receipts", "inventory",
  ],
  alternates: { canonical: "/" },
  other: { "llms-txt": "/llms.txt" },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#eef1f6" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0e17" },
  ],
};

/**
 * Applies the saved theme before the first paint so a light-theme shop never
 * sees a flash of the dark one. Reads a tiny mirror key (not the whole store)
 * and falls back to the device preference.
 */
const THEME_BOOTSTRAP = `(function(){try{
var t=localStorage.getItem("nova-pos-theme");
if(t!=="light"&&t!=="dark"){
t=window.matchMedia&&window.matchMedia("(prefers-color-scheme: light)").matches?"light":"dark";
}
var r=document.documentElement;
r.dataset.theme=t;
r.style.colorScheme=t;
/* native webview: suppress the static landing paint until the pin/home
   screen takes over (boot flag removed after the route decides) */
var cap=window.Capacitor||window.CapacitorCustomPlatform;
var ua=navigator.userAgent||"";
var webview=/wv/i.test(ua)&&/Android/i.test(ua);
if((cap&&cap.isNativePlatform&&cap.isNativePlatform())||webview){r.dataset.novaBoot="1";}
}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkGate>
      <html lang="en" data-theme="dark" suppressHydrationWarning>
        <head>
          <script dangerouslySetInnerHTML={{ __html: THEME_BOOTSTRAP }} />
        </head>
        <body>
          <AffiliateRefCapture />
          <AppShell>{children}</AppShell>
        </body>
      </html>
    </ClerkGate>
  );
}
