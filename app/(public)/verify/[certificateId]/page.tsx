import type { Metadata } from "next";
import { headers } from "next/headers";
import { VerificationResultView } from "@/components/public/verification-result";
import { verifyByCertificateId } from "@/lib/certificates/verify";
import { isCertificateId } from "@/lib/certificates/id";
import { allowVerification } from "@/lib/security/rate-limit";
import type { VerificationResult } from "@/types/certificate";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const metadata: Metadata = { title: "Certificate verification", robots: { index: false, follow: false, nocache: true } };

export default async function CertificateVerificationPage({ params }: { params: Promise<{ certificateId: string }> }) {
  const { certificateId } = await params;
  const headerStore = await headers();
  const ip = headerStore.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  let result: VerificationResult;
  try {
    if (!(await allowVerification(ip))) result = { state: "unavailable", reason: "rate_limited", verifiedAt: new Date().toISOString() };
    else if (!isCertificateId(certificateId)) result = { state: "not_found", verifiedAt: new Date().toISOString() };
    else result = await verifyByCertificateId(certificateId);
  } catch { result = { state: "unavailable", reason: "service_error", verifiedAt: new Date().toISOString() }; }
  return <section className="py-12 md:py-18"><div className="container-page"><VerificationResultView result={result} /></div></section>;
}
