import { AdminNav } from "@/components/admin/admin-nav";
import { requireAdmin } from "@/lib/auth/admin";

export const dynamic = "force-dynamic";
export default async function AdminLayout({ children }: { children: React.ReactNode }) { await requireAdmin(); return <div className="min-h-screen bg-[#f3f6fb]"><AdminNav /><main className="px-4 py-8 sm:px-7 md:ml-64 lg:px-10">{children}</main></div>; }
