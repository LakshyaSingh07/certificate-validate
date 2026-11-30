import { z } from "zod";

const isoDate = /^\d{4}-\d{2}-\d{2}$/;

export const certificateIdSchema = z
  .string()
  .trim()
  .min(8, "Enter a Certificate ID.")
  .max(40, "Certificate ID is too long.")
  .regex(/^[A-Za-z0-9-]+$/, "Use only letters, numbers and hyphens.");

export const certificateInputSchema = z
  .object({
    candidateName: z.string().trim().min(2).max(120),
    candidateEmail: z.email().optional().or(z.literal("")),
    designation: z.string().trim().min(2).max(120),
    department: z.string().trim().max(120).optional(),
    internshipStart: z.string().regex(isoDate),
    internshipEnd: z.string().regex(isoDate),
    issueDate: z.string().regex(isoDate),
    projectName: z.string().trim().max(180).optional(),
    internalNotes: z.string().trim().max(2000).optional(),
  })
  .refine((data) => data.internshipEnd >= data.internshipStart, {
    message: "Internship end date must be on or after the start date.",
    path: ["internshipEnd"],
  });

export type CertificateInput = z.infer<typeof certificateInputSchema>;
