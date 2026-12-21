import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const functions = [
  "accept-invite",
  "bootstrap-org",
  "check-subscription",
  "invite-member",
  "paystack-webhook",
  "provision-user",
  "subscribe-init",
];
const clerkVerifiers = [
  "_shared",
  "accept-invite",
  "bootstrap-org",
  "check-subscription",
  "invite-member",
  "subscribe-init",
];

test("edge Clerk verification trusts only issuers from the environment", () => {
  for (const dir of clerkVerifiers) {
    const path = join(root, "backend", "supabase", "functions", dir, "clerk.ts");
    const source = readFileSync(path, "utf8");
    assert.doesNotMatch(source, /clerk\.accounts\.dev/, `${dir}/clerk.ts hardcodes a dev issuer`);
    assert.match(
      source,
      /Deno\.env\.get\("CLERK_ISSUER_URL"\)/,
      `${dir}/clerk.ts must read CLERK_ISSUER_URL`,
    );
    assert.match(
      source,
      /Deno\.env\.get\("CLERK_TEST_ISSUER_URL"\)/,
      `${dir}/clerk.ts must read CLERK_TEST_ISSUER_URL`,
    );
    assert.match(
      source,
      /CLERK_TEST_SECRET_KEYS/,
      `${dir}/clerk.ts must resolve the test Clerk secret key name`,
    );
    assert.match(
      source,
      /CLERK_SECRET_KEYS/,
      `${dir}/clerk.ts must resolve the production Clerk secret key name`,
    );
    assert.match(
      source,
      /api\.clerk\.com\/v1\/users\//,
      `${dir}/clerk.ts must resolve a missing email claim through the Clerk Backend API`,
    );
  }
});

test("environment-labelled Clerk and Paystack secrets are wired without app_config", () => {
  const read = (...parts: string[]) => readFileSync(join(root, ...parts), "utf8");

  const invite = read("backend", "supabase", "functions", "invite-member", "index.ts");
  assert.doesNotMatch(invite, /app_config|clerk_secret_key/);
  assert.match(invite, /clerkSecretKey\(user\.environment\)/);

  const provision = read("backend", "supabase", "functions", "provision-user", "index.ts");
  assert.doesNotMatch(provision, /app_config|clerk_secret_key/);
  assert.match(provision, /CLERK_TEST_SECRET_KEYS/);
  assert.match(provision, /CLERK_SECRET_KEYS/);
  assert.match(provision, /body\?\.environment === "test"/);

  const provisionClient = read("lib", "api", "provision.ts");
  assert.match(provisionClient, /NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY/);
  assert.match(provisionClient, /startsWith\("pk_test_"\)/);
  assert.match(provisionClient, /environment: clerkEnvironment/);

  for (const fn of ["subscribe-init", "check-subscription"]) {
    const source = read("backend", "supabase", "functions", fn, "index.ts");
    assert.match(source, /PAYSTACK_TEST_SECRET_KEYS/, `${fn} must read test Paystack keys`);
    assert.match(source, /"PAYSTACK_SECRET_KEYS"/, `${fn} must read production Paystack keys`);
    assert.match(source, /user\.environment === "test"/, `${fn} must select by Clerk issuer`);
    assert.doesNotMatch(source, /\.ne\(/, `${fn} must use PostgREST .neq(), not .ne()`);
  }

  const webhook = read("backend", "supabase", "functions", "paystack-webhook", "index.ts");
  for (const name of [
    "PAYSTACK_SECRET_KEYS",
    "PAYSTACK_SECRET_KEY",
    "PAYSTACK_TEST_SECRET_KEYS",
    "PAYSTACK_TEST_SECRET_KEY",
  ]) {
    assert.match(webhook, new RegExp(`"${name}"`), `paystack-webhook must verify ${name}`);
  }
  assert.doesNotMatch(webhook, /\.ne\(/, "PostgREST uses .neq(), not .ne()");
});

test("every edge function is configured to bypass Supabase JWT gateway verification", () => {
  const toml = readFileSync(join(root, "backend", "supabase", "config.toml"), "utf8");
  for (const name of functions) {
    const block = toml.match(new RegExp(`\\[functions\\.${name}\\]\\s*\\n([\\s\\S]*?)(?=\\n\\[|$)`));
    assert.ok(block, `missing [functions.${name}] in backend/supabase/config.toml`);
    assert.match(
      block[1],
      /^\s*verify_jwt\s*=\s*false\s*$/m,
      `[functions.${name}] must set verify_jwt = false`,
    );
  }
});

function clientSourceFiles(dir: string): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (["node_modules", ".next", "out"].includes(entry.name)) continue;
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...clientSourceFiles(path));
    } else if (/\.(ts|tsx)$/.test(entry.name) && !/\.test\./.test(entry.name)) {
      files.push(path);
    }
  }
  return files;
}

test("client Supabase auth uses native Clerk session tokens, not JWT templates", () => {
  const deprecatedTemplate = /getToken\(\s*\{[^)]*\btemplate\s*:\s*["']supabase["']/;
  for (const dir of ["app", "components", "apps/desktop/src"]) {
    for (const path of clientSourceFiles(join(root, dir))) {
      const source = readFileSync(path, "utf8");
      assert.doesNotMatch(
        source,
        deprecatedTemplate,
        `${path} still requests the deprecated Clerk Supabase JWT template`,
      );
    }
  }
});
