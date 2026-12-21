import Link from "next/link"
import { Mail, Trash2 } from "lucide-react"

export const metadata = {
  title: "Delete your data — ScalFin",
}

export default function DataDeletionPage() {
  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-3xl px-6 py-10">
        <div className="flex items-center justify-between gap-3">
          <Link href="/" className="text-lg font-bold text-foreground">
            ScalFin
          </Link>
          <Link href="/" className="text-sm font-medium text-muted hover:text-foreground">
            Back to site
          </Link>
        </div>

        <h1 className="mt-8 text-3xl font-bold tracking-tight text-foreground">
          Delete your ScalFin data
        </h1>
        <p className="mt-3 text-sm leading-6 text-text-secondary">
          ScalFin holds data for business apps and multi-business accounts under one account.
          Personal finance is available on mobile only. Each app has its own isolated data and
          subscription. You can delete a single app in the mobile app, delete the whole account, or
          ask us to do it for you. Deleting one business does not delete the others. The fastest
          route is <strong className="font-semibold text-foreground">More → My account → Danger
          zone → Delete account</strong>. If you cannot open the app, email us and we will handle
          the request within 30 days.
        </p>

        <section className="mt-8 rounded-xl border border-border bg-card p-5">
          <div className="flex items-start gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-danger-bg text-danger">
              <Trash2 className="size-[18px]" />
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="text-base font-semibold text-foreground">
                If you can&rsquo;t open the app
              </h2>
              <ol className="mt-2 list-decimal space-y-1.5 pl-4 text-sm leading-6 text-text-secondary">
                <li>Email us from the address linked to your ScalFin account.</li>
                <li>Use the subject line &ldquo;Data deletion request&rdquo;.</li>
                <li>Tell us the business or app name, and whether you want one app or the whole account deleted.</li>
              </ol>
              <a
                href="mailto:scalfin-support@scalmint.com?subject=Data%20deletion%20request"
                className="btn-primary mt-4"
              >
                <Mail className="size-[17px]" />
                Email scalfin-support@scalmint.com
              </a>
            </div>
          </div>
        </section>

        <section className="mt-6 rounded-xl border border-border bg-card p-5">
          <h2 className="text-base font-semibold text-foreground">What gets deleted</h2>
          <ul className="mt-2 list-disc space-y-1.5 pl-4 text-sm leading-6 text-text-secondary">
            <li>Your account email, app names, app types and team invitations.</li>
            <li>Business records synced to our cloud: products, categories, prices, stock, orders, payments, customers, suppliers and staff records.</li>
            <li>Personal finance records synced to our cloud from the mobile app: funds, expenses, budgets, activities, savings goals, notes and dates.</li>
            <li>Uploaded product photos that are stored with the selected app.</li>
          </ul>
          <p className="mt-3 text-sm leading-6 text-text-secondary">
            Data that has never left a device — including offline mobile data and local desktop
            data — must be removed through the app, by uninstalling it, or by clearing the
            application storage on that device. Deleting one business or app does not erase data
            held under another business or app.
          </p>
        </section>

        <section className="mt-6 rounded-xl border border-border bg-card p-5">
          <h2 className="text-base font-semibold text-foreground">Backups you created</h2>
          <p className="mt-2 text-sm leading-6 text-text-secondary">
            Backup files you exported, including any copy saved to your own Google Drive, remain
            under your control. We cannot delete files stored in your personal Drive. Delete those
            files yourself if they are no longer needed.
          </p>
        </section>

        <section className="mt-6 rounded-xl border border-border bg-card p-5">
          <h2 className="text-base font-semibold text-foreground">Records we may keep</h2>
          <p className="mt-2 text-sm leading-6 text-text-secondary">
            We may keep the minimum billing records the law requires, in anonymised form where
            possible, and records needed to resolve disputes. Everything else is removed from our
            cloud within 30 days. Where a legal hold applies, deletion is deferred until the hold
            is lifted.
          </p>
        </section>

        <p className="mt-8 text-sm leading-6 text-text-secondary">
          Questions about privacy? Read our{" "}
          <Link href="/legal?doc=privacy" className="font-medium text-primary">
            Privacy Policy
          </Link>{" "}
          or{" "}
          <Link href="/legal?doc=terms" className="font-medium text-primary">
            Terms of Service
          </Link>
          .
        </p>
      </div>
    </main>
  )
}
