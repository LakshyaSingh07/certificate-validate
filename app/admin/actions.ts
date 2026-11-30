"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { certificateInputSchema } from "@/lib/validation/certificate";
import { generateCertificateId } from "@/lib/certificates/id";
import { generateQrToken, hashQrToken } from "@/lib/qr/tokens";
import { requireAdmin } from "@/lib/auth/admin";
import { application } from "@/config/application";
import { generateCertificatePdf } from "@/lib/pdf/generate-certificate";
import { sendCertificateEmail } from "@/lib/email/send-certificate";
import type { CertificateRecord } from "@/types/certificate";

export type FormState = { ok: boolean; message: string; fieldErrors?: Record<string, string[]> };

export async function loginAction(_state: FormState, formData: FormData): Promise<FormState> {
  const email = String(formData.get("email") ?? "").trim(); const password = String(formData.get("password") ?? "");
  if (!email || !password) return { ok: false, message: "Enter your email address and password." };
  try {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error || email.toLowerCase() !== process.env.AUTHORIZED_ADMIN_EMAIL?.toLowerCase()) {
      await supabase.auth.signOut(); return { ok: false, message: "The sign-in details could not be verified." };
    }
  } catch { return { ok: false, message: "Authentication is not configured or temporarily unavailable." }; }
  redirect("/admin");
}

export async function logoutAction() { const supabase = await createSupabaseServerClient(); await supabase.auth.signOut(); redirect("/admin/login"); }

