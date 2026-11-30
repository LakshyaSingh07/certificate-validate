"use client";

import Link from "next/link";
import { Check, Copy, Share2 } from "lucide-react";
import { useState } from "react";

export function ResultActions() {
  const [copied, setCopied] = useState(false);
  async function copy() { await navigator.clipboard.writeText(window.location.href); setCopied(true); setTimeout(() => setCopied(false), 1800); }
  async function share() { if (navigator.share) await navigator.share({ title: "Certificate verification", url: window.location.href }); else await copy(); }
  return <div className="mt-8 flex flex-col gap-3 sm:flex-row"><Link className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#155eef] px-5 text-sm font-semibold text-white hover:bg-[#1048be]" href="/#verify">Verify another certificate</Link><button onClick={() => void copy()} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#cfd8e6] bg-white px-5 text-sm font-semibold text-[#263652] hover:bg-[#f7f9fc]">{copied ? <Check size={17} /> : <Copy size={17} />}{copied ? "Copied" : "Copy verification link"}</button><button onClick={() => void share()} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#cfd8e6] bg-white px-5 text-sm font-semibold text-[#263652] hover:bg-[#f7f9fc]"><Share2 size={17} />Share link</button></div>;
}
