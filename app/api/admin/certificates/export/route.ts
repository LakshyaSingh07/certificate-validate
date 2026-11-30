import { NextResponse } from "next/server";
import Papa from "papaparse";
import { requireAdmin } from "@/lib/auth/admin";
import { listCertificates } from "@/lib/certificates/repository";

export const dynamic = "force-dynamic";
export async function GET() {
  await requireAdmin(); const records = await listCertificates();
  const csv = Papa.unparse(records.map((r) => ({ certificate_id: r.certificateId, candidate_name: r.candidateName, candidate_email: r.candidateEmail ?? "", designation: r.designation, department: r.department ?? "", internship_start: r.internshipStart, internship_end: r.internshipEnd, issue_date: r.issueDate, status: r.status, delivery_status: r.deliveryStatus })));
  return new NextResponse(csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": "attachment; filename=bluethink-certificates.csv", "Cache-Control": "private, no-store" } });
}
