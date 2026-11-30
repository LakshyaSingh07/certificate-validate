import { describe, expect, it } from "vitest";
import { PDFDocument } from "pdf-lib";
import { generateCertificatePdf } from "@/lib/pdf/generate-certificate";

describe("certificate PDF", () => {
  it("generates a readable single-page PDF with metadata", async () => { const bytes = await generateCertificatePdf({ certificateId: "BT-DEMO-2026-8K4M-7X2P-9R5D", qrToken: "demo-active-8k4m", candidateName: "Aarav Mehta", designation: "AI/ML Intern", department: "Artificial Intelligence", internshipStart: "2026-01-05", internshipEnd: "2026-03-31", issueDate: "2026-04-05" }); const document = await PDFDocument.load(bytes); expect(document.getPageCount()).toBe(1); expect(document.getTitle()).toContain("Aarav Mehta"); expect(bytes.byteLength).toBeGreaterThan(5000); });
});
