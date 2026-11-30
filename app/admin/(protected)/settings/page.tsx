import { CheckCircle2, CircleAlert } from "lucide-react";
import { PageHeader } from "@/components/admin/page-header";
import { branding } from "@/config/branding";
import { application } from "@/config/application";
import { hasSupabaseConfig } from "@/lib/env";

export default function SettingsPage() {
  const checks = [["Supabase", hasSupabaseConfig(), "Database, authentication and private storage"], ["Authorized administrator", Boolean(process.env.AUTHORIZED_ADMIN_EMAIL), "Exact email allowlist plus database profile"], ["Email delivery", process.env.EMAIL_ENABLED === "true" && Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM), "Optional; disabled safely by default"], ["Demonstration mode", application.demoMode, "Prototype disclosure and BT-DEMO identifiers"]] as const;
  return <><PageHeader title="Settings and readiness" description="Configuration is controlled by deployment environment variables to keep secrets outside the application." /><div className="surface mt-7 divide-y divide-[#e4e9f0]">{checks.map(([label, ready, copy]) => <div className="flex items-start gap-4 p-5" key={label}>{ready ? <CheckCircle2 className="mt-0.5 shrink-0 text-[#137333]" /> : <CircleAlert className="mt-0.5 shrink-0 text-[#b26a00]" />}<div><p className="font-semibold text-[#263652]">{label}</p><p className="mt-1 text-sm text-[#6c7890]">{copy}</p></div><span className={`ml-auto rounded-full px-2.5 py-1 text-xs font-bold ${ready ? "bg-[#e9f8ef] text-[#137333]" : "bg-[#fff6df] text-[#8a5a00]"}`}>{ready ? "Configured" : "Required"}</span></div>)}</div><section className="surface mt-6 p-6"><h2 className="text-xl font-bold text-[#0b1f3a]">Branding status</h2><p className="mt-3 leading-7 text-[#5c6980]">{branding.researchNote}</p><p className="mt-3 text-sm font-semibold text-[#9a6700]">Official mode must not be enabled until company adoption, branding and signatory authority are approved.</p></section></>;
}
