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
      return {
        id: payload.sub,
        email: typeof payload.email === "string" ? payload.email : null,
        claims: payload,
        environment,
      };
    } catch {
      // try the next configured issuer
    }
  }
  return null;
}
