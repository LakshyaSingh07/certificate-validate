import "server-only";
import { application } from "@/config/application";
import { demoCertificates } from "@/lib/demo/certificates";
import { hasSupabaseConfig } from "@/lib/env";
import { hashQrToken } from "@/lib/qr/tokens";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { CertificateRecord } from "@/types/certificate";

type DbRow = {
  id: string; certificate_id: string; qr_token_hash: string; candidate_name: string; candidate_email: string | null;
  designation: string; department: string | null; internship_start: string; internship_end: string; issue_date: string;
  project_name: string | null; status: "draft" | "active" | "revoked"; delivery_status: CertificateRecord["deliveryStatus"];
  internal_notes: string | null; original_file_path: string | null; issued_file_path: string | null; replaced_by_id: string | null; created_at: string;
};

function mapRow(row: DbRow): CertificateRecord {
  return {
    id: row.id, certificateId: row.certificate_id, qrTokenHash: row.qr_token_hash, candidateName: row.candidate_name,
    ...(row.candidate_email ? { candidateEmail: row.candidate_email } : {}), designation: row.designation,
    ...(row.department ? { department: row.department } : {}), internshipStart: row.internship_start,
    internshipEnd: row.internship_end, issueDate: row.issue_date, ...(row.project_name ? { projectName: row.project_name } : {}),
    status: row.status, deliveryStatus: row.delivery_status, ...(row.internal_notes ? { internalNotes: row.internal_notes } : {}),
    ...(row.original_file_path ? { originalFilePath: row.original_file_path } : {}),
    ...(row.issued_file_path ? { issuedFilePath: row.issued_file_path } : {}),
    ...(row.replaced_by_id ? { replacedById: row.replaced_by_id } : {}), createdAt: row.created_at,
  };
}

export async function findByCertificateId(certificateId: string) {
  if (!hasSupabaseConfig() && application.demoMode) {
    return demoCertificates.find((item) => item.certificateId === certificateId) ?? null;
  }
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.rpc("verify_certificate_by_id", { lookup_id: certificateId }).maybeSingle();
  if (error) throw error;
  return data ? mapPublicLookup(data as PublicLookupRow) : null;
}

export async function findByQrToken(token: string) {
  const hash = hashQrToken(token);
  if (!hasSupabaseConfig() && application.demoMode) {
    return demoCertificates.find((item) => item.qrTokenHash === hash) ?? null;
  }
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.rpc("verify_certificate_by_qr_hash", { lookup_hash: hash }).maybeSingle();
  if (error) throw error;
  return data ? mapPublicLookup(data as PublicLookupRow) : null;
}

export async function listCertificates() {
  if (!hasSupabaseConfig() && application.demoMode) return demoCertificates;
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("certificates").select("*").order("created_at", { ascending: false }).limit(100);
  if (error) throw error;
  return (data as DbRow[]).map(mapRow);
}

type PublicLookupRow = {
  record_id: string; certificate_id: string; candidate_name: string; designation: string; department: string | null;
  internship_start: string; internship_end: string; issue_date: string; status: "active" | "revoked";
};
function mapPublicLookup(row: PublicLookupRow): CertificateRecord {
  return { id: row.record_id, certificateId: row.certificate_id, qrTokenHash: "", candidateName: row.candidate_name,
    designation: row.designation, ...(row.department ? { department: row.department } : {}), internshipStart: row.internship_start,
    internshipEnd: row.internship_end, issueDate: row.issue_date, status: row.status, deliveryStatus: "not_requested", createdAt: "" };
}
