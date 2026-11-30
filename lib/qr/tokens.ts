import "server-only";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

export function generateQrToken() {
  return randomBytes(32).toString("base64url");
}

export function hashQrToken(token: string) {
  return createHash("sha256").update(token, "utf8").digest("hex");
}

export function verifyQrToken(token: string, expectedHash: string) {
  const actual = Buffer.from(hashQrToken(token), "hex");
  const expected = Buffer.from(expectedHash, "hex");
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}
