"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export function UpdatePasswordForm() {
  const router = useRouter(); const [message, setMessage] = useState(""); const [busy, setBusy] = useState(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setMessage(""); const data = new FormData(event.currentTarget); const password = String(data.get("password") ?? ""); const confirm = String(data.get("confirm") ?? "");
    if (password.length < 12 || password !== confirm) { setMessage("Use at least 12 characters and enter the same password twice."); setBusy(false); return; }
    try { const supabase = createSupabaseBrowserClient(); const { error } = await supabase.auth.updateUser({ password }); if (error) throw error; setMessage("Password updated. Redirecting to administration…"); router.replace("/admin"); }
    catch { setMessage("The reset link is invalid, expired, or Supabase is not configured."); }
    setBusy(false);
  }
  return <form onSubmit={(event) => void submit(event)} className="mt-6 space-y-4"><div><label htmlFor="password" className="mb-2 block text-sm font-semibold">New password</label><Input id="password" name="password" type="password" minLength={12} autoComplete="new-password" required /></div><div><label htmlFor="confirm" className="mb-2 block text-sm font-semibold">Confirm new password</label><Input id="confirm" name="confirm" type="password" minLength={12} autoComplete="new-password" required /></div>{message && <p role="status" className="rounded-lg bg-[#eef2f6] p-3 text-sm">{message}</p>}<Button className="w-full" type="submit" disabled={busy}>{busy ? "Updating…" : "Update password"}</Button></form>;
}
