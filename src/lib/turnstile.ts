import { LeadInputError } from "./website-form-input";

const TEST_SECRETS = new Set([
  "1x0000000000000000000000000000000AA",
  "2x0000000000000000000000000000000AA",
  "3x0000000000000000000000000000000AA",
]);

export async function verifyWebsiteChallenge(form: { formType: string; turnstileToken?: string }) {
  if (!["general_inquiry", "book_tour"].includes(form.formType) || process.env.TURNSTILE_ENABLED !== "true") return false;

  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
  const hostnames = (process.env.TURNSTILE_ALLOWED_HOSTNAMES ?? "metroparchialeah.com,www.metroparchialeah.com")
    .split(",").map(host => host.trim().toLowerCase()).filter(Boolean);
  const testSecret = secret ? TEST_SECRETS.has(secret) : false;
  if (!secret || !hostnames.length || (testSecret && (process.env.NODE_ENV === "production" || process.env.VERCEL_ENV === "production"))) {
    throw new LeadInputError("Verification is temporarily unavailable. Please try again shortly.", 503);
  }
  if (!form.turnstileToken || form.turnstileToken.length > 2048) {
    throw new LeadInputError("Please complete the security verification.", 403);
  }

  let result;
  try {
    const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ secret, response: form.turnstileToken }),
      signal: AbortSignal.timeout(5_000),
      cache: "no-store",
    });
    if (!response.ok) throw new Error("Verification service failed");
    result = await response.json();
    if (typeof result?.success !== "boolean") throw new Error("Invalid verification response");
  } catch {
    throw new LeadInputError("Verification is temporarily unavailable. Please try again shortly.", 503);
  }

  // Official test secrets return example.com and omit action. Production keys
  // must match this site's hostnames and the submitting form's action.
  const metadataMatches = testSecret
    ? result.hostname === "example.com"
    : hostnames.includes(result.hostname) && result.action === form.formType;
  if (!result.success || !metadataMatches) {
    throw new LeadInputError("Verification expired or could not be completed. Please try again.", 403);
  }
  return true;
}
