"use client";

import { useActionState } from "react";
import { LockKeyhole, LogIn } from "lucide-react";
import { loginAction, type FormState } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const initial: FormState = { ok: false, message: "" };
export function LoginForm() {
  const [state, action, pending] = useActionState(loginAction, initial);
  return <form action={action} className="mt-7 space-y-5"><div><label htmlFor="email" className="mb-2 block text-sm font-semibold">Authorized email</label><Input id="email" name="email" type="email" autoComplete="username" required /></div><div><label htmlFor="password" className="mb-2 block text-sm font-semibold">Password</label><Input id="password" name="password" type="password" autoComplete="current-password" required /></div>{state.message && <p role="alert" className={`rounded-lg p-3 text-sm ${state.ok ? "bg-[#e9f8ef] text-[#137333]" : "bg-[#fdeceb] text-[#b42318]"}`}>{state.message}</p>}<Button className="w-full" type="submit" disabled={pending}>{pending ? <LockKeyhole className="animate-pulse" size={18} /> : <LogIn size={18} />}{pending ? "Verifying…" : "Sign in securely"}</Button></form>;
}
