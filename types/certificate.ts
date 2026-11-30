export type CertificateStatus = "draft" | "active" | "revoked";
export type DeliveryStatus = "not_requested" | "queued" | "sent" | "failed";

export interface CertificateRecord {
  id: string;
  certificateId: string;
  qrTokenHash: string;
  qrToken?: string;
  candidateName: string;
  candidateEmail?: string;
  designation: string;
  department?: string;
  internshipStart: string;
  internshipEnd: string;
  issueDate: string;
  projectName?: string;
  status: CertificateStatus;
  deliveryStatus: DeliveryStatus;
  internalNotes?: string;
  originalFilePath?: string;
  issuedFilePath?: string;
  replacedById?: string;
  createdAt: string;
}

export interface PublicCertificate {
  certificateId: string;
  candidateName: string;
  designation: string;
  department?: string;
  internshipStart: string;
  internshipEnd: string;
  duration: string;
  issueDate: string;
  organization: string;
  status: "active";
}

export type VerificationResult =
  | { state: "verified"; certificate: PublicCertificate; verifiedAt: string }
  | { state: "revoked"; certificateId: string; verifiedAt: string }
  | { state: "not_found"; verifiedAt: string }
  | { state: "unavailable"; reason: "rate_limited" | "service_error"; verifiedAt: string };
