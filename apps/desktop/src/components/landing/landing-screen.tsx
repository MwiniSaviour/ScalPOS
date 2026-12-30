"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Check,
  Mail,
  MapPin,
  Menu,
  MonitorDown,
  Plus,
  ScanBarcode,
  Smartphone,
  WalletCards,
  X,
  type LucideIcon,
} from "lucide-react";
import { FAQ_ITEMS, PLANS } from "./landing-data";
import { RisingCurveChart } from "./rising-curve-chart";

const PLAY_STORE_URL = "https://play.google.com/store/apps/details?id=com.scalmint.pos";
const WINDOWS_DOWNLOAD_URL = "https://pos.scalmint.com/downloads/scalfin-windows.exe";
const WINDOWS_INSTALLER_SHA256 =
  "cdbf0629e313535543d224271e67c3f0bf0cb769cddca8dc89b209e6a71fe5f1";
const CONTACT_EMAIL = "support@scalmint.com";
const CONTACT_HREF = `mailto:${CONTACT_EMAIL}`;
const ICON_STROKE = 1.75;

export type LandingLinks = {
  login: string;
  billing: string;
  mobileHref: string;
  mobileLabel: string;
  mobileDownload?: boolean;
};

const DEFAULT_LINKS: LandingLinks = {
  login: "/auth/login",
  billing: "/dashboard/billing",
  mobileHref: PLAY_STORE_URL,
  mobileLabel: "Get it on Play Store",
};

export const CAPACITOR_LINKS: LandingLinks = {
  login: "/auth",
  billing: "/billing",
  mobileHref: "/downloads/scalfin-android.apk",
  mobileLabel: "Download Android APK",
  mobileDownload: true,
};

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] focus-visible:ring-offset-2";
const PRIMARY_BUTTON = `inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#047857] px-5 text-sm font-semibold text-white transition duration-150 hover:bg-[#065f46] active:scale-[0.98] motion-reduce:transition-none ${FOCUS_RING}`;
const SECONDARY_BUTTON = `inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-[#0b3b2e]/15 bg-white px-5 text-sm font-semibold text-[#0b241b] transition duration-150 hover:border-[#047857]/40 hover:bg-[#f3faf6] active:scale-[0.98] motion-reduce:transition-none ${FOCUS_RING}`;
const NAV_LINK =
  "rounded-lg text-sm font-medium text-[#42584d] transition-colors duration-150 hover:text-[#047857] motion-reduce:transition-none";
const FOOTER_LINK =
  "rounded-lg text-sm text-[#42584d] transition-colors duration-150 hover:text-[#047857] motion-reduce:transition-none";
const SOCIAL_BUTTON = `inline-flex size-10 items-center justify-center rounded-xl border border-[#0b3b2e]/10 text-[#42584d] transition-colors duration-150 hover:border-[#047857]/35 hover:bg-[#f3faf6] hover:text-[#047857] motion-reduce:transition-none ${FOCUS_RING}`;
const APP_LINK = `inline-flex h-10 items-center gap-2 rounded-xl border border-[#0b3b2e]/10 bg-[#f6faf7] px-2.5 pr-3 text-xs font-semibold text-[#0b241b] transition-colors duration-150 hover:border-[#047857]/35 hover:bg-white motion-reduce:transition-none ${FOCUS_RING}`;

type OtherApp = {
  readonly name: string;
  readonly href: string;
  readonly icon: string;
};

const OTHER_APPS: readonly OtherApp[] = [
  {
    name: "ScalMart",
    href: "https://scalmart.scalmint.com",
    icon: "/landing/apps/scalmart.png",
  },
  {
    name: "ScalDive",
    href: "https://scaldive.scalmint.com",
    icon: "/landing/apps/scaldive.svg",
  },
  {
    name: "Margin",
    href: "https://study.scalmint.com",
    icon: "/landing/apps/margin.png",
  },
  {
    name: "Operasch",
    href: "https://operasch.scalmint.com",
    icon: "/landing/apps/operasch.png",
  },
];

type SocialLink = {
  readonly label: string;
  readonly href: string;
  readonly path: string;
};

