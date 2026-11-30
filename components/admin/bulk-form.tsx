"use client";

import { useActionState, useState } from "react";
import { FileSpreadsheet, Upload } from "lucide-react";
import { bulkIssueAction } from "@/app/admin/bulk/actions";
import type { FormState } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";

const initial: FormState = { ok: false, message: "" };
export function BulkForm() {
  const [state, action, pending] = useActionState(bulkIssueAction, initial); const [fileName, setFileName] = useState("");
  return <form action={action} className="surface mt-7 p-6"><label className="grid cursor-pointer place-items-center rounded-2xl border-2 border-dashed border-[#b9c7da] bg-[#f8faff] p-8 text-center"><FileSpreadsheet className="text-[#155eef]" size={36} /><span className="mt-4 font-semibold">{fileName || "Choose CSV or XLSX file"}</span><span className="mt-1 text-sm text-[#6c7890]">Up to 500 rows and 5 MB</span><input className="sr-only" type="file" name="file" accept=".csv,.xlsx,.xlsm,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" required onChange={(event) => setFileName(event.target.files?.[0]?.name ?? "")} /></label><div className="mt-5 rounded-xl border border-[#dfe5ee] p-4"><p className="font-semibold">Required columns</p><code className="mt-2 block overflow-x-auto text-sm text-[#5c6980]">candidate_name, designation, internship_start, internship_end, issue_date</code><p className="mt-3 text-sm text-[#6c7890]">Optional: candidate_email, department, project_name. Dates use YYYY-MM-DD.</p></div>{state.message && <p className={`mt-5 rounded-xl p-4 text-sm ${state.ok ? "bg-[#e9f8ef] text-[#137333]" : "bg-[#fdeceb] text-[#b42318]"}`}>{state.message}</p>}<Button className="mt-5" type="submit" disabled={pending}><Upload size={18} />{pending ? "Validating and issuing…" : "Validate and issue batch"}</Button></form>;
}
