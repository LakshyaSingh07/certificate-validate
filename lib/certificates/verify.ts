import "server-only";
import { findByCertificateId, findByQrToken } from "@/lib/certificates/repository";
import { normalizeCertificateId } from "@/lib/certificates/id";
import { toPublicCertificate } from "@/lib/certificates/public";
import type { CertificateRecord, VerificationResult } from "@/types/certificate";

function resolve(record: CertificateRecord | null): VerificationResult {
  const verifiedAt = new Date().toISOString();
  if (!record || record.status === "draft") return { state: "not_found", verifiedAt };
  if (record.status === "revoked") return { state: "revoked", certificateId: record.certificateId, verifiedAt };
  return { state: "verified", certificate: toPublicCertificate(record), verifiedAt };
}

export async function verifyByCertificateId(value: string) {
  return resolve(await findByCertificateId(normalizeCertificateId(value)));
}

export async function verifyByQrToken(token: string) {
  return resolve(await findByQrToken(token));
}