export async function resetPasswordAction(_state: FormState, formData: FormData): Promise<FormState> {
  const email = String(formData.get("email") ?? "").trim();
  try { const supabase = await createSupabaseServerClient(); await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${application.appUrl}/admin/reset-password` }); } catch { /* Always return a generic response. */ }
  return { ok: true, message: "If the account is authorized, password reset instructions have been sent." };
}

export async function issueCertificateAction(_state: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const candidate = Object.fromEntries(formData.entries()); const parsed = certificateInputSchema.safeParse(candidate);
  if (!parsed.success) return { ok: false, message: "Review the highlighted certificate details.", fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]> };
  const certificateId = generateCertificateId(application.demoMode); const qrToken = generateQrToken();
  const supabase = await createSupabaseServerClient();
  const pdf = await generateCertificatePdf({ ...parsed.data, certificateId, qrToken });
  const storagePath = `${crypto.randomUUID()}/certificate.pdf`;
  const { error: storageError } = await supabase.storage.from("certificate-issued").upload(storagePath, pdf, { contentType: "application/pdf", upsert: false });
  if (storageError) return { ok: false, message: "The certificate PDF could not be stored. Confirm the private storage bucket setup." };
  const { error } = await supabase.from("certificates").insert({
    certificate_id: certificateId, qr_token_hash: hashQrToken(qrToken), candidate_name: parsed.data.candidateName,
    candidate_email: parsed.data.candidateEmail || null, designation: parsed.data.designation, department: parsed.data.department || null,
    internship_start: parsed.data.internshipStart, internship_end: parsed.data.internshipEnd, issue_date: parsed.data.issueDate,
    project_name: parsed.data.projectName || null, internal_notes: parsed.data.internalNotes || null, status: formData.get("intent") === "issue" ? "active" : "draft",
    delivery_status: "not_requested", issued_file_path: storagePath, created_by: (await supabase.auth.getUser()).data.user?.id,
  });
  if (error) { await supabase.storage.from("certificate-issued").remove([storagePath]); return { ok: false, message: error.code === "23505" ? "A duplicate Certificate ID was detected. Try again." : "The certificate could not be saved." }; }
  revalidatePath("/admin"); revalidatePath("/admin/certificates");
  return { ok: true, message: `Certificate ${certificateId} was ${formData.get("intent") === "issue" ? "issued" : "saved as a draft"}.` };
}

export async function revokeCertificateAction(formData: FormData) {
  await requireAdmin(); const id = String(formData.get("id") ?? ""); const supabase = await createSupabaseServerClient();
  const { error } = await supabase.rpc("revoke_certificate", { target_id: id });
  if (error) throw new Error("Certificate revocation failed.");
  revalidatePath("/admin/certificates");
}

export async function resendCertificateAction(formData: FormData) {
  await requireAdmin(); const id = String(formData.get("id") ?? ""); const supabase = await createSupabaseServerClient();
  const { data: row, error } = await supabase.from("certificates").select("*").eq("id", id).eq("status", "active").single();
  if (error || !row?.candidate_email || !row.issued_file_path) throw new Error("This certificate is not eligible for email delivery.");
  const { data: file, error: downloadError } = await supabase.storage.from("certificate-issued").download(row.issued_file_path);
  if (downloadError) throw new Error("The private certificate PDF could not be retrieved.");
  const record: CertificateRecord = { id: row.id, certificateId: row.certificate_id, qrTokenHash: row.qr_token_hash, candidateName: row.candidate_name, candidateEmail: row.candidate_email, designation: row.designation, ...(row.department ? { department: row.department } : {}), internshipStart: row.internship_start, internshipEnd: row.internship_end, issueDate: row.issue_date, status: row.status, deliveryStatus: row.delivery_status, issuedFilePath: row.issued_file_path, createdAt: row.created_at };
  try { const result = await sendCertificateEmail(record, new Uint8Array(await file.arrayBuffer())); await supabase.from("certificates").update({ delivery_status: result.status }).eq("id", id); await supabase.from("email_events").insert({ certificate_id: id, event_type: result.status === "sent" ? "sent" : "queued" }); }
  catch { await supabase.from("certificates").update({ delivery_status: "failed" }).eq("id", id); await supabase.from("email_events").insert({ certificate_id: id, event_type: "failed", error_code: "provider_error" }); throw new Error("Email delivery failed without exposing provider details."); }
  revalidatePath("/admin/certificates");
}

export async function createReplacementAction(formData: FormData) {
  const user = await requireAdmin(); const id = String(formData.get("id") ?? ""); const supabase = await createSupabaseServerClient();
  const { data: old, error } = await supabase.from("certificates").select("*").eq("id", id).eq("status", "active").single();
  if (error || !old) throw new Error("The active certificate could not be found.");
  const certificateId = generateCertificateId(application.demoMode); const qrToken = generateQrToken(); const storagePath = `${crypto.randomUUID()}/certificate.pdf`;
  const input = { certificateId, qrToken, candidateName: old.candidate_name, designation: old.designation, department: old.department ?? undefined, internshipStart: old.internship_start, internshipEnd: old.internship_end, issueDate: new Date().toISOString().slice(0, 10), projectName: old.project_name ?? undefined };
  const pdf = await generateCertificatePdf(input); const { error: storageError } = await supabase.storage.from("certificate-issued").upload(storagePath, pdf, { contentType: "application/pdf" });
  if (storageError) throw new Error("The replacement PDF could not be stored.");
  const { data: replacement, error: insertError } = await supabase.from("certificates").insert({ certificate_id: certificateId, qr_token_hash: hashQrToken(qrToken), candidate_name: old.candidate_name, candidate_email: old.candidate_email, designation: old.designation, department: old.department, internship_start: old.internship_start, internship_end: old.internship_end, issue_date: input.issueDate, project_name: old.project_name, status: "draft", delivery_status: "not_requested", issued_file_path: storagePath, created_by: user.id }).select("id").single();
  if (insertError || !replacement) { await supabase.storage.from("certificate-issued").remove([storagePath]); throw new Error("The replacement record could not be created."); }
  const { error: activateError } = await supabase.rpc("activate_replacement", { old_id: id, new_id: replacement.id });
  if (activateError) throw new Error("The replacement could not be activated; the original remains unchanged.");
  revalidatePath("/admin/certificates"); revalidatePath("/admin");
}
