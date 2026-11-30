"use server";

import { revalidatePath } from "next/cache";
import { application } from "@/config/application";
import { requireAdmin } from "@/lib/auth/admin";
import { parseBulkFile } from "@/lib/bulk/parse";
import { generateCertificateId } from "@/lib/certificates/id";
import { generateCertificatePdf } from "@/lib/pdf/generate-certificate";
import { generateQrToken, hashQrToken } from "@/lib/qr/tokens";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { FormState } from "@/app/admin/actions";

export async function bulkIssueAction(_state: FormState, formData: FormData): Promise<FormState> {
  const user = await requireAdmin(); const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0 || file.size > 5 * 1024 * 1024) return { ok: false, message: "Choose a CSV or XLSX file no larger than 5 MB." };
  let parsed: Awaited<ReturnType<typeof parseBulkFile>>;
  try { parsed = await parseBulkFile(file); } catch (error) { return { ok: false, message: error instanceof Error ? error.message : "The file could not be parsed." }; }
  if (parsed.errors.length) return { ok: false, message: `${parsed.errors.length} row${parsed.errors.length === 1 ? "" : "s"} failed validation. First error: row ${parsed.errors[0]?.row} — ${parsed.errors[0]?.message}` };
  const supabase = await createSupabaseServerClient();
  const { data: existing } = await supabase.from("bulk_jobs").select("id, status, successful_rows").eq("file_hash", parsed.hash).maybeSingle();
  if (existing) return { ok: true, message: `This exact file was already processed (${existing.successful_rows} successful rows). No duplicates were created.` };
  const { data: job, error: jobError } = await supabase.from("bulk_jobs").insert({ file_name: file.name, file_hash: parsed.hash, total_rows: parsed.rows.length, status: "processing", created_by: user.id }).select("id").single();
  if (jobError || !job) return { ok: false, message: "The bulk job could not be created." };
  let success = 0; const failures: string[] = [];
  for (const row of parsed.rows) {
    const certificateId = generateCertificateId(application.demoMode); const qrToken = generateQrToken(); const storagePath = `${crypto.randomUUID()}/certificate.pdf`;
    try {
      const pdf = await generateCertificatePdf({ ...row, certificateId, qrToken });
      const { error: storageError } = await supabase.storage.from("certificate-issued").upload(storagePath, pdf, { contentType: "application/pdf" });
      if (storageError) throw storageError;
      const { error } = await supabase.from("certificates").insert({ certificate_id: certificateId, qr_token_hash: hashQrToken(qrToken), candidate_name: row.candidateName, candidate_email: row.candidateEmail || null, designation: row.designation, department: row.department || null, internship_start: row.internshipStart, internship_end: row.internshipEnd, issue_date: row.issueDate, project_name: row.projectName || null, status: "active", delivery_status: "not_requested", issued_file_path: storagePath, bulk_job_id: job.id, source_row: row.sourceRow, created_by: user.id });
      if (error) { await supabase.storage.from("certificate-issued").remove([storagePath]); throw error; }
      success += 1;
    } catch { failures.push(`Row ${row.sourceRow}`); }
  }
  await supabase.from("bulk_jobs").update({ status: failures.length ? "completed_with_errors" : "completed", successful_rows: success, failed_rows: failures.length, error_summary: failures.join(", ") || null, completed_at: new Date().toISOString() }).eq("id", job.id);
  revalidatePath("/admin"); revalidatePath("/admin/certificates"); revalidatePath("/admin/bulk");
  return { ok: failures.length === 0, message: `${success} certificate${success === 1 ? "" : "s"} issued. ${failures.length ? `${failures.length} failed and can be retried without duplicating successful rows.` : "No rows failed."}` };
}
