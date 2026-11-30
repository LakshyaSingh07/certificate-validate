import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { application } from "@/config/application";
import { demoCertificates } from "@/lib/demo/certificates";
import { hasSupabaseConfig } from "@/lib/env";
import { generateCertificatePdf } from "@/lib/pdf/generate-certificate";

export const dynamic = "force-dynamic";
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  await requireAdmin(); const { id } = await params;
  if (!hasSupabaseConfig() && application.demoMode) {
    const record = demoCertificates.find((item) => item.id === id);
    if (!record?.qrToken) return new NextResponse("Not found", { status: 404 });
    const bytes = await generateCertificatePdf({ ...record, qrToken: record.qrToken });
    return new NextResponse(Buffer.from(bytes), { headers: pdfHeaders(record.certificateId) });
  }
  const supabase = await createSupabaseServerClient();
  const { data: record, error } = await supabase.from("certificates").select("certificate_id, issued_file_path, original_file_path").eq("id", id).single();
  if (error || !record) return new NextResponse("Not found", { status: 404 });
  const path = record.issued_file_path ?? record.original_file_path; const bucket = record.issued_file_path ? "certificate-issued" : "certificate-originals";
  if (!path) return new NextResponse("No PDF is available for this record.", { status: 404 });
  const { data, error: downloadError } = await supabase.storage.from(bucket).download(path);
  if (downloadError) return new NextResponse("Private file could not be retrieved.", { status: 502 });
  return new NextResponse(await data.arrayBuffer(), { headers: pdfHeaders(record.certificate_id) });
}
function pdfHeaders(certificateId: string) { return { "Content-Type": "application/pdf", "Content-Disposition": `attachment; filename="${certificateId}.pdf"`, "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" }; }
