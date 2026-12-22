import { createRemoteJWKSet, jwtVerify, type JWTPayload } from "https://esm.sh/jose@6.0.10";

export type ClerkEnvironment = "production" | "test";

type IssuerEntry = {
  issuer: string;
  environment: ClerkEnvironment;
};

function splitIssuers(raw: string | undefined): string[] {
  return (raw ?? "")
    .split(",")
    .map((value) => value.trim().replace(/\/+$/, ""))
    .filter(Boolean);
}

function issuerEntries(): IssuerEntry[] {
  const entries: IssuerEntry[] = [];
  const seen = new Set<string>();
  const add = (raw: string | undefined, environment: ClerkEnvironment) => {
    for (const issuer of splitIssuers(raw)) {
      if (seen.has(issuer)) continue;
      seen.add(issuer);
      entries.push({ issuer, environment });
    }
  };
  add(Deno.env.get("CLERK_ISSUER_URL"), "production");
  add(Deno.env.get("CLERK_TEST_ISSUER_URL"), "test");
  return entries;
}

const JWKSETS = issuerEntries().map((entry) => ({
  ...entry,
  jwks: createRemoteJWKSet(new URL(`${entry.issuer}/.well-known/jwks.json`)),
}));

function envValue(names: readonly string[]): string {
  for (const name of names) {
    const value = Deno.env.get(name)?.trim();
    if (value) return value;
  }
  return "";
}

export function clerkSecretKey(environment: ClerkEnvironment): string {
  return environment === "test"
    ? envValue(["CLERK_TEST_SECRET_KEYS", "CLERK_TEST_SECRET_KEY"])
    : envValue(["CLERK_SECRET_KEYS", "CLERK_SECRET_KEY"]);
}

const EMAIL_CACHE_TTL_MS = 60_000;
const EMAIL_CACHE = new Map<string, { email: string | null; expiresAt: number }>();

async function clerkPrimaryEmail(
  userId: string,
  environment: ClerkEnvironment,
): Promise<string | null> {
  const cacheKey = `${environment}:${userId}`;
  const cached = EMAIL_CACHE.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) return cached.email;

  const secret = clerkSecretKey(environment);
  if (!secret) return null;

  try {
    const res = await fetch(`https://api.clerk.com/v1/users/${encodeURIComponent(userId)}`, {
      headers: { Authorization: `Bearer ${secret}` },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return null;
    const user = (await res.json()) as {
      primary_email_address_id?: string | null;
      email_addresses?: Array<{
        id?: string;
        email_address?: string;
        verification?: { status?: string };
      }>;
    };
    const addresses = Array.isArray(user.email_addresses) ? user.email_addresses : [];
    const primary = addresses.find((a) => a.id === user.primary_email_address_id) ?? addresses[0];
    const raw = typeof primary?.email_address === "string" ? primary.email_address.trim().toLowerCase() : "";
    const email = raw && primary?.verification?.status === "verified" ? raw : null;
    EMAIL_CACHE.set(cacheKey, { email, expiresAt: Date.now() + EMAIL_CACHE_TTL_MS });
    return email;
  } catch {
    return null;
  }
}

export type ClerkUser = {
  id: string;
  email: string | null;
  claims: JWTPayload;
  environment: ClerkEnvironment;
};

export async function verifyClerkToken(req: Request): Promise<ClerkUser | null> {
  const authHeader = req.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) return null;
  const token = authHeader.slice(7).trim();
  if (!token) return null;
  for (const { issuer, environment, jwks } of JWKSETS) {
    try {
      const { payload } = await jwtVerify(token, jwks, {
        issuer,
        clockTolerance: 10,
      });
      if (payload.role !== "authenticated") return null;
      if (typeof payload.sub !== "string" || !payload.sub) return null;
      const claimEmail =
        typeof payload.email === "string" && payload.email.trim()
          ? payload.email.trim().toLowerCase()
          : null;
      const email = claimEmail ?? (await clerkPrimaryEmail(payload.sub, environment));
      return {
        id: payload.sub,
        email,
        claims: payload,
        environment,
      };
    } catch {
      // try the next configured issuer
    }
  }
  return null;
}
