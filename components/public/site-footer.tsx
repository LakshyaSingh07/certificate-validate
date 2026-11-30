import Link from "next/link";
import { branding } from "@/config/branding";
import { application } from "@/config/application";

export function SiteFooter() {
  return (
    <footer className="border-t border-[#dfe5ee] bg-white py-12">
      <div className="container-page grid gap-8 md:grid-cols-[1.5fr_1fr_1fr]">
        <div><p className="font-bold text-[#0b1f3a]">BLUETHINK <span className="text-[#155eef]">VERIFY</span></p><p className="mt-3 max-w-sm text-sm leading-6 text-[#5c6980]">A secure certificate verification prototype for {branding.companyName}. {branding.location}.</p>{application.demoMode && <p className="mt-3 text-sm font-medium text-[#9a6700]">{application.prototypeNotice}</p>}</div>
        <div><p className="text-sm font-semibold text-[#0b1f3a]">Information</p><div className="mt-3 grid gap-2 text-sm text-[#5c6980]"><Link href="/privacy">Privacy policy</Link><Link href="/terms">Terms of use</Link><Link href="/help">Help and support</Link><a href={branding.website} rel="noreferrer" target="_blank">Company website</a></div></div>
        <div><p className="text-sm font-semibold text-[#0b1f3a]">Administration</p><div className="mt-3 grid gap-2 text-sm text-[#5c6980]"><Link href="/admin/login">HR administrator login</Link><p>© {new Date().getFullYear()} Bluethink Verify</p></div></div>
      </div>
    </footer>
  );
}
