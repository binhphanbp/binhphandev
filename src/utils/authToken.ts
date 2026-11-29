import crypto from "node:crypto";

const TOKEN_CONTEXT = "binhphandev-route-auth-v1";

export function deriveAuthToken(secret: string): string {
  return crypto.createHmac("sha256", secret).update(TOKEN_CONTEXT).digest("hex");
}

export function timingSafeEqualString(a: string, b: string): boolean {
  const hashA = crypto.createHash("sha256").update(a).digest();
  const hashB = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}
