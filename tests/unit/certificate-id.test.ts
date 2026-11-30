import { describe, expect, it } from "vitest";
import { generateCertificateId, isCertificateId, normalizeCertificateId } from "@/lib/certificates/id";

describe("certificate identifiers", () => {
  it("normalizes public input without changing internal characters", () => { expect(normalizeCertificateId("  bt-demo-2026-8k4m-7x2p-9r5d  ")).toBe("BT-DEMO-2026-8K4M-7X2P-9R5D"); });
  it("generates unique, correctly shaped IDs", () => { const ids = new Set(Array.from({ length: 1000 }, () => generateCertificateId(false, 2026))); expect(ids.size).toBe(1000); ids.forEach((id) => expect(id).toMatch(/^BT-INT-2026(?:-[A-Z2-9]{4}){3}$/)); });
  it("rejects sequential and malformed IDs", () => { expect(isCertificateId("BT-INT-2026-0001-0002-0003")).toBe(false); expect(isCertificateId("../../etc/passwd")).toBe(false); });
});
