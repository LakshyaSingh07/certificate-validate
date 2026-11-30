"use client";

import { useActionState } from "react";
import { resetPasswordAction, type FormState } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const initial: FormState = { ok: false, message: "" };
export function ResetForm() { const [state, action, pending] = useActionState(resetPasswordAction, initial); return <form action={action} className="mt-6 space-y-4"><div><label htmlFor="email" className="mb-2 block text-sm font-semibold">Authorized email</label><Input id="email" name="email" type="email" required /></div>{state.message && <p className="rounded-lg bg-[#e9f8ef] p-3 text-sm text-[#137333]">{state.message}</p>}<Button className="w-full" type="submit" disabled={pending}>{pending ? "Requesting…" : "Request reset link"}</Button></form>; }
