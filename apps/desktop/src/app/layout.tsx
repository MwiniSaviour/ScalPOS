import type { Metadata, Viewport } from "next"
import { Providers as WebProviders } from "@/components/providers"
import { Providers as OfflineProviders } from "@/components/providers-offline"
const Providers = process.env.NEXT_PUBLIC_OFFLINE_DESKTOP === "1" ? OfflineProviders : WebProviders
import { AffiliateRefCapture } from "@/components/affiliate-ref-capture"
import { LegacyServiceWorkerCleanup } from "@/components/legacy-sw-cleanup"
import { Geist, Geist_Mono } from "next/font/google"
import "./globals.css"

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
})

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
})

export const metadata: Metadata = {
  metadataBase: new URL("https://pos.scalmint.com"),
  title: "ScalFin",
  description: "Business point of sale and personal finance manager",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48", type: "image/x-icon" },
      { url: "/favicon.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  appleWebApp: {
    capable: true,
    title: "ScalFin",
    statusBarStyle: "black-translucent",
  },
  openGraph: {
    type: "website",
    siteName: "ScalFin",
    title: "ScalFin — Business & Personal Finance",
    description:
      "Offline-first point of sale and personal finance manager: register, inventory, customer credit, staff roles, budgets and savings goals.",
    url: "/",
    images: [
      {
        url: "/icon-512-app.png",
        width: 512,
        height: 512,
        alt: "ScalFin",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "ScalFin — Business & Personal Finance",
    description:
      "Offline-first point of sale and personal finance manager for everyone.",
    images: ["/icon-512-app.png"],
  },
  keywords: [
    "ScalFin", "ScalPOS", "point of sale", "POS", "personal finance", "budgeting",
    "savings goals", "offline-first", "barcode scanning", "receipts", "inventory",
  ],
  alternates: { canonical: "/" },
  other: {
    "mobile-web-app-capable": "yes",
    "llms-txt": "/llms.txt",
  },
  robots: {
    index: true,
    follow: true,
  },
}

export const viewport: Viewport = {
  themeColor: "#047857",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable}`}
    >
      <head>
        <link rel="manifest" href="/manifest.webmanifest" />
      </head>
      <body className="min-h-screen antialiased">
        <LegacyServiceWorkerCleanup />
        <AffiliateRefCapture />
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
