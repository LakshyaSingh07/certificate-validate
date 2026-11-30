import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { LoginForm } from "@/components/admin/login-form";
import { hasSupabaseConfig } from "@/lib/env";

export const metadata: Metadata = { title: "HR administrator login", robots: { index: false, follow: false } };
export default function AdminLoginPage() { return <main className="grid min-h-[calc(100vh-36px)] place-items-center bg-[#f3f6fb] p-5"><div className="surface shadow-soft w-full max-w-md p-7 sm:p-9"><Link href="/" className="inline-flex items-center gap-2 font-bold text-[#0b1f3a]"><span className="grid size-9 place-items-center rounded-lg bg-[#155eef] text-white"><ShieldCheck size={20} /></span>BLUETHINK <span className="text-[#155eef]">VERIFY</span></Link><h1 className="mt-8 text-3xl font-bold tracking-tight text-[#0b1f3a]">HR administration</h1><p className="mt-2 leading-7 text-[#5c6980]">Restricted to the specifically authorized HR administrator.</p>{!hasSupabaseConfig() && <p className="mt-5 rounded-xl border border-[#f1ddae] bg-[#fff6df] p-4 text-sm leading-6 text-[#6d4d0a]">Connected authentication is not configured. Add Supabase environment variables and provision the authorized account to sign in.</p>}<LoginForm /><div className="mt-5 flex justify-between text-sm"><Link className="text-[#155eef] hover:underline" href="/admin/forgot-password">Forgot password?</Link><Link className="text-[#5c6980] hover:underline" href="/">Public site</Link></div></div></main>; }
