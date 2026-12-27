import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { verifyClerkToken } from "./clerk.ts";
import { preflight, json } from "./cors.ts";

const DEMO_PREFIX = "Demo — ";

Deno.serve(async (req: Request) => {
  const pre = preflight(req);
  if (pre) return pre;
  if (req.method !== "POST") {
    return new Response("method not allowed", { status: 405 });
  }
  const user = await verifyClerkToken(req);
  if (!user) {
    return json({ error: "invalid session" }, 401);
  }
  const body = await req.json().catch(() => ({}));
  const action = body?.action === "create" ? "create" : "connect";

  const admin = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );

  // Idempotent: split the user's existing memberships into real and demo orgs
  // so a demo membership never satisfies a connect/create request.
  const { data: memRows } = await admin
    .from("memberships")
    .select("org_id")
    .eq("user_id", user.id)
    .is("deleted_at", null);
  const orgIds = (memRows ?? []).map((r) => r.org_id);
  let realOrgId: string | null = null;
  if (orgIds.length > 0) {
    const { data: orgRows } = await admin
      .from("orgs")
      .select("id, name")
      .in("id", orgIds);
    for (const o of orgRows ?? []) {
      if (o.name && o.name.startsWith(DEMO_PREFIX)) continue;
      if (!realOrgId) realOrgId = o.id;
    }
  }
  if (realOrgId) {
    return json({ org_id: realOrgId, created: false });
  }

  // Production migration: adopt an owner membership that was created under a
  // different Clerk instance for the same verified email.
  if (user.email) {
    const { data: emailRows } = await admin
      .from("memberships")
      .select("org_id")
      .ilike("email", user.email)
      .eq("role", "owner")
      .is("deleted_at", null)
      .limit(10);
    const candidateIds = (emailRows ?? []).map((r) => r.org_id);
    if (candidateIds.length > 0) {
      const { data: orgRows } = await admin
        .from("orgs")
        .select("id, name")
        .in("id", candidateIds);
      const adopt = (orgRows ?? []).find(
        (o) => !(o.name && o.name.startsWith(DEMO_PREFIX)),
      );
      if (adopt) {
        await admin
          .from("memberships")
          .update({ user_id: user.id, email: user.email })
          .eq("org_id", adopt.id)
          .eq("role", "owner")
          .is("deleted_at", null)
          .ilike("email", user.email);
        return json({ org_id: adopt.id, created: false, relinked: true });
      }
    }
  }

  // Role-based: only an explicit owner action creates a new shop. Everyone
  // else must be invited — never auto-create a personal org here.
  if (action !== "create") {
    return json(
      {
        error: "no_shop",
        detail: "This account doesn't belong to a shop yet. Ask your owner for an invite link, or create a shop if you're the owner.",
      },
      403,
    );
  }

  const localPart = user.email ? user.email.split("@")[0] : "me";
  const shopName = user.email ? `${localPart}'s shop` : "My shop";

  // The trial anchor is server-now (orgs.created_at); never trust a device
  // clock or a trial anchor carried over from a previous account.
  const insertRow: Record<string, unknown> = { name: shopName };
  // Owner's shop type chosen at signup (0012) tailors the app: receipts,
  // terms, and the defaults each screen starts from. Lives on the settings
  // row, not the org row.
  const businessType = body?.business_type;
  const chosenType =
    typeof businessType === "string" &&
    ["retail", "personal", "pharmacy", "restaurant", "salon"].includes(businessType)
      ? businessType
      : "retail";
  const { data: org, error: orgErr } = await admin
    .from("orgs")
    .insert(insertRow)
    .select("id")
    .single();
  if (orgErr || !org) {
    return json({ error: orgErr?.message ?? "org create failed" }, 500);
  }

  const { error: memErr } = await admin.from("memberships").insert({
    org_id: org.id,
    user_id: user.id,
    role: "owner",
    ...(user.email ? { email: user.email } : {}),
  });
  if (memErr) {
    return json({ error: memErr.message }, 500);
  }

  // seed a default settings row
  await admin.from("settings").insert({
    org_id: org.id,
    shop_name: shopName,
    business_type: chosenType,
  });

  return json({ org_id: org.id, created: true });
});
