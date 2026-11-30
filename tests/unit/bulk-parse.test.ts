// @vitest-environment node
import ExcelJS from "exceljs";
import { describe, expect, it } from "vitest";
import { parseBulkFile } from "@/lib/bulk/parse";

const csv = `candidate_name,candidate_email,designation,department,internship_start,internship_end,issue_date,project_name
Demo Person,demo@example.com,Software Development Intern,Engineering,2026-01-01,2026-03-31,2026-04-05,Verification Portal`;

describe("bulk file parsing", () => {
  it("parses and validates CSV rows", async () => { const result = await parseBulkFile(new File([csv], "batch.csv", { type: "text/csv" })); expect(result.errors).toEqual([]); expect(result.rows[0]).toMatchObject({ candidateName: "Demo Person", designation: "Software Development Intern", sourceRow: 2 }); expect(result.hash).toMatch(/^[a-f0-9]{64}$/); });
  it("reports row-level date validation failures", async () => { const invalid = csv.replace("2026-03-31", "2025-03-31"); const result = await parseBulkFile(new File([invalid], "invalid.csv", { type: "text/csv" })); expect(result.rows).toEqual([]); expect(result.errors[0]?.row).toBe(2); });
  it("parses XLSX rows with the same schema", async () => { const workbook = new ExcelJS.Workbook(); const sheet = workbook.addWorksheet("Certificates"); sheet.addRow(["candidate_name", "candidate_email", "designation", "department", "internship_start", "internship_end", "issue_date", "project_name"]); sheet.addRow(["Demo Person", "demo@example.com", "Data Science Intern", "Data", "2026-01-01", "2026-02-28", "2026-03-03", "Forecasting"]); const bytes = await workbook.xlsx.writeBuffer(); const result = await parseBulkFile(new File([bytes as BlobPart], "batch.xlsx", { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" })); expect(result.errors).toEqual([]); expect(result.rows[0]?.designation).toBe("Data Science Intern"); });
});
