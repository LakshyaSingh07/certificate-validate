import type { Metadata } from "next";
import { headers } from "next/headers";
import { VerificationResultView } from "@/components/public/verification-result";
import { verifyByQrToken } from "@/lib/certificates/verify";
import { allowVerification } from "@/lib/security/rate-limit";
import type { VerificationResult } from "@/types/certificate";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const metadata: Metadata = { title: "QR certificate verification", robots: { index: false, follow: false, nocache: true } };

export default async function QrVerificationPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const headerStore = await headers(); const ip = headerStore.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  let result: VerificationResult;
  try {
    if (!(await allowVerification(ip))) result = { state: "unavailable", reason: "rate_limited", verifiedAt: new Date().toISOString() };
    else if (!/^[A-Za-z0-9_-]{8,128}$/.test(token)) result = { state: "not_found", verifiedAt: new Date().toISOString() };
    else result = await verifyByQrToken(token);
  } catch { result = { state: "unavailable", reason: "service_error", verifiedAt: new Date().toISOString() }; }
  return <section className="py-12 md:py-18"><div className="container-page"><VerificationResultView result={result} /></div></section>;
}
