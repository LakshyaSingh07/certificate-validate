import "server-only";
import ExcelJS from "exceljs";
import Papa from "papaparse";
import { createHash } from "node:crypto";
import { certificateInputSchema, type CertificateInput } from "@/lib/validation/certificate";

const allowedHeaders = ["candidate_name", "candidate_email", "designation", "department", "internship_start", "internship_end", "issue_date", "project_name"] as const;
export type BulkRow = CertificateInput & { sourceRow: number };

export async function parseBulkFile(file: File) {
  const buffer = Buffer.from(await file.arrayBuffer()); const hash = createHash("sha256").update(buffer).digest("hex");
  let rawRows: Record<string, unknown>[];
  if (file.name.toLowerCase().endsWith(".csv") || file.type === "text/csv") {
    const parsed = Papa.parse<Record<string, unknown>>(buffer.toString("utf8"), { header: true, skipEmptyLines: true, transformHeader: normalizeHeader });
    if (parsed.errors.length) throw new Error(`CSV parsing failed near row ${parsed.errors[0]?.row ?? "unknown"}.`);
    rawRows = parsed.data;
  } else if (/\.(xlsx|xlsm)$/i.test(file.name)) {
    const workbook = new ExcelJS.Workbook(); await workbook.xlsx.load(buffer as never); const sheet = workbook.worksheets[0];
    if (!sheet) throw new Error("The workbook does not contain a worksheet.");
    const headers = (sheet.getRow(1).values as unknown[]).slice(1).map((value) => normalizeHeader(String(value ?? "")));
    rawRows = [];
    sheet.eachRow((row, rowNumber) => { if (rowNumber === 1) return; const item: Record<string, unknown> = {}; headers.forEach((header, index) => { item[header] = normalizeCell(row.getCell(index + 1).value); }); rawRows.push(item); });
  } else throw new Error("Use a CSV or XLSX file.");
  if (rawRows.length === 0 || rawRows.length > 500) throw new Error("Bulk files must contain between 1 and 500 data rows.");
  const errors: { row: number; message: string }[] = []; const rows: BulkRow[] = [];
  rawRows.forEach((raw, index) => {
    const candidate = { candidateName: raw.candidate_name, candidateEmail: raw.candidate_email ?? "", designation: raw.designation, department: raw.department ?? "", internshipStart: dateString(raw.internship_start), internshipEnd: dateString(raw.internship_end), issueDate: dateString(raw.issue_date), projectName: raw.project_name ?? "", internalNotes: "" };
    const parsed = certificateInputSchema.safeParse(candidate);
    if (!parsed.success) errors.push({ row: index + 2, message: parsed.error.issues.map((issue) => issue.message).join("; ") });
    else rows.push({ ...parsed.data, sourceRow: index + 2 });
  });
  return { hash, rows, errors, headers: allowedHeaders };
}

function normalizeHeader(value: string) { return value.trim().toLowerCase().replace(/[\s-]+/g, "_"); }
function normalizeCell(value: unknown) { if (value instanceof Date) return value.toISOString().slice(0, 10); if (typeof value === "object" && value && "text" in value) return String((value as { text: unknown }).text); return value ?? ""; }
function dateString(value: unknown) { if (value instanceof Date) return value.toISOString().slice(0, 10); return String(value ?? "").trim(); }
