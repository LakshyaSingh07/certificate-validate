import { NextRequest, NextResponse } from "next/server";
import { verifyByCertificateId } from "@/lib/certificates/verify";
import { certificateIdSchema } from "@/lib/validation/certificate";
import { allowVerification } from "@/lib/security/rate-limit";

export const dynamic = "force-dynamic";
export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (!(await allowVerification(ip))) return NextResponse.json({ state: "unavailable", reason: "rate_limited" }, { status: 429, headers: { "Cache-Control": "no-store" } });
  try {
    const body: unknown = await request.json(); const parsed = certificateIdSchema.safeParse((body as { certificateId?: unknown })?.certificateId);
    if (!parsed.success) return NextResponse.json({ error: "Invalid request." }, { status: 400, headers: { "Cache-Control": "no-store" } });
    const result = await verifyByCertificateId(parsed.data);
    return NextResponse.json(result, { headers: { "Cache-Control": "no-store, max-age=0" } });
  } catch { return NextResponse.json({ state: "unavailable", reason: "service_error", verifiedAt: new Date().toISOString() }, { status: 503, headers: { "Cache-Control": "no-store" } }); }
}
