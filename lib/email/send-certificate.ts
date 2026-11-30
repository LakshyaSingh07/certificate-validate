import "server-only";
import { Resend } from "resend";
import type { CertificateRecord } from "@/types/certificate";

export async function sendCertificateEmail(record: CertificateRecord, pdf: Uint8Array) {
  if (process.env.EMAIL_ENABLED !== "true") return { status: "not_requested" as const };
  if (!process.env.RESEND_API_KEY || !process.env.EMAIL_FROM || !record.candidateEmail) throw new Error("Email delivery is enabled but incomplete.");
  const recipient = process.env.DEMO_MODE === "true" && process.env.DEMO_EMAIL_RECIPIENT ? process.env.DEMO_EMAIL_RECIPIENT : record.candidateEmail;
  const resend = new Resend(process.env.RESEND_API_KEY);
  const { error } = await resend.emails.send({ from: process.env.EMAIL_FROM, to: recipient, subject: `Your internship certificate — ${record.certificateId}`, html: `<p>Hello ${escapeHtml(record.candidateName)},</p><p>Your internship certificate is attached.</p><p>Certificate ID: <strong>${record.certificateId}</strong></p><p>Verify it at the configured Bluethink Verify website.</p>`, attachments: [{ filename: `${record.certificateId}.pdf`, content: Buffer.from(pdf) }] });
  if (error) throw new Error("Transactional email provider rejected the request.");
  return { status: "sent" as const };
}
function escapeHtml(value: string) { return value.replace(/[&<>'"]/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[character]!); }
