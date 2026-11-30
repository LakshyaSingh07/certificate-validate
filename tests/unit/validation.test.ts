import { describe, expect, it } from "vitest";
import { certificateInputSchema } from "@/lib/validation/certificate";

const valid = { candidateName: "Test Candidate", candidateEmail: "test@example.com", designation: "Engineering Intern", department: "Engineering", internshipStart: "2026-01-01", internshipEnd: "2026-03-31", issueDate: "2026-04-02", projectName: "Secure Demo", internalNotes: "" };
describe("certificate validation", () => {
  it("accepts a complete record", () => { expect(certificateInputSchema.safeParse(valid).success).toBe(true); });
  it("rejects reversed dates", () => { expect(certificateInputSchema.safeParse({ ...valid, internshipEnd: "2025-12-31" }).success).toBe(false); });
  it("rejects invalid emails and oversized notes", () => { expect(certificateInputSchema.safeParse({ ...valid, candidateEmail: "not-email", internalNotes: "x".repeat(2001) }).success).toBe(false); });
});
