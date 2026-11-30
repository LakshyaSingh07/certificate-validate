"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Camera, ImageUp, LoaderCircle, Square } from "lucide-react";
import { Button } from "@/components/ui/button";

const readerId = "bluethink-qr-reader";

export function QrScanner() {
  const router = useRouter();
  const scanner = useRef<import("html5-qrcode").Html5Qrcode | null>(null);
  const processing = useRef(false);
  const [active, setActive] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  function handleDecoded(value: string) {
    if (processing.current) return;
    processing.current = true;
    try {
      const raw = value.trim();
      if (/^BT-(?:DEMO|INT)-\d{4}(?:-[A-Z2-9]{4}){3}$/i.test(raw)) {
        router.push(`/verify/${encodeURIComponent(raw.toUpperCase())}`); return;
      }
      const url = new URL(raw);
      const configured = new URL(process.env.NEXT_PUBLIC_APP_URL ?? window.location.origin);
      const match = url.pathname.match(/^\/verify\/qr\/([A-Za-z0-9_-]{8,128})$/);
      if ((url.origin === configured.origin || url.origin === window.location.origin) && match) {
        router.push(`/verify/qr/${encodeURIComponent(match[1])}`); return;
      }
      throw new Error("unsupported");
    } catch { processing.current = false; setBusy(false); setMessage("This QR code is not a recognized Bluethink verification code."); }
  }

  async function start() {
    setMessage(""); setBusy(true);
    if (!window.isSecureContext && location.hostname !== "localhost") { setMessage("Camera scanning requires HTTPS. You can upload a QR image instead."); setBusy(false); return; }
    try {
      const { Html5Qrcode } = await import("html5-qrcode");
      const instance = new Html5Qrcode(readerId, { verbose: false }); scanner.current = instance;
      await instance.start({ facingMode: "environment" }, { fps: 10, qrbox: { width: 220, height: 220 } }, handleDecoded, () => undefined);
      setActive(true);
    } catch { setMessage("Camera access was unavailable or denied. Check browser permissions or upload a QR image."); }
    setBusy(false);
  }
  async function stop() { if (scanner.current?.isScanning) await scanner.current.stop(); scanner.current?.clear(); scanner.current = null; setActive(false); }
  async function upload(file?: File) {
    if (!file) return;
    setMessage("");
    if (!(["image/png", "image/jpeg", "image/webp"].includes(file.type)) || file.size > 5 * 1024 * 1024) { setMessage("Choose a PNG, JPEG or WebP image no larger than 5 MB."); return; }
    setBusy(true);
    try { const { Html5Qrcode } = await import("html5-qrcode"); const instance = new Html5Qrcode(readerId); const decoded = await instance.scanFile(file, false); instance.clear(); handleDecoded(decoded); } catch { setMessage("No supported verification QR code was found in that image."); setBusy(false); }
  }
  useEffect(() => () => { if (scanner.current?.isScanning) void scanner.current.stop().finally(() => scanner.current?.clear()); }, []);

  return <div className="mt-6"><div id={readerId} className={`overflow-hidden rounded-xl border border-[#dfe5ee] bg-[#f7f9fc] ${active ? "min-h-64" : "hidden"}`} aria-label="QR scanner camera viewport" />{message && <p role="alert" className="mt-3 rounded-lg bg-[#fff4e5] p-3 text-sm text-[#7a4d00]">{message}</p>}<div className="mt-4 grid gap-3 sm:grid-cols-2">{active ? <Button onClick={() => void stop()} className="bg-[#27364f] hover:bg-[#17243a]"><Square size={17} />Stop scanner</Button> : <Button onClick={() => void start()} disabled={busy}>{busy ? <LoaderCircle className="animate-spin" size={17} /> : <Camera size={17} />}Use camera</Button>}<label className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#bfd0ec] bg-white px-4 py-2.5 text-sm font-semibold text-[#155eef] hover:bg-[#f4f8ff]"><ImageUp size={17} />Upload QR image<input className="sr-only" type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => void upload(event.target.files?.[0])} /></label></div><p className="mt-3 text-sm leading-5 text-[#637087]">Camera images are processed in your browser and are not recorded or uploaded.</p></div>;
}
