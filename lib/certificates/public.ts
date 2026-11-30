import "server-only";
import { differenceInCalendarDays } from "date-fns";
import type { CertificateRecord, PublicCertificate } from "@/types/certificate";

export function internshipDuration(start: string, end: string) {
  const days = differenceInCalendarDays(new Date(`${end}T00:00:00Z`), new Date(`${start}T00:00:00Z`)) + 1;
  if (days >= 60) {
    const months = Math.round(days / 30);
    return `${months} month${months === 1 ? "" : "s"}`;
  }
  return `${days} day${days === 1 ? "" : "s"}`;
}

export function toPublicCertificate(record: CertificateRecord): PublicCertificate {
  return {
    certificateId: record.certificateId,
    candidateName: record.candidateName,
    designation: record.designation,
    ...(record.department ? { department: record.department } : {}),
    internshipStart: record.internshipStart,
    internshipEnd: record.internshipEnd,
    duration: internshipDuration(record.internshipStart, record.internshipEnd),
    issueDate: record.issueDate,
    organization: "Bluethink",
    status: "active",
  };
}
