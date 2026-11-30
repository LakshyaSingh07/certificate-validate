import "server-only";
import { hashQrToken } from "@/lib/qr/tokens";
import type { CertificateRecord } from "@/types/certificate";

const rows = [
  ["BT-DEMO-2026-8K4M-7X2P-9R5D", "demo-active-8k4m", "Aarav Mehta", "AI/ML Intern", "Artificial Intelligence", "2026-01-05", "2026-03-31", "2026-04-05", "active"],
  ["BT-DEMO-2026-3N7Q-6T2W-4K8P", "demo-active-3n7q", "Diya Sharma", "Software Development Intern", "Engineering", "2026-02-02", "2026-05-01", "2026-05-08", "active"],
  ["BT-DEMO-2026-5H9R-2M6X-7C4N", "demo-active-5h9r", "Kabir Joshi", "Web Development Intern", "Digital Engineering", "2026-04-01", "2026-06-30", "2026-07-05", "active"],
  ["BT-DEMO-2026-6P2D-8V5K-3M7Q", "demo-active-6p2d", "Anaya Iyer", "Data Science Intern", "Data & Analytics", "2026-05-04", "2026-07-31", "2026-08-05", "active"],
  ["BT-DEMO-2026-9W3F-4J7R-2N6X", "demo-active-9w3f", "Vivaan Rao", "UI/UX Design Intern", "Design", "2026-06-01", "2026-08-28", "2026-09-03", "active"],
  ["BT-DEMO-2026-2X8M-5Q4H-9T3K", "demo-active-2x8m", "Ishita Nair", "Business Development Intern", "Business Development", "2026-07-06", "2026-09-30", "2026-10-05", "active"],
  ["BT-DEMO-2025-4R7K-9M2P-6H3W", "demo-active-4r7k", "Reyansh Das", "Cloud Engineering Intern", "Cloud Services", "2025-09-01", "2025-11-28", "2025-12-03", "active"],
  ["BT-DEMO-2025-7C3N-5V8Q-2K9D", "demo-active-7c3n", "Myra Kapoor", "Quality Assurance Intern", "Quality Engineering", "2025-10-01", "2025-12-31", "2026-01-06", "active"],
  ["BT-DEMO-2026-4D8J-6P2R-7M5X", "demo-revoked-4d8j", "Arjun Sen", "Software Development Intern", "Engineering", "2026-01-12", "2026-04-10", "2026-04-15", "revoked"],
  ["BT-DEMO-2026-3V9K-7N4Q-5H2M", "demo-revoked-3v9k", "Sara Khan", "Data Science Intern", "Data & Analytics", "2026-03-02", "2026-05-29", "2026-06-04", "revoked"],
  ["BT-DEMO-2025-8Q2T-4X7C-9P3R", "demo-revoked-8q2t", "Advait Bose", "Web Development Intern", "Digital Engineering", "2025-08-04", "2025-10-31", "2025-11-05", "revoked"],
  ["BT-DEMO-2026-5M3H-8R6W-2D7K", "demo-draft-5m3h", "Navya Pillai", "AI/ML Intern", "Artificial Intelligence", "2026-09-01", "2026-11-30", "2026-12-05", "draft"],
  ["BT-DEMO-2026-7T4P-2K9N-6X3Q", "demo-draft-7t4p", "Rohan Malhotra", "UI/UX Design Intern", "Design", "2026-10-05", "2027-01-01", "2027-01-08", "draft"],
  ["BT-DEMO-2026-2N6X-9C3M-4V8R", "demo-draft-2n6x", "Tara Menon", "Business Development Intern", "Business Development", "2026-11-02", "2027-01-29", "2027-02-05", "draft"],
  ["BT-DEMO-2026-6H2W-3Q8D-5K9P", "demo-draft-6h2w", "Yuvan Roy", "Cybersecurity Intern", "Security", "2026-11-16", "2027-02-12", "2027-02-18", "draft"],
] as const;

export const demoCertificates: CertificateRecord[] = rows.map((row, index) => ({
  id: `00000000-0000-4000-8000-${String(index + 1).padStart(12, "0")}`,
  certificateId: row[0],
  qrToken: row[1],
  qrTokenHash: hashQrToken(row[1]),
  candidateName: row[2],
  candidateEmail: `candidate${index + 1}@example.com`,
  designation: row[3],
  department: row[4],
  internshipStart: row[5],
  internshipEnd: row[6],
  issueDate: row[7],
  status: row[8],
  deliveryStatus: "not_requested",
  internalNotes: "Demonstration fixture — not a real person or certificate.",
  createdAt: `${row[7]}T09:00:00.000Z`,
}));
