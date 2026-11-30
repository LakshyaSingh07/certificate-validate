"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Search, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function VerifyIdForm() {
  const router = useRouter();
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  function submit(event: React.FormEvent) {
    event.preventDefault();
    const id = value.trim().toUpperCase();
    if (!/^[A-Z0-9-]{8,40}$/.test(id)) { setError("Enter a valid Certificate ID using letters, numbers and hyphens."); return; }
    setBusy(true); setError(""); router.push(`/verify/${encodeURIComponent(id)}`);
  }
  return <form onSubmit={submit} noValidate className="mt-6"><label htmlFor="certificate-id" className="mb-2 block text-sm font-semibold text-[#263652]">Certificate ID</label><Input id="certificate-id" value={value} onChange={(event) => setValue(event.target.value)} placeholder="BT-DEMO-2026-8K4M-7X2P-9R5D" autoComplete="off" aria-describedby="certificate-id-help certificate-id-error" aria-invalid={Boolean(error)} /><p id="certificate-id-help" className="mt-2 text-sm text-[#637087]">Enter the complete ID exactly as shown on the certificate.</p>{error && <p id="certificate-id-error" role="alert" className="mt-2 text-sm font-medium text-[#b42318]">{error}</p>}<Button className="mt-5 w-full" type="submit" disabled={busy}>{busy ? <LoaderCircle className="animate-spin" size={18} /> : <Search size={18} />}{busy ? "Checking record…" : "Verify certificate"}</Button></form>;
}
