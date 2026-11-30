import "server-only";
import { randomBytes } from "node:crypto";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const PUBLIC_ID = /^BT-(?:DEMO|INT)-\d{4}(?:-[A-Z2-9]{4}){3}$/;

export function normalizeCertificateId(value: string) {
  return value.trim().toUpperCase().replace(/\s+/g, "");
}

export function isCertificateId(value: string) {
  const normalized = normalizeCertificateId(value);
  return normalized.length <= 40 && PUBLIC_ID.test(normalized);
}

export function generateCertificateId(demo = false, year = new Date().getUTCFullYear()) {
  const bytes = randomBytes(12);
  let random = "";
  for (const byte of bytes) random += ALPHABET[byte % ALPHABET.length];
  return `BT-${demo ? "DEMO" : "INT"}-${year}-${random.slice(0, 4)}-${random.slice(4, 8)}-${random.slice(8, 12)}`;
}
