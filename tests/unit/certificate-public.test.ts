import { describe, expect, it } from "vitest";
import { toPublicCertificate } from "@/lib/certificates/public";
import { demoCertificates } from "@/lib/demo/certificates";

describe("public certificate projection", () => {
  it("returns approved fields and strips all private data", () => { const publicRecord = toPublicCertificate(demoCertificates[0]!); expect(publicRecord).toMatchObject({ candidateName: "Aarav Mehta", status: "active" }); expect(publicRecord).not.toHaveProperty("candidateEmail"); expect(publicRecord).not.toHaveProperty("internalNotes"); expect(publicRecord).not.toHaveProperty("id"); expect(publicRecord).not.toHaveProperty("qrTokenHash"); });
  it("calculates human-readable duration", () => { expect(toPublicCertificate(demoCertificates[0]!).duration).toBe("3 months"); });
});
