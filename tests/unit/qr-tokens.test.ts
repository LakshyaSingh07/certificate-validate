import { describe, expect, it } from "vitest";
import { generateQrToken, hashQrToken, verifyQrToken } from "@/lib/qr/tokens";

describe("QR tokens", () => {
  it("uses high-entropy URL-safe tokens and one-way hashes", () => { const token = generateQrToken(); const hash = hashQrToken(token); expect(token).toMatch(/^[A-Za-z0-9_-]{43}$/); expect(hash).toMatch(/^[a-f0-9]{64}$/); expect(hash).not.toContain(token); expect(verifyQrToken(token, hash)).toBe(true); });
  it("rejects another token in constant-length comparison", () => { expect(verifyQrToken(generateQrToken(), hashQrToken(generateQrToken()))).toBe(false); });
});
