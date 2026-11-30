"use client";

import { useActionState } from "react";
import { Save, Send } from "lucide-react";
import { issueCertificateAction, type FormState } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const initial: FormState = { ok: false, message: "" };
const fields = [
  ["candidateName", "Candidate full name", "text", true], ["candidateEmail", "Candidate email (optional)", "email", false],
  ["designation", "Internship designation", "text", true], ["department", "Department / domain", "text", false],
  ["internshipStart", "Internship start date", "date", true], ["internshipEnd", "Internship end date", "date", true],
  ["issueDate", "Certificate issue date", "date", true], ["projectName", "Project name (optional)", "text", false],
] as const;

export function IssueForm() {
  const [state, action, pending] = useActionState(issueCertificateAction, initial);
  return <form action={action} className="surface mt-8 p-6 sm:p-8"><div className="grid gap-5 sm:grid-cols-2">{fields.map(([name, label, type, required]) => <div key={name}><label htmlFor={name} className="mb-2 block text-sm font-semibold text-[#263652]">{label}</label><Input id={name} name={name} type={type} required={required} aria-invalid={Boolean(state.fieldErrors?.[name])} />{state.fieldErrors?.[name]?.map((message) => <p className="mt-1 text-sm text-[#b42318]" key={message}>{message}</p>)}</div>)}</div><div className="mt-5"><label htmlFor="internalNotes" className="mb-2 block text-sm font-semibold text-[#263652]">Internal notes (private)</label><textarea id="internalNotes" name="internalNotes" rows={4} className="w-full rounded-xl border border-[#cfd8e6] bg-white px-4 py-3 focus:border-[#155eef] focus:outline-none" maxLength={2000} /></div>{state.message && <p role="status" className={`mt-5 rounded-xl p-4 text-sm ${state.ok ? "bg-[#e9f8ef] text-[#137333]" : "bg-[#fdeceb] text-[#b42318]"}`}>{state.message}</p>}<div className="mt-6 flex flex-col gap-3 sm:flex-row"><Button type="submit" name="intent" value="issue" disabled={pending}><Send size={18} />{pending ? "Saving…" : "Issue certificate"}</Button><Button type="submit" name="intent" value="draft" disabled={pending} className="border border-[#cfd8e6] bg-white text-[#263652] hover:bg-[#f7f9fc]"><Save size={18} />Save as draft</Button></div></form>;
}
