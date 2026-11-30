import Link from "next/link";
import { Download, FilePlus2 } from "lucide-react";
import { PageHeader } from "@/components/admin/page-header";
import { listCertificates } from "@/lib/certificates/repository";
import { formatDate } from "@/lib/utils";
import { createReplacementAction, resendCertificateAction, revokeCertificateAction } from "@/app/admin/actions";

export default async function CertificatesPage({ searchParams }: { searchParams: Promise<{ q?: string; status?: string }> }) {
  const params = await searchParams;
  const q = params.q?.trim().toLowerCase() ?? "";
  const status = params.status ?? "";
  const records = (await listCertificates()).filter((record) =>
    (!q || record.candidateName.toLowerCase().includes(q) || record.certificateId.toLowerCase().includes(q)) &&
    (!status || record.status === status),
  );
  return <>
    <PageHeader title="Certificates" description="Search, filter and manage the full certificate lifecycle." action={<Link href="/admin/issue" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#155eef] px-5 text-sm font-semibold text-white"><FilePlus2 size={18} />Issue certificate</Link>} />
    <form className="surface mt-7 grid gap-3 p-4 sm:grid-cols-[1fr_180px_auto]"><input name="q" defaultValue={params.q} placeholder="Search by candidate or Certificate ID" className="min-h-11 rounded-lg border border-[#cfd8e6] px-3" /><select name="status" defaultValue={status} className="min-h-11 rounded-lg border border-[#cfd8e6] bg-white px-3"><option value="">All statuses</option><option value="active">Active</option><option value="draft">Draft</option><option value="revoked">Revoked</option></select><button className="min-h-11 rounded-lg bg-[#263652] px-5 text-sm font-semibold text-white">Apply filters</button></form>
    <div className="surface mt-5 overflow-x-auto"><table className="w-full min-w-[1100px] text-left"><thead className="border-b border-[#dfe5ee] bg-[#f7f9fc] text-sm text-[#5c6980]"><tr>{["Certificate ID", "Candidate", "Designation", "Issue date", "Status", "Delivery", "Actions"].map((heading) => <th className="px-5 py-4 font-semibold" key={heading}>{heading}</th>)}</tr></thead><tbody className="divide-y divide-[#e4e9f0]">{records.map((record) => <tr key={record.id}><td className="px-5 py-4 font-mono text-sm font-semibold text-[#263652]">{record.certificateId}</td><td className="px-5 py-4 font-medium">{record.candidateName}</td><td className="px-5 py-4 text-sm text-[#5c6980]">{record.designation}</td><td className="px-5 py-4 text-sm text-[#5c6980]">{formatDate(record.issueDate)}</td><td className="px-5 py-4"><Status status={record.status} /></td><td className="px-5 py-4 text-sm text-[#5c6980]">{record.deliveryStatus.replace("_", " ")}</td><td className="px-5 py-4"><div className="flex items-center gap-2"><Link href={`/api/admin/certificates/${record.id}/pdf`} className="grid size-9 place-items-center rounded-lg border border-[#cfd8e6]" aria-label={`Download ${record.certificateId}`}><Download size={16} /></Link>{record.status === "active" && <><ActionForm action={resendCertificateAction} id={record.id} label="Email" /><ActionForm action={createReplacementAction} id={record.id} label="Replace" /><ActionForm action={revokeCertificateAction} id={record.id} label="Revoke" danger /></>}</div></td></tr>)}{records.length === 0 && <tr><td colSpan={7} className="px-5 py-14 text-center text-[#6c7890]">No certificates match these filters.</td></tr>}</tbody></table></div>
    <div className="mt-4 flex items-center justify-between text-sm text-[#6c7890]"><p>{records.length} record{records.length === 1 ? "" : "s"}</p><a href="/api/admin/certificates/export" className="font-semibold text-[#155eef]">Export CSV</a></div>
  </>;
}

function ActionForm({ action, id, label, danger = false }: { action: (formData: FormData) => Promise<void>; id: string; label: string; danger?: boolean }) {
  return <form action={action}><input type="hidden" name="id" value={id} /><button className={`min-h-9 rounded-lg border px-3 text-sm font-semibold ${danger ? "border-[#f3c7c2] text-[#b42318]" : "border-[#cfd8e6]"}`}>{label}</button></form>;
}
function Status({ status }: { status: "draft" | "active" | "revoked" }) { const styles = status === "active" ? "bg-[#e9f8ef] text-[#137333]" : status === "revoked" ? "bg-[#fdeceb] text-[#b42318]" : "bg-[#eef2f6] text-[#445069]"; return <span className={`rounded-full px-2.5 py-1 text-xs font-bold capitalize ${styles}`}>{status}</span>; }
