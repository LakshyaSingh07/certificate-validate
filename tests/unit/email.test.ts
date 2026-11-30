import { describe, expect, it, vi } from "vitest";
import { sendCertificateEmail } from "@/lib/email/send-certificate";
import { demoCertificates } from "@/lib/demo/certificates";

describe("optional email", () => {
  it("does nothing when email is disabled", async () => { vi.stubEnv("EMAIL_ENABLED", "false"); await expect(sendCertificateEmail(demoCertificates[0]!, new Uint8Array())).resolves.toEqual({ status: "not_requested" }); vi.unstubAllEnvs(); });
});