const SOCIAL_LINKS: readonly SocialLink[] = [
  {
    label: "X (Twitter)",
    href: "https://x.com/NewtonMwi82427",
    path: "M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z",
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/saviour-l78",
    path: "M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2zM4 6a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",
  },
  {
    label: "Instagram",
    href: "https://www.instagram.com/mwininewton?igsh=MTRzYjAyMjRubXE3",
    path: "M17 2H7a5 5 0 0 0-5 5v10a5 5 0 0 0 5 5h10a5 5 0 0 0 5-5V7a5 5 0 0 0-5-5zm-5 15a5 5 0 1 1 0-10 5 5 0 0 1 0 10zm5.5-10.5a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5z",
  },
  {
    label: "Facebook",
    href: "https://web.facebook.com/profile.php?id=61593517587443",
    path: "M24 12.073c0-6.627-5.373-12-12-12S0 5.446 0 12.073c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.469h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.469h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z",
  },
  {
    label: "WhatsApp",
    href: "https://wa.me/233552703858",
    path: "M20.52 3.449C18.22 1.16 15.245-.013 12.02-.013 5.79-.013.778 5 .778 11.23c0 1.977.518 3.908 1.5 5.607L.5 23.5l6.84-1.762a11.7 11.7 0 005.68 1.45h.005c6.23 0 11.245-5.01 11.25-11.24 0-3.005-1.17-5.83-3.29-7.95zm-8.5 17.94h-.008a9.7 9.7 0 01-4.93-1.35l-.35-.21-4.06 1.045 1.08-3.96-.23-.41a9.68 9.68 0 01-1.48-5.17c0-5.36 4.37-9.73 9.74-9.73 2.6 0 5.04 1.01 6.88 2.85a9.66 9.66 0 012.85 6.88c0 5.37-4.37 9.73-9.74 9.73zm5.34-7.28c-.29-.145-1.72-.85-1.99-.945-.27-.098-.465-.146-.66.146-.197.292-.757.946-.928 1.14-.17.194-.34.218-.633.073-.292-.146-1.233-.455-2.348-1.45-.87-.774-1.456-1.728-1.626-2.02-.17-.292-.018-.45.128-.596.131-.13.292-.34.438-.51.146-.17.194-.292.292-.486.097-.194.049-.365-.024-.51-.073-.146-.66-1.593-.904-2.178-.238-.574-.48-.496-.66-.506h-.563c-.194 0-.51.073-.777.365-.268.292-1.025 1-1.025 2.44s1.05 2.828 1.197 3.022c.146.194 2.07 3.16 5.02 4.43.7.303 1.247.485 1.673.62.7.223 1.337.192 1.84.116.56-.084 1.72-.703 1.964-1.382.243-.68.243-1.26.17-1.382-.073-.122-.268-.194-.56-.34z",
  },
];

const HIGHLIGHTS: { icon: LucideIcon; title: string; body: string }[] = [
  {
    icon: ScanBarcode,
    title: "Check out faster",
    body: "Tap-to-add tiles, camera barcode scanning, discounts and Bluetooth receipts keep the queue moving.",
  },
  {
    icon: WalletCards,
    title: "Get paid your way",
    body: "Record cash and change, Mobile Money, card, split tenders and customer credit on one order.",
  },
  {
    icon: BarChart3,
    title: "See the day clearly",
    body: "Daily sales, payment totals and fast-moving products are ready when you close.",
  },
];

const OFFLINE_POINTS = [
  "Offline register, barcode scanning and Bluetooth receipts",
  "Stock ledger, low-stock alerts and customer credit",
  "Cloud backup, plus multi-device sync on Enterprise",
];

