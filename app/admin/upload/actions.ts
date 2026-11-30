"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { certificateInputSchema } from "@/lib/validation/certificate";
import { generateCertificateId, isCertificateId, normalizeCertificateId } from "@/lib/certificates/id";
import { generateQrToken, hashQrToken } from "@/lib/qr/tokens";
import { application } from "@/config/application";
import type { FormState } from "@/app/admin/actions";

export async function uploadCertificateAction(_state: FormState, formData: FormData): Promise<FormState> {
  const user = await requireAdmin(); const file = formData.get("pdf");
  if (!(file instanceof File) || file.size === 0 || file.size > application.upload.pdfMaxBytes) return { ok: false, message: "Choose a PDF file no larger than 10 MB." };
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (file.type !== "application/pdf" || new TextDecoder().decode(bytes.slice(0, 5)) !== "%PDF-") return { ok: false, message: "The selected file is not a valid PDF." };
  const parsed = certificateInputSchema.safeParse({
    candidateName: formData.get("candidateName"), candidateEmail: formData.get("candidateEmail"), designation: formData.get("designation"),
    department: formData.get("department"), internshipStart: formData.get("internshipStart"), internshipEnd: formData.get("internshipEnd"),
    issueDate: formData.get("issueDate"), internalNotes: formData.get("internalNotes"), projectName: "",
  });
  if (!parsed.success) return { ok: false, message: "Review the certificate details and date range." };
  const legacy = String(formData.get("legacyCertificateId") ?? "").trim();
  if (legacy && !isCertificateId(legacy)) return { ok: false, message: "The existing Certificate ID is not in an approved format." };
  const certificateId = legacy ? normalizeCertificateId(legacy) : generateCertificateId(application.demoMode); const token = generateQrToken();
  const supabase = await createSupabaseServerClient(); const storagePath = `${crypto.randomUUID()}/original.pdf`;
  const { error: uploadError } = await supabase.storage.from("certificate-originals").upload(storagePath, bytes, { contentType: "application/pdf", upsert: false });
  if (uploadError) return { ok: false, message: "The private PDF upload failed. Confirm that the storage bucket exists." };
  const { error } = await supabase.from("certificates").insert({ certificate_id: certificateId, qr_token_hash: hashQrToken(token), candidate_name: parsed.data.candidateName, candidate_email: parsed.data.candidateEmail || null, designation: parsed.data.designation, department: parsed.data.department || null, internship_start: parsed.data.internshipStart, internship_end: parsed.data.internshipEnd, issue_date: parsed.data.issueDate, internal_notes: parsed.data.internalNotes || null, status: formData.get("issueNow") === "true" ? "active" : "draft", original_file_path: storagePath, delivery_status: "not_requested", created_by: user.id });
  if (error) { await supabase.storage.from("certificate-originals").remove([storagePath]); return { ok: false, message: error.code === "23505" ? "That Certificate ID already exists." : "The certificate record could not be created." }; }
  revalidatePath("/admin/certificates"); return { ok: true, message: `${certificateId} was uploaded securely.` };
}
