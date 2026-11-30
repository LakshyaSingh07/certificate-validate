"use client";

import Link from "next/link";
import { Menu, ShieldCheck, X } from "lucide-react";
import { useState } from "react";

const links = [
  ["Home", "/"],
  ["Verify Certificate", "/#verify"],
  ["How It Works", "/#how-it-works"],
  ["Help", "/help"],
] as const;

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-[#dfe5ee] bg-white/95 backdrop-blur">
      <div className="container-page flex h-18 items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 font-bold tracking-tight text-[#0b1f3a]" aria-label="Bluethink Verify home">
          <span className="grid size-9 place-items-center rounded-lg bg-[#155eef] text-white"><ShieldCheck size={21} /></span>
          <span className="text-lg">BLUETHINK <span className="font-medium text-[#155eef]">VERIFY</span></span>
        </Link>
        <nav aria-label="Primary" className="hidden items-center gap-7 md:flex">
          {links.map(([label, href]) => <Link className="text-sm font-medium text-[#445069] hover:text-[#155eef]" href={href} key={href}>{label}</Link>)}
        </nav>
        <button className="grid size-11 place-items-center rounded-lg border border-[#dfe5ee] md:hidden" onClick={() => setOpen((value) => !value)} aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open}>{open ? <X /> : <Menu />}</button>
      </div>
      {open && <nav aria-label="Mobile navigation" className="container-page grid gap-1 border-t border-[#edf0f5] py-3 md:hidden">{links.map(([label, href]) => <Link className="rounded-lg px-3 py-3 text-base font-medium hover:bg-[#eaf2ff]" href={href} key={href} onClick={() => setOpen(false)}>{label}</Link>)}</nav>}
    </header>
  );
}
