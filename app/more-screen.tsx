"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Confirm } from "@/components/ui/confirm";
import { Input } from "@/components/ui/input";
import { Sheet } from "@/components/ui/sheet";
import { Segmented } from "@/components/ui/segmented";
import { BluetoothScannerSheet } from "@/components/scanner/bluetooth-scanner";
import { BusinessTypePicker, businessTypeLabel } from "@/components/ui/business-type-picker";
import {
  activeId,
  createBusiness,
  listBusinesses,
  switchBusiness,
  updateBusinessEmail,
  updateBusinessSubscription,
  type BusinessProfile,
} from "@/lib/businesses";
import type { BusinessType } from "@/lib/types";
import {
  readConnection,
  writeConnection,
  type SyncConnection,
} from "@/lib/api/bootstrap";
import { useSettings, usePos } from "@/lib/store";
import { useEntitlement, planAllowsEnterprise } from "@/lib/entitlement";
import { isDemoMode, exitDemo } from "@/lib/demo";
import { installCatalogs } from "@/lib/catalog/install";
import {
  RETAIL_SUBTYPES,
  type CatalogId,
  type RetailSubtype,
} from "@/lib/catalog/types";
import catalogManifest from "@/public/catalog/v1/catalogs.json";
import { listConflicts } from "@/lib/sync/outbox";
import {
  affiliateShareUrl,
  clearAffiliateRef,
  normalizeAffiliateRef,
  openAffiliateProgram,
  readAffiliateRef,
  saveAffiliateRef,
  subscribeAffiliateRef,
} from "@/lib/affiliate";
import { cn } from "@/lib/ui";
import { useAuth } from "@clerk/clerk-react";
import {
  AlertTriangle,
  AppWindow,
  PiggyBank,
  ChevronRight,
  CircleUserRound,
  CreditCard,
  Download,
  Gift,
  LogOut,
  Plus,
  RefreshCcw,
  ScrollText,
  Settings,
  Shapes,
  Store,
  UsersRound,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";

export default function MoreScreen() {
  const settings = useSettings();
  const toast = usePos((s) => s.toast);
  const { signOut } = useAuth();
  const status = useEntitlement((s) => s.status);
  const plan = useEntitlement((s) => s.plan);
  const enterprise = planAllowsEnterprise(status, plan);
  const [templateOpen, setTemplateOpen] = useState(false);
  const [legacyDemo] = useState(() => isDemoMode());
  const [legacyExitOpen, setLegacyExitOpen] = useState(false);
  const [installing, setInstalling] = useState(false);
  const [progress, setProgress] = useState(0);
  const [selectedSubtypes, setSelectedSubtypes] = useState<RetailSubtype[]>(
    () => settings.retailSubtypes?.length
      ? settings.retailSubtypes
      : ["provision"],
  );
  const templates = catalogManifest.catalogs.filter(
    (c) => c.businessType === settings.businessType,
  );
  const activeTemplateIds =
    settings.businessType === "retail"
      ? selectedSubtypes
          .map((subtype) =>
            templates.find((c) => c.retailSubtype === subtype)?.id,
          )
          .filter((id): id is CatalogId => Boolean(id))
      : templates.map((c) => c.id as CatalogId);
  const isCustom = settings.businessType === "retail" && selectedSubtypes.length > 1;
  const [signoutOpen, setSignoutOpen] = useState(false);
  const [conflictCount, setConflictCount] = useState(0);
  const [conn, setConn] = useState<SyncConnection | null>(() => readConnection());
  const [referralOpen, setReferralOpen] = useState(false);
  const [btOpen, setBtOpen] = useState(false);
  const [businesses, setBusinesses] = useState<BusinessProfile[]>([]);
  const [addAppOpen, setAddAppOpen] = useState(false);
  const [appName, setAppName] = useState("");
  const [appType, setAppType] = useState<BusinessType>("retail");
  const [appCategory, setAppCategory] = useState<"business" | "personal">("business");
  const [appEmail, setAppEmail] = useState("");
  const [emailFor, setEmailFor] = useState<BusinessProfile | null>(null);
  const [emailDraft, setEmailDraft] = useState("");
  const [affiliateCode, setAffiliateCode] = useState("");
  const [codeDraft, setCodeDraft] = useState("");
  const [codeError, setCodeError] = useState<string | null>(null);
  const personal = settings.businessType === "personal";

  useEffect(() => {
    updateBusinessSubscription(activeId(), {
      status: status === "unknown" ? "none" : status,
      plan,
      expiresAt: null,
    });
    const timer = window.setTimeout(() => setBusinesses(listBusinesses()), 0);
    return () => window.clearTimeout(timer);
  }, [status, plan, settings.businessType]);

  useEffect(() => {
    let cancelled = false;
    void listConflicts().then((list) => {
      if (!cancelled) setConflictCount(Array.isArray(list) ? list.length : 0);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const stored = readAffiliateRef();
    if (stored) queueMicrotask(() => setAffiliateCode(stored));
    return subscribeAffiliateRef((code) => setAffiliateCode(code ?? ""));
  }, []);

  async function handleSignOut() {
    writeConnection(null);
    setConn(null);
    await signOut();
    toast("Signed out", "ok");
    window.location.reload();
  }

  function openReferral() {
    setCodeDraft(affiliateCode);
    setCodeError(null);
    setReferralOpen(true);
  }

  function saveCode() {
    const code = normalizeAffiliateRef(codeDraft);
    if (!code) {
      setCodeError("Enter a valid code like SCAL-AB12CD34.");
      return;
    }
    const saved = saveAffiliateRef(code);
    if (!saved) {
      setCodeError("Could not save this code on this device.");
      return;
    }
    setAffiliateCode(saved);
    setCodeDraft(saved);
    setCodeError(null);
    toast("Referral code saved", "ok");
  }

  function removeCode() {
    clearAffiliateRef();
    setAffiliateCode("");
    setCodeDraft("");
    setCodeError(null);
    toast("Referral code removed", "warn");
  }

  async function copyReferralLink() {
    try {
      await navigator.clipboard.writeText(affiliateShareUrl(affiliateCode));
      toast("Referral link copied", "ok");
    } catch {
      toast("Could not copy link", "warn");
    }
  }

  async function shareReferral() {
    if (!affiliateCode) {
      openReferral();
      return;
    }
    const url = affiliateShareUrl(affiliateCode);
    const text = `Run your shop with ScalFin. Use my referral code ${affiliateCode} when you subscribe.`;
    try {
      const mod = await import("@capacitor/share");
      await mod.Share.share({ title: "ScalFin", text, url });
      toast("Invite shared", "ok");
    } catch {
      try {
        await navigator.clipboard.writeText(`${text} ${url}`);
        toast("Referral link copied", "ok");
      } catch {
        toast("Sharing is not available here", "warn");
      }
    }
  }

  return (
    <div className="anim-fade px-5 pt-4">
      <div className="safe-t" />
      <header>
        <h1 className="text-[26px]/7 font-bold tracking-[-0.02em] text-ink">More</h1>
        <p className="mt-0.5 text-[15px] text-ink3">{settings.shopName}</p>
      </header>

      {/* switch business — each app has its own account, billing and data */}
      <section className="mt-6">
        <h2 className="text-[15px] font-medium text-ink2">Switch Business</h2>
        <p className="mt-1 text-[13px] text-ink3">
          Add other businesses or manage your personal finance.
        </p>
        <Card inset className="mt-2.5">
          {businesses.map((business) => {
            const active = business.id === activeId();
            const locked = business.subscription?.status === "locked";
            return (
              <div key={business.id}>
                <RowAction
                  tone={active ? "accent" : "neutral"}
                  icon={
                    business.businessType === "personal" ? (
                      <PiggyBank className="size-[18px]" />
                    ) : (
                      <Store className="size-[18px]" />
                    )
                  }
                  label={business.name}
                  sub={`${businessTypeLabel(business.businessType)} · ${business.email || "No email added"}`}
                  onClick={() => {
                    if (active) return;
                    if (locked) {
                      toast("This app's subscription has ended — renew it first", "warn");
                      return;
                    }
                    switchBusiness(business.id);
                  }}
                />
                <div className="flex items-center gap-3 px-4 pb-3 pl-[68px]">
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[11px] font-semibold",
                      active ? "bg-accentsoft text-accent" : "bg-surface2 text-ink3",
                    )}
                  >
                    {active ? "Active" : "Switch to"}
                  </span>
                  <span
                    className={cn(
                      "text-[11px] font-medium",
                      locked ? "text-danger" : "text-ink3",
                    )}
                  >
                    {locked
                      ? "Subscription ended"
                      : business.subscription?.status === "active"
                        ? `${business.subscription.plan ?? "Active"} plan`
                        : "Device trial"}
                  </span>
                  <button
                    onClick={() => {
                      setEmailFor(business);
                      setEmailDraft(business.email);
                    }}
                    className="press ml-auto text-[12px] font-semibold text-accent"
                  >
                    {business.email ? "Edit email" : "Add email"}
                  </button>
                </div>
              </div>
            );
          })}
          <RowAction
            tone="accent"
            icon={<Plus className="size-[18px]" />}
            label="Add app"
            sub="Separate data and billing for each business"
            onClick={() => {
              setAppName("");
              setAppType("retail");
              setAppCategory("business");
              setAppEmail("");
              setAddAppOpen(true);
            }}
          />
        </Card>
      </section>

      {!personal && (
        <section className="mt-6">
          <h2 className="text-[15px] font-medium text-ink2">Manage</h2>
          <Card inset className="mt-2.5">
            <RowLink
              href="/categories"
              icon={<Shapes className="size-[18px]" />}
              label="Categories"
              sub="Group products, rename and recolour"
            />
          </Card>
        </section>
      )}

      {/* business */}
      <section className="mt-6">
        <h2 className="text-[15px] font-medium text-ink2">Your setup</h2>
        <Card inset className="mt-2.5">
          <RowLink
            href="/account"
            icon={<CircleUserRound className="size-[18px]" />}
            label="My account"
            sub="Profile, avatar, role"
          />
          <RowLink
            href="/settings/shop"
            icon={personal ? <CircleUserRound className="size-[18px]" /> : <Store className="size-[18px]" />}
            label={personal ? "Personal details" : "Shop details"}
            sub={personal ? "Name, contact and address" : "Name, address, phone"}
          />
          {!personal && conflictCount > 0 && (
            <RowLink
              href="/conflicts"
              icon={<AlertTriangle className="size-[18px]" />}
              label={`Sync conflicts (${conflictCount})`}
              sub="Resolve records changed on multiple devices"
            />
          )}
          <RowLink
            href="/settings"
            icon={<Settings className="size-[18px]" />}
            label="Settings"
            sub={personal ? "Theme, PIN and app preferences" : "Theme, receipts, MoMo"}
          />
          <RowLink
            href="/billing"
            icon={<CreditCard className="size-[18px]" />}
            label="Plans &amp; billing"
            sub="Choose and manage your plan"
          />
          <RowAction
            icon={<ScrollText className="size-[18px]" />}
            label="Legal"
            sub="Terms, privacy &amp; refund policy"
            onClick={() => {
              void import("@/lib/legal-open").then(async ({ openLegal }) => {
                const internal = await openLegal();
                if (internal) window.location.assign("/legal");
              });
            }}
          />
        </Card>
      </section>

      {enterprise && !personal && (
        <section className="mt-6">
          <h2 className="text-[15px] font-medium text-ink2">Team</h2>
          <Card inset className="mt-2.5">
            <RowLink
              href="/staff"
              icon={<UsersRound className="size-[18px]" />}
              label="Staff &amp; roles"
              sub="Members and permissions"
            />
          </Card>
        </section>
      )}

      {/* data */}
      <section className="mt-6">
        <h2 className="text-[15px] font-medium text-ink2">Data</h2>
        <Card inset className="mt-2.5">
          <RowLink
            icon={<Download className="size-[18px]" />}
            label="Backup &amp; recovery"
            sub="Full backup, restore and export"
            href="/backup"
          />
          {legacyDemo && (
            <RowAction
              icon={<AlertTriangle className="size-[18px]" />}
              tone="accent"
              label="Exit old demo mode"
              sub="One-time cleanup — restore your saved shop data"
              onClick={() => setLegacyExitOpen(true)}
            />
          )}
          <RowAction
            icon={<RefreshCcw className="size-[18px]" />}
            tone="neutral"
            label="Load starter template"
            sub="Real Ghanaian products, prices and photos — yours to edit"
            onClick={() => setTemplateOpen(true)}
          />
        </Card>
      </section>

      {conn && (
        <section className="mt-6">
          <Card inset>
            <button
              data-testid="more-signout"
              onClick={() => setSignoutOpen(true)}
              className="press flex w-full items-center gap-3 px-4 py-3.5 text-left hover:bg-surface2/50"
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-danger/10 text-danger">
                <LogOut className="size-[18px]" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[17px] font-semibold text-ink">
                  Sign out
                </span>
                {conn.email && (
                  <span className="block truncate text-[14px] text-ink3">{conn.email}</span>
                )}
              </span>
            </button>
          </Card>
        </section>
      )}

      {/* grow */}
      <section className="mt-6">
        <Card inset>
          <RowAction
            tone="accent"
            icon={<Gift className="size-[18px]" />}
            label="Refer and earn"
            sub={affiliateCode ? `Your code: ${affiliateCode}` : "20% one-time per ScalFin subscription"}
            onClick={openReferral}
          />
          <a
            href="https://github.com/MwiniSaviour"
            target="_blank"
            rel="noopener noreferrer"
            className="press flex items-center gap-3 px-4 py-3.5 hover:bg-surface2/50"
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-surface2 text-ink2">
              <AppWindow className="size-[18px]" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[17px] font-semibold text-ink">
                More apps
              </span>
              <span className="block truncate text-[14px] text-ink3">
                Tools from the ScalFin team
              </span>
            </span>
          </a>
        </Card>
        <p className="mt-3 pb-6 text-center text-[12px] text-ink3">Version 1.1.0</p>
      </section>

      <BluetoothScannerSheet open={btOpen} onClose={() => setBtOpen(false)} />

      <Sheet
        open={addAppOpen}
        onClose={() => setAddAppOpen(false)}
        title="Add app"
        height="tall"
        footer={
          <Button
            block
            onClick={() => {
              if (!appName.trim()) {
                toast("Give this business a name", "warn");
                return;
              }
              createBusiness({
                name: appName,
                businessType: appCategory === "personal" ? "personal" : appType,
                email: appEmail,
              });
            }}
          >
            Create app
          </Button>
        }
      >
        <div className="space-y-4 pt-1">
          <div>
            <p className="mb-1.5 text-[13px] font-medium text-ink2">What are you adding?</p>
            <Segmented
              value={appCategory}
              onChange={setAppCategory}
              options={[
                { value: "business", label: "Business app" },
                { value: "personal", label: "Personal finance manager" },
              ]}
            />
          </div>
          <Input
            label={appCategory === "personal" ? "Finance name" : "Business name"}
            value={appName}
            onChange={(event) => setAppName(event.target.value)}
            placeholder="e.g. My Retail Shop"
          />
          {appCategory === "business" ? (
            <div>
              <p className="mb-1.5 text-[13px] font-medium text-ink2">Business type</p>
              <BusinessTypePicker value={appType} onChange={setAppType} showHeading={false} />
            </div>
          ) : (
            <p className="rounded-xl bg-surface2 px-3.5 py-3 text-[13px] text-ink3">
              Tracks funds, expenses, budgets and savings goals — separate from your business apps.
            </p>
          )}
          <Input
            label="Email for this app"
            value={appEmail}
            onChange={(event) => setAppEmail(event.target.value)}
            placeholder="you@example.com"
            hint="Optional — you can add it later to unlock cloud sync."
          />
          {businesses.some((business) => business.email) && (
            <div>
              <p className="mb-1.5 text-[13px] font-medium text-ink2">Reuse a saved email</p>
              <div className="flex flex-wrap gap-2">
                {[...new Set(businesses.map((business) => business.email).filter(Boolean))].map(
                  (email) => (
                    <button
                      key={email}
                      onClick={() => setAppEmail(email)}
                      className="press rounded-full border border-line2 bg-surface2 px-3 py-1.5 text-[13px] text-ink2"
                    >
                      {email}
                    </button>
                  ),
                )}
              </div>
            </div>
          )}
          <p className="text-[12px] text-ink3">
            Each app has its own email, subscription and data — nothing is shared when you
            switch between them.
          </p>
        </div>
      </Sheet>

      <Sheet
        open={emailFor !== null}
        onClose={() => setEmailFor(null)}
        title={`Email for ${emailFor?.name ?? "app"}`}
        height="auto"
        footer={
          <Button
            block
            onClick={() => {
              if (emailFor) {
                updateBusinessEmail(emailFor.id, emailDraft);
                setBusinesses(listBusinesses());
                toast("Email saved for this app", "ok");
              }
              setEmailFor(null);
            }}
          >
            Save email
          </Button>
        }
      >
        <div className="space-y-4 pt-1">
          <Input
            label="Email"
            value={emailDraft}
            onChange={(event) => setEmailDraft(event.target.value)}
            placeholder="you@example.com"
          />
          {businesses.some((business) => business.email && business.id !== emailFor?.id) && (
            <div>
              <p className="mb-1.5 text-[13px] font-medium text-ink2">Reuse a saved email</p>
              <div className="flex flex-wrap gap-2">
                {[
                  ...new Set(
                    businesses
                      .filter((business) => business.id !== emailFor?.id)
                      .map((business) => business.email)
                      .filter(Boolean),
                  ),
                ].map((email) => (
                  <button
                    key={email}
                    onClick={() => setEmailDraft(email)}
                    className="press rounded-full border border-line2 bg-surface2 px-3 py-1.5 text-[13px] text-ink2"
                  >
                    {email}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </Sheet>

      <Sheet
        open={referralOpen}
        onClose={() => setReferralOpen(false)}
        title="Refer and earn"
        footer={
          affiliateCode ? (
            <Button
              block
              icon={<Gift className="size-[18px]" />}
              onClick={() => void shareReferral()}
            >
              Share referral link
            </Button>
          ) : (
            <Button block variant="secondary" onClick={() => void openAffiliateProgram()}>
              Apply as an affiliate
            </Button>
          )
        }
      >
        <div className="space-y-4 pb-2">
          <p className="text-[14px] leading-5 text-ink2">
            Earn <span className="font-semibold text-ink">20% one-time</span> when a shop
            you refer subscribes to ScalFin.
          </p>
          <Input
            label="Your affiliate code"
            value={codeDraft}
            onChange={(e) => {
              setCodeDraft(e.target.value.toUpperCase());
              setCodeError(null);
            }}
            placeholder="SCAL-XXXXXXXX"
            hint={codeError ? undefined : "Paste the code from your ScalMint affiliate dashboard."}
            error={codeError ?? undefined}
            autoCapitalize="characters"
            autoCorrect="off"
            spellCheck={false}
          />
          <div className="flex gap-2">
            <Button size="sm" onClick={saveCode} disabled={!codeDraft.trim()}>
              Save code
            </Button>
            {affiliateCode && (
              <Button size="sm" variant="ghost" onClick={removeCode}>
                Remove
              </Button>
            )}
          </div>
          {affiliateCode && (
            <div className="rounded-xl border border-line2 bg-surface2 p-3">
              <p className="text-[12px] font-medium text-ink3">Your referral link</p>
              <p className="mt-1 break-all text-[13px] leading-5 text-ink2">
                {affiliateShareUrl(affiliateCode)}
              </p>
              <Button
                className="mt-2"
                size="sm"
                variant="secondary"
                onClick={() => void copyReferralLink()}
              >
                Copy link
              </Button>
            </div>
          )}
          {!affiliateCode && (
            <button
              type="button"
              onClick={() => void openAffiliateProgram()}
              className="press text-left text-[13px] font-medium text-accent underline underline-offset-2"
            >
              Don&apos;t have a code? Apply at affiliate.scalmint.com
            </button>
          )}
        </div>
      </Sheet>

      <Confirm
        open={signoutOpen}
        onClose={() => setSignoutOpen(false)}
        onConfirm={handleSignOut}
        tone="danger"
        title="Sign out?"
        body="This signs you out and disconnects cloud sync. All of your data stays saved on this device."
        confirmLabel="Sign out"
      />

      <Confirm
        open={legacyExitOpen}
        onClose={() => setLegacyExitOpen(false)}
        onConfirm={() => exitDemo()}
        tone="danger"
        title="Exit old demo mode?"
        body="This restores the shop data you saved before the old demo was loaded. Starter templates no longer replace your data."
        confirmLabel="Restore my data"
      />

      <Sheet
        open={templateOpen}
        onClose={() => setTemplateOpen(false)}
        title="Load starter template"
        footer={
          <>
            {installing && (
              <div className="mb-2 h-1.5 w-full overflow-hidden rounded-full bg-surface2">
                <div
                  className="h-full rounded-full bg-primary transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
            )}
            <Button
              block
              loading={installing}
              disabled={activeTemplateIds.length === 0}
              onClick={() => {
                setInstalling(true);
                setProgress(0);
                void installCatalogs(activeTemplateIds, {
                  onProgress: (p) => setProgress(p.percent),
                })
                  .then((result) => {
                    if (result.failed.length) {
                      toast(
                        `Installed ${result.created} products, ${result.failed.length} failed`,
                        "warn",
                      );
                    } else {
                      toast(`Installed ${result.created} products`, "ok");
                    }
                    setTemplateOpen(false);
                  })
                  .catch((error: unknown) => {
                    toast(
                      error instanceof Error
                        ? error.message
                        : "Could not load template",
                      "error",
                    );
                  })
                  .finally(() => setInstalling(false));
              }}
            >
              {installing
                ? `Loading… ${progress}%`
                : `Load ${
                    isCustom
                      ? "custom template"
                      : (templates.find((t) => t.id === activeTemplateIds[0])?.label ??
                        "template")
                  }`}
            </Button>
          </>
        }
      >
        {settings.businessType === "retail" && (
          <>
            <p className="mb-2 text-[13px] font-medium text-ink2">
              Shop types — select one or more
            </p>
            <div className="flex flex-wrap gap-2">
              {RETAIL_SUBTYPES.map((subtype) => {
                const label =
                  templates.find((c) => c.retailSubtype === subtype)?.label ??
                  subtype;
                const active = selectedSubtypes.includes(subtype);
                return (
                  <button
                    key={subtype}
                    onClick={() => {
                      const next = active
                        ? selectedSubtypes.filter((s) => s !== subtype)
                        : [...selectedSubtypes, subtype];
                      const chosen: RetailSubtype[] = next.length
                        ? next
                        : ["provision"];
                      setSelectedSubtypes(chosen);
                      usePos
                        .getState()
                        .updateSettings({ retailSubtypes: chosen });
                    }}
                    className={cn(
                      "rounded-full border px-3 py-1.5 text-[13px] font-medium",
                      active
                        ? "border-primary bg-accentsoft text-accent"
                        : "border-line2 text-ink3",
                    )}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
            <p className="mt-2 text-[12px] leading-5 text-ink3">
              {isCustom
                ? "Custom mix — the selected shop types will be combined."
                : "Select multiple types to build a custom mix."}
            </p>
          </>
        )}
        <p className="mt-3 text-[13px] leading-5 text-ink3">
          Only products and categories are added — with real Ghanaian prices,
          barcodes where known and matching photos. Everything is yours to edit,
          delete and keep. No sales, customers or money figures are created.
        </p>
        {templates.length === 0 && (
          <p className="mt-3 text-[13px] leading-5 text-ink3">
            No starter template is available for this business type.
          </p>
        )}
      </Sheet>
    </div>
  );
}

function RowLink({
  href,
  icon,
  label,
  sub,
  tone = "neutral",
}: {
  href: string;
  icon: ReactNode;
  label: string;
  sub?: string;
  tone?: "neutral" | "accent";
}) {
  return (
    <Link href={href} className="press flex items-center gap-3 px-4 py-3.5 hover:bg-surface2/50">
      <span
        className={cn(
          "flex size-9 shrink-0 items-center justify-center rounded-full",
          tone === "accent" ? "bg-accentsoft text-accent" : "bg-surface2 text-ink2",
        )}
      >
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[17px] font-semibold text-ink">{label}</span>
        {sub && <span className="block truncate text-[14px] text-ink3">{sub}</span>}
      </span>
      <ChevronRight className="size-4 shrink-0 text-ink3" />
    </Link>
  );
}

function RowAction({
  icon,
  label,
  sub,
  onClick,
  tone = "neutral",
}: {
  icon: ReactNode;
  label: string;
  sub?: string;
  onClick: () => void;
  tone?: "neutral" | "accent";
}) {
  return (
    <button
      onClick={onClick}
      className="press flex w-full items-center gap-3 px-4 py-3.5 text-left hover:bg-surface2/50"
    >
      <span
        className={cn(
          "flex size-9 shrink-0 items-center justify-center rounded-full",
          tone === "accent" ? "bg-accentsoft text-accent" : "bg-surface2 text-ink2",
        )}
      >
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[17px] font-semibold text-ink">{label}</span>
        {sub && <span className="block truncate text-[14px] text-ink3">{sub}</span>}
      </span>
    </button>
  );
}
