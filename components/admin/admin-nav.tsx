"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, FilePlus2, FileText, LayoutDashboard, LogOut, Menu, Settings, Upload, UsersRound, X } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { logoutAction } from "@/app/admin/actions";

const items = [["Overview", "/admin", LayoutDashboard], ["Certificates", "/admin/certificates", FileText], ["Issue Certificate", "/admin/issue", FilePlus2], ["Upload Certificate", "/admin/upload", Upload], ["Bulk Issuance", "/admin/bulk", UsersRound], ["Verification Logs", "/admin/logs", BarChart3], ["Settings", "/admin/settings", Settings]] as const;
export function AdminNav() {
  const path = usePathname(); const [open, setOpen] = useState(false);
  const content = <><div className="flex items-center justify-between px-4 py-5"><Link href="/admin" className="font-bold tracking-tight">BLUETHINK <span className="text-[#8eb5ff]">VERIFY</span></Link><button onClick={() => setOpen(false)} className="md:hidden" aria-label="Close navigation"><X /></button></div><nav aria-label="Admin navigation" className="grid gap-1 px-3">{items.map(([label, href, Icon]) => <Link key={href} href={href} onClick={() => setOpen(false)} className={cn("flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium text-[#c7d1e2] hover:bg-white/10 hover:text-white", path === href && "bg-white/12 text-white")}><Icon size={18} />{label}</Link>)}</nav><form action={logoutAction} className="mt-auto p-3"><button className="flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-sm font-medium text-[#c7d1e2] hover:bg-white/10 hover:text-white"><LogOut size={18} />Logout</button></form></>;
  return <><button onClick={() => setOpen(true)} className="fixed top-13 left-4 z-40 grid size-11 place-items-center rounded-lg bg-[#0b1f3a] text-white shadow md:hidden" aria-label="Open admin navigation"><Menu /></button><aside className="fixed inset-y-0 left-0 z-50 hidden w-64 flex-col bg-[#0b1f3a] text-white md:flex">{content}</aside>{open && <aside className="fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-[#0b1f3a] text-white shadow-xl md:hidden">{content}</aside>}</>;
}
