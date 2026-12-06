import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { deriveAuthToken, timingSafeEqualString } from "../authToken.ts";
import { formatDate } from "../formatDate.ts";
import { assertSafeExternalUrl } from "../urlSafety.ts";

describe("authToken helpers", () => {
  it("derives deterministic HMAC tokens per secret", () => {
    const t1 = deriveAuthToken("super-secret-1");
    const t2 = deriveAuthToken("super-secret-1");
    const t3 = deriveAuthToken("super-secret-2");

    assert.equal(t1, t2);
    assert.notEqual(t1, t3);
    assert.equal(t1.length, 64);
  });

  it("compares strings safely regardless of length", () => {
    assert.equal(timingSafeEqualString("abc123", "abc123"), true);
    assert.equal(timingSafeEqualString("abc123", "abc124"), false);
    assert.equal(timingSafeEqualString("short", "much-longer-string"), false);
  });
});

describe("assertSafeExternalUrl SSRF guards", () => {
  const blockedUrls = [
    "not-a-url",
    "http://example.com/image.png",
    "file:///etc/passwd",
    "https://localhost/secret",
    "https://127.0.0.1/admin",
    "https://169.254.169.254/latest/meta-data/",
    "https://10.0.0.1/internal",
    "https://172.16.5.1/internal",
    "https://192.168.1.1/router",
    "https://[::1]/loopback",
    "https://metadata.google.internal/computeMetadata/v1/",
    "https://service.local/api",
    "https://user:pass@example.com/img.png",
    "https://example.com:8443/img.png",
  ];

  for (const target of blockedUrls) {
    it(`rejects unsafe URL: ${target}`, async () => {
      await assert.rejects(() => assertSafeExternalUrl(target));
    });
  }
});

describe("formatDate", () => {
  it("formats YYYY-MM-DD dates consistently without mutating input", () => {
    assert.equal(formatDate("2026-05-25", false), "May 25, 2026");
  });

  it("supports ISO timestamps and relative suffixes", () => {
    const output = formatDate("2025-06-25T10:30:00", true);
    assert.match(output, /^June 25, 2025 \(.+\)$/);
  });
});