export default function LandingScreen({ links = DEFAULT_LINKS }: { links?: LandingLinks }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const year = new Date().getFullYear();

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <div className="min-h-dvh w-full bg-white text-[#14271f] [color-scheme:light] selection:bg-[#cce9db] selection:text-[#0b241b]">
      <header className="sticky top-0 z-50 border-b border-[#0b3b2e]/10 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between px-5 sm:px-8">
          <Link
            href="/"
            aria-label="ScalFin home"
            className={`inline-flex items-center gap-2 rounded-xl ${FOCUS_RING}`}
          >
            <img
              src="/brandmark.png"
              alt=""
              width={32}
              height={32}
              className="size-8 rounded-xl"
            />
            <span className="text-lg font-semibold tracking-[-0.02em] text-[#0b241b]">
              ScalFin
            </span>
          </Link>

          <nav aria-label="Main" className="hidden items-center gap-8 md:flex">
            <a href="#features" className={`${NAV_LINK} ${FOCUS_RING}`}>
              Features
            </a>
            <a href="#pricing" className={`${NAV_LINK} ${FOCUS_RING}`}>
              Pricing
            </a>
          </nav>

          <div className="hidden items-center gap-2.5 md:flex">
            <Link href={links.login} className={`${NAV_LINK} mr-1 px-2 py-2 ${FOCUS_RING}`}>
              Log in
            </Link>
            <a
              href={WINDOWS_DOWNLOAD_URL}
              className={`inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#0b3b2e]/15 bg-white px-3.5 text-[13px] font-semibold text-[#0b241b] transition-colors duration-150 hover:border-[#047857]/40 hover:bg-[#f3faf6] motion-reduce:transition-none ${FOCUS_RING}`}
            >
              <MonitorDown className="size-4 text-[#047857]" strokeWidth={ICON_STROKE} />
              Windows POS
            </a>
            <a
              href={links.mobileHref}
              target={links.mobileDownload ? undefined : "_blank"}
              rel={links.mobileDownload ? undefined : "noopener noreferrer"}
              download={links.mobileDownload ? "ScalFin-android.apk" : undefined}
              className={`inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#047857] px-3.5 text-[13px] font-semibold text-white transition-colors duration-150 hover:bg-[#065f46] motion-reduce:transition-none ${FOCUS_RING}`}
            >
              <Smartphone className="size-4" strokeWidth={ICON_STROKE} />
              Play Store
            </a>
          </div>

          <button
            type="button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen((open) => !open)}
            className={`inline-flex size-10 items-center justify-center rounded-xl border border-[#0b3b2e]/10 text-[#0b241b] md:hidden ${FOCUS_RING}`}
          >
            {menuOpen ? (
              <X className="size-5" strokeWidth={ICON_STROKE} />
            ) : (
              <Menu className="size-5" strokeWidth={ICON_STROKE} />
            )}
          </button>
        </div>

        {menuOpen ? (
          <div
            id="mobile-menu"
            className="border-t border-[#0b3b2e]/10 bg-white px-5 pb-5 pt-3 md:hidden"
          >
            <nav aria-label="Mobile" className="flex flex-col">
              <a
                href="#features"
                onClick={closeMenu}
                className="rounded-xl px-2 py-3 text-base font-medium text-[#0b241b] transition-colors hover:text-[#047857]"
              >
                Features
              </a>
              <a
                href="#pricing"
                onClick={closeMenu}
                className="rounded-xl px-2 py-3 text-base font-medium text-[#0b241b] transition-colors hover:text-[#047857]"
              >
                Pricing
              </a>
            </nav>
            <div className="mt-3 flex flex-col gap-2 border-t border-[#0b3b2e]/10 pt-4">
              <Link href={links.login} onClick={closeMenu} className={`${SECONDARY_BUTTON} w-full`}>
                Log in
              </Link>
              <a
                href={WINDOWS_DOWNLOAD_URL}
                onClick={closeMenu}
                className={`${SECONDARY_BUTTON} w-full`}
              >
                <MonitorDown className="size-4 text-[#047857]" strokeWidth={ICON_STROKE} />
                Windows POS
              </a>
              <a
                href={links.mobileHref}
                target={links.mobileDownload ? undefined : "_blank"}
                rel={links.mobileDownload ? undefined : "noopener noreferrer"}
                download={links.mobileDownload ? "ScalFin-android.apk" : undefined}
                onClick={closeMenu}
                className={`${PRIMARY_BUTTON} w-full`}
              >
                <Smartphone className="size-4" strokeWidth={ICON_STROKE} />
                {links.mobileLabel}
              </a>
            </div>
          </div>
        ) : null}
      </header>

      <main>
        <section className="bg-[linear-gradient(180deg,#eaf5ef_0%,#f6faf7_72%)]">
          <div className="mx-auto max-w-[1280px] px-5 pb-16 pt-14 sm:px-8 sm:pb-24 sm:pt-20 lg:pt-24">
            <div className="mx-auto max-w-4xl text-center">
              <p className="text-sm font-medium text-[#047857]">ScalFin, formerly ScalPOS</p>
              <h1 className="mt-4 text-balance text-[2.25rem] font-semibold leading-[1.08] tracking-[-0.045em] text-[#0b241b] sm:text-5xl lg:text-6xl">
                Business and personal finance,{" "}
                <span className="block text-[#047857]">in one account</span>
              </h1>
              <p className="mx-auto mt-5 max-w-xl text-base leading-7 text-[#42584d] sm:text-lg sm:leading-8">
                Offline-first point of sale for retail, pharmacy, restaurant and salon, plus
                personal finance on mobile.
              </p>

              <div className="mt-8 flex flex-col items-center gap-3">
                <a href={CONTACT_HREF} className={`${PRIMARY_BUTTON} px-7`}>
                  <Mail className="size-4" strokeWidth={ICON_STROKE} />
                  Contact
                </a>
                <p className="text-sm text-[#42584d]">
                  Email{" "}
                  <a
                    href={CONTACT_HREF}
                    className={`rounded-lg font-medium text-[#047857] underline-offset-4 transition-colors duration-150 hover:text-[#065f46] hover:underline motion-reduce:transition-none ${FOCUS_RING}`}
                  >
                    {CONTACT_EMAIL}
                  </a>
                </p>
              </div>
            </div>

            <div className="mx-auto mt-12 max-w-6xl sm:mt-16">
              <RisingCurveChart />
            </div>

            <div className="mx-auto mt-12 max-w-5xl sm:mt-14">
              <div className="overflow-hidden rounded-2xl border border-[#0b3b2e]/10 bg-white shadow-[0_30px_70px_-42px_rgba(4,120,87,0.35)]">
                <img
                  src="/landing/checkout-desktop.webp"
                  width={1600}
                  height={900}
                  alt="Cashier ringing up a sale on the ScalFin POS desktop register while a customer pays."
                  className="block aspect-[16/9] w-full object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="scroll-mt-20 bg-white py-20 sm:py-28">
          <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
            <div className="max-w-2xl">
              <h2 className="text-3xl font-semibold tracking-[-0.03em] text-[#0b241b] sm:text-4xl">
                Everything the counter needs
              </h2>
              <p className="mt-4 text-base leading-7 text-[#42584d] sm:text-lg">
                Sales, stock and customer balances stay in one place, online or offline.
              </p>
            </div>

            <div className="mt-12 grid items-center gap-10 lg:mt-16 lg:grid-cols-12 lg:gap-14">
              <div className="lg:col-span-7">
                <img
                  src="/landing/checkout-counter.webp"
                  width={1600}
                  height={900}
                  loading="lazy"
                  decoding="async"
                  alt="Cashier ringing up a customer's items on the ScalFin POS checkout screen at a retail counter."
                  className="aspect-[16/9] w-full rounded-2xl border border-[#0b3b2e]/10 bg-[#f6faf7] object-cover"
                />
              </div>

              <div className="lg:col-span-5">
                <ul className="divide-y divide-[#0b3b2e]/10 border-y border-[#0b3b2e]/10">
                  {HIGHLIGHTS.map(({ icon: Icon, title, body }) => (
                    <li key={title} className="flex gap-4 py-6">
                      <Icon
                        className="mt-0.5 size-5 shrink-0 text-[#047857]"
                        strokeWidth={ICON_STROKE}
                      />
                      <div>
                        <h3 className="text-base font-semibold text-[#0b241b]">{title}</h3>
                        <p className="mt-1.5 text-sm leading-6 text-[#42584d]">{body}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-[#f3f9f5] py-20 sm:py-28">
          <div className="mx-auto grid max-w-[1280px] items-center gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-6 lg:pr-6">
              <h2 className="text-3xl font-semibold tracking-[-0.03em] text-[#0b241b] sm:text-4xl">
                Works when the network doesn&apos;t.
              </h2>
              <p className="mt-4 max-w-xl text-base leading-7 text-[#42584d] sm:text-lg">
                Sales, stock and receipts stay on your device. Changes sync when data returns, so
                a slow network never stops the queue.
              </p>
              <ul className="mt-7 space-y-4">
                {OFFLINE_POINTS.map((point) => (
                  <li key={point} className="flex gap-3 text-[15px] leading-6 text-[#243d33]">
                    <Check
                      className="mt-1 size-4 shrink-0 text-[#047857]"
                      strokeWidth={ICON_STROKE}
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-6">
              <div className="mx-auto max-w-md lg:ml-auto lg:mr-0">
                <img
                  src="/landing/inventory-mobile.webp"
                  width={1000}
                  height={1070}
                  loading="lazy"
                  decoding="async"
                  alt="Pharmacy cashier checking stock in the ScalFin mobile app while serving a customer."
                  className="h-auto w-full rounded-2xl border border-[#0b3b2e]/10 bg-white object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        <section id="history" className="scroll-mt-20 bg-white py-20 sm:py-28">
          <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-semibold tracking-[-0.03em] text-[#0b241b] sm:text-4xl">
                From cash box to connected checkout
              </h2>
              <p className="mt-4 text-base leading-7 text-[#42584d] sm:text-lg">
                Ghanaian shops have always run on speed and trust. Here is how the counter
                evolved, and where ScalFin fits in.
              </p>
            </div>

            <figure className="mx-auto mt-10 max-w-5xl sm:mt-12">
              <img
                src="/landing/pos-evolution-ghana.webp"
                width={1600}
                height={900}
                loading="lazy"
                decoding="async"
                alt="Infographic showing point-of-sale systems in Ghana evolving from a traditional cash box and mechanical calculator to electronic cash registers, computer-based POS and ScalFin POS."
                className="h-auto w-full rounded-2xl border border-[#0b3b2e]/10"
              />
              <figcaption className="mt-4 text-center text-sm text-[#4c6257]">
                Point-of-sale systems in Ghana, from the early cash box to ScalFin POS.
              </figcaption>
            </figure>
          </div>
        </section>

        <section id="pricing" className="scroll-mt-20 bg-[#f6faf7] py-20 sm:py-28">
          <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
            <div className="max-w-2xl">
              <h2 className="text-3xl font-semibold tracking-[-0.03em] text-[#0b241b] sm:text-4xl">
                One price per app
              </h2>
              <p className="mt-4 text-base leading-7 text-[#42584d] sm:text-lg">
                Every app starts with a 7-day free trial. After that, pay yearly only for the
                apps you use. Personal finance is mobile only.
              </p>
            </div>

            <div className="mt-12 grid gap-10 lg:grid-cols-2 lg:gap-16">
              {PLANS.map((plan) => (
                <article
                  key={plan.id}
                  className="flex flex-col border-t-2 border-[#047857] pt-7"
                >
                  <div className="flex items-center justify-between gap-4">
                    <h3 className="text-xl font-semibold tracking-[-0.02em] text-[#0b241b]">
                      {plan.name}
                    </h3>
                    {plan.recommended ? (
                      <span className="rounded-xl bg-[#dff1e7] px-3 py-1 text-xs font-semibold text-[#065f46]">
                        For growing teams
                      </span>
                    ) : null}
                  </div>

                  <div className="mt-5 flex items-end gap-2">
                    <span className="text-4xl font-semibold tracking-[-0.04em] text-[#0b241b] sm:text-5xl">
                      ₵{plan.price}
                    </span>
                    <span className="pb-1 text-sm text-[#4c6257]">per year</span>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-[#42584d]">
                    About ₵{plan.monthly} a month, billed yearly. {plan.blurb}
                  </p>

                  <ul className="mt-7 flex-1 space-y-3.5 border-t border-[#0b3b2e]/10 pt-7">
                    {plan.features.map((feature) => (
                      <li
                        key={feature}
                        className="flex gap-3 text-[15px] leading-6 text-[#243d33]"
                      >
                        <Check
                          className="mt-1 size-4 shrink-0 text-[#047857]"
                          strokeWidth={ICON_STROKE}
                        />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <a
                    href={CONTACT_HREF}
                    className={`mt-8 ${
                      plan.recommended
                        ? PRIMARY_BUTTON
                        : SECONDARY_BUTTON
                    } w-full sm:w-auto sm:self-start`}
                  >
                    Contact
                    <ArrowRight className="size-4" strokeWidth={ICON_STROKE} />
                  </a>
                </article>
              ))}
            </div>

            <p className="mt-8 max-w-3xl text-sm leading-6 text-[#4c6257]">
              Each app has its own subscription and isolated data. Prices in Ghana cedis, billed
              through Paystack.
            </p>
          </div>
        </section>

        <section id="faq" className="scroll-mt-20 bg-white py-20 sm:py-28">
          <div className="mx-auto max-w-3xl px-5 sm:px-8">
            <h2 className="text-3xl font-semibold tracking-[-0.03em] text-[#0b241b] sm:text-4xl">
              Questions, answered
            </h2>
            <div className="mt-8 border-t border-[#0b3b2e]/10">
              {FAQ_ITEMS.map((item) => (
                <details key={item.id} className="group border-b border-[#0b3b2e]/10">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-6 rounded-xl py-5 text-left text-base font-medium text-[#0b241b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] [&::-webkit-details-marker]:hidden">
                    <span>{item.q}</span>
                    <Plus
                      className="size-4 shrink-0 text-[#047857] transition-transform duration-150 group-open:rotate-45 motion-reduce:transition-none"
                      strokeWidth={ICON_STROKE}
                    />
                  </summary>
                  <p className="max-w-[65ch] pb-5 pr-8 text-[15px] leading-7 text-[#42584d]">
                    {item.a}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section
          aria-labelledby="download-heading"
          className="bg-[#eaf5ef] py-20 sm:py-28"
        >
          <div className="mx-auto max-w-3xl px-5 text-center sm:px-8">
            <h2
              id="download-heading"
              className="text-3xl font-semibold tracking-[-0.03em] text-[#0b241b] sm:text-4xl"
            >
              Ready for a faster counter?
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-[#42584d] sm:text-lg">
              Questions about plans or setup? Email us and we will help you get started.
            </p>

            <div className="mt-8 flex justify-center">
              <a href={CONTACT_HREF} className={`${PRIMARY_BUTTON} px-7`}>
                Contact
                <ArrowRight className="size-4" strokeWidth={ICON_STROKE} />
              </a>
            </div>

            <div className="mx-auto mt-10 flex max-w-2xl flex-col gap-3 sm:flex-row sm:justify-center">
              <a href={WINDOWS_DOWNLOAD_URL} className={SECONDARY_BUTTON}>
                <MonitorDown className="size-4 text-[#047857]" strokeWidth={ICON_STROKE} />
                Download for Windows
              </a>
              <a
                href={links.mobileHref}
                target={links.mobileDownload ? undefined : "_blank"}
                rel={links.mobileDownload ? undefined : "noopener noreferrer"}
                download={links.mobileDownload ? "ScalFin-android.apk" : undefined}
                className={SECONDARY_BUTTON}
              >
                <Smartphone className="size-4 text-[#047857]" strokeWidth={ICON_STROKE} />
                {links.mobileLabel}
              </a>
            </div>

            <p className="mx-auto mt-6 max-w-2xl text-xs leading-6 text-[#4c6257] sm:text-sm">
              Windows may show a SmartScreen warning. Choose{" "}
              <span className="font-medium text-[#243d33]">More info</span>, then{" "}
              <span className="font-medium text-[#243d33]">Run anyway</span>. Verify the installer
              SHA-256:{" "}
              <code className="break-all font-mono text-[11px] text-[#243d33] sm:text-xs">
                {WINDOWS_INSTALLER_SHA256}
              </code>
            </p>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#0b3b2e]/10 bg-white">
        <div className="mx-auto max-w-[1280px] px-5 py-14 sm:px-8 sm:py-16">
          <div className="grid grid-cols-2 gap-x-8 gap-y-10 md:grid-cols-12">
            <div className="col-span-2 md:col-span-3">
              <Link
                href="/"
                aria-label="ScalFin home"
                className={`inline-flex items-center gap-2 rounded-xl ${FOCUS_RING}`}
              >
                <img
                  src="/brandmark.png"
                  alt=""
                  width={32}
                  height={32}
                  className="size-8 rounded-xl"
                />
                <span className="text-lg font-semibold tracking-[-0.02em] text-[#0b241b]">
                  ScalFin
                </span>
              </Link>
              <p className="mt-4 max-w-xs text-sm leading-6 text-[#42584d]">
                Offline-first point of sale and personal finance for Ghanaian businesses.
              </p>
            </div>

            <nav aria-label="Explore" className="md:col-span-2">
              <p className="text-sm font-semibold text-[#0b241b]">Explore</p>
              <ul className="mt-4 space-y-3">
                <li>
                  <a href="#features" className={`${FOOTER_LINK} ${FOCUS_RING}`}>
                    Features
                  </a>
                </li>
                <li>
                  <a href="#pricing" className={`${FOOTER_LINK} ${FOCUS_RING}`}>
                    Pricing
                  </a>
                </li>
                <li>
                  <a href="#faq" className={`${FOOTER_LINK} ${FOCUS_RING}`}>
                    FAQ
                  </a>
                </li>
                <li>
                  <a href="#history" className={`${FOOTER_LINK} ${FOCUS_RING}`}>
                    Our history
                  </a>
                </li>
              </ul>
            </nav>

            <nav aria-label="Company" className="md:col-span-2">
              <p className="text-sm font-semibold text-[#0b241b]">Company</p>
              <ul className="mt-4 space-y-3">
                <li>
                  <a href="#history" className={`${FOOTER_LINK} ${FOCUS_RING}`}>
                    About ScalFin
                  </a>
                </li>
                <li>
                  <Link href="/legal" className={`${FOOTER_LINK} ${FOCUS_RING}`}>
                    Legal and privacy
                  </Link>
                </li>
                <li>
                  <Link href="/data-deletion" className={`${FOOTER_LINK} ${FOCUS_RING}`}>
                    Data deletion
                  </Link>
                </li>
              </ul>
            </nav>

            <nav aria-label="Account" className="md:col-span-2">
              <p className="text-sm font-semibold text-[#0b241b]">Account</p>
              <ul className="mt-4 space-y-3">
                <li>
                  <Link href={links.login} className={`${FOOTER_LINK} ${FOCUS_RING}`}>
                    Log in
                  </Link>
                </li>
                <li>
                  <a href={CONTACT_HREF} className={`${FOOTER_LINK} ${FOCUS_RING}`}>
                    Contact
                  </a>
                </li>
                <li>
                  <Link href={links.billing} className={`${FOOTER_LINK} ${FOCUS_RING}`}>
                    Plans and billing
                  </Link>
                </li>
              </ul>
            </nav>

            <div className="md:col-span-3">
              <p className="text-sm font-semibold text-[#0b241b]">Contact us</p>
              <ul className="mt-4 space-y-3 text-sm text-[#42584d]">
                <li className="flex items-start gap-2.5">
                  <MapPin
                    className="mt-0.5 size-4 shrink-0 text-[#047857]"
                    strokeWidth={ICON_STROKE}
                  />
                  <span>Accra, Ghana</span>
                </li>
                <li>
                  <a
                    href={CONTACT_HREF}
                    className={`inline-flex items-start gap-2.5 rounded-lg transition-colors duration-150 hover:text-[#047857] motion-reduce:transition-none ${FOCUS_RING}`}
                  >
                    <Mail
                      className="mt-0.5 size-4 shrink-0 text-[#047857]"
                      strokeWidth={ICON_STROKE}
                    />
                    <span>
                      support@<wbr />
                      scalmint.com
                    </span>
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-12 border-t border-[#0b3b2e]/10 pt-6">
            <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="text-xs font-semibold tracking-[0.14em] text-[#4c6257] uppercase">
                  Other ScalMint apps
                </p>
                <div
                  className="mt-3 flex flex-wrap items-center gap-2"
                  role="group"
                  aria-label="Other ScalMint apps"
                >
                  {OTHER_APPS.map((app) => (
                    <a
                      key={app.name}
                      href={app.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Open ${app.name} (opens in a new tab)`}
                      className={APP_LINK}
                    >
                      <span className="flex size-7 shrink-0 items-center justify-center overflow-hidden rounded-[8px] border border-[#0b3b2e]/10 bg-white">
                        <img
                          src={app.icon}
                          alt=""
                          width={28}
                          height={28}
                          className="size-full object-cover"
                        />
                      </span>
                      <span>{app.name}</span>
                    </a>
                  ))}
                </div>
              </div>

              <div className="lg:flex lg:flex-col lg:items-end">
                <p className="text-xs font-semibold tracking-[0.14em] text-[#4c6257] uppercase">
                  Follow ScalMint
                </p>
                <div
                  className="mt-3 flex flex-wrap items-center gap-2"
                  role="group"
                  aria-label="ScalMint on social media"
                >
                  {SOCIAL_LINKS.map((social) => (
                    <a
                      key={social.label}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`ScalMint on ${social.label}`}
                      className={SOCIAL_BUTTON}
                    >
                      <svg
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                        className="size-[18px]"
                        fill="currentColor"
                      >
                        <path d={social.path} />
                      </svg>
                    </a>
                  ))}
                </div>
              </div>
            </div>

            <p className="mt-8 text-xs text-[#4c6257]">
              © {year} ScalMint. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
