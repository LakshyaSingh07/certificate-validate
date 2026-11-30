import { describe, expect, it } from "vitest";
import { verifyByCertificateId, verifyByQrToken } from "@/lib/certificates/verify";

describe("demonstration verification repository", () => {
  it("verifies an active record", async () => { const result = await verifyByCertificateId("bt-demo-2026-8k4m-7x2p-9r5d"); expect(result.state).toBe("verified"); });
  it("returns revoked without private details", async () => { const result = await verifyByCertificateId("BT-DEMO-2026-4D8J-6P2R-7M5X"); expect(result).toMatchObject({ state: "revoked" }); expect(result).not.toHaveProperty("certificate.candidateEmail"); });
  it("hides drafts as not found", async () => { const result = await verifyByCertificateId("BT-DEMO-2026-5M3H-8R6W-2D7K"); expect(result.state).toBe("not_found"); });
  it("resolves QR and ID through the same record", async () => { const qr = await verifyByQrToken("demo-active-8k4m"); const id = await verifyByCertificateId("BT-DEMO-2026-8K4M-7X2P-9R5D"); expect(qr.state).toBe("verified"); expect(qr.state === "verified" && id.state === "verified" && qr.certificate.certificateId).toBe(id.state === "verified" ? id.certificate.certificateId : ""); });
});
