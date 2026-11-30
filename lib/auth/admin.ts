import "server-only";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { hasSupabaseConfig } from "@/lib/env";

export async function getAuthorizedAdmin() {
  if (!hasSupabaseConfig()) return null;
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  const authorizedEmail = process.env.AUTHORIZED_ADMIN_EMAIL?.trim().toLowerCase();
  if (!user?.email || !authorizedEmail || user.email.toLowerCase() !== authorizedEmail) return null;
  return user;
}

export async function requireAdmin() {
  const user = await getAuthorizedAdmin();
  if (!user) redirect("/admin/login");
  return user;
}
