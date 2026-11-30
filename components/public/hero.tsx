"use client";

import { Database, ShieldCheck } from "lucide-react";
import { motion } from "motion/react";

export function Hero() {
  return <section className="hero-grid border-b border-[#dfe5ee] bg-white py-14 md:py-20"><motion.div className="container-page text-center" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: "easeOut" }}><div className="mx-auto inline-flex items-center gap-2 rounded-full border border-[#cbdcff] bg-[#f3f7ff] px-3 py-1.5 text-sm font-semibold text-[#155eef]"><ShieldCheck size={16} />Secure record lookup</div><h1 className="text-balance mx-auto mt-6 max-w-3xl text-4xl font-bold tracking-[-0.035em] text-[#0b1f3a] sm:text-5xl md:text-6xl">Verify Your Internship Certificate</h1><p className="text-balance mx-auto mt-5 max-w-2xl text-lg leading-8 text-[#5c6980]">Securely authenticate internship certificates through a unique Certificate ID or QR code.</p><p className="mx-auto mt-5 flex max-w-xl items-center justify-center gap-2 text-sm text-[#5c6980]"><Database size={16} className="text-[#155eef]" />Results are retrieved from the authoritative certificate record.</p></motion.div></section>;
}
