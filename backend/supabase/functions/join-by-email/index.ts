import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { verifyClerkToken } from "./clerk.ts";
import { preflight, json } from "./cors.ts";

Deno.serve(async (req: Request) => {
  const pre = preflight(req);
  if (pre) return pre;
  if (req.method !== "POST") return new Response("method not allowed", { status: 405 });

  const user = await verifyClerkToken(req);
  if (!user) return json({ error: "Sign in first" }, 401);

  const body = await req.json().catch(() => ({}));
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!email) return json({ error: "Enter your work email" }, 400);
  if (user.email && user.email.toLowerCase() !== email) {
    return json({ error: "Use the email you signed in with" }, 403);
  }

  const admin = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );

  const { data: rows } = await admin
    .from("memberships")
    .select("org_id, role")
    .eq("email", email)
    .is("deleted_at", null)
    .order("created_at", { ascending: false });

  const member = rows?.[0];
  if (!member) {
    return json({ error: "No business found for this email. Ask your owner to add you." }, 404);
  }

  const { data: org } = await admin
    .from("orgs")
    .select("name")
    .eq("id", member.org_id)
    .maybeSingle();

  return json({
    org_id: member.org_id,
    role: member.role,
    org_name: (org as { name?: string } | null)?.name ?? "Your business",
  });
});
