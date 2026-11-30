import type { Metadata } from "next";
import Image from "next/image";
import QRCode from "qrcode";
import { application } from "@/config/application";

export const metadata: Metadata = { title: "Demonstration QR codes", robots: { index: false, follow: false } };
const examples = [["Active demonstration certificate", "demo-active-8k4m", "BT-DEMO-2026-8K4M-7X2P-9R5D"], ["Revoked demonstration certificate", "demo-revoked-4d8j", "BT-DEMO-2026-4D8J-6P2R-7M5X"]] as const;
export default async function DemoQrPage() {
  if (!application.demoMode) return <div className="container-page py-16"><h1 className="text-3xl font-bold">Demonstration assets are disabled.</h1></div>;
  const codes = await Promise.all(examples.map(async ([label, token, id]) => ({ label, id, url: `${application.appUrl.replace(/\/$/, "")}/verify/qr/${token}`, image: await QRCode.toDataURL(`${application.appUrl.replace(/\/$/, "")}/verify/qr/${token}`, { width: 420, margin: 2 }) })));
  return <section className="container-page py-14"><h1 className="text-4xl font-bold text-[#0b1f3a]">Demonstration QR codes</h1><p className="mt-3 max-w-2xl leading-7 text-[#5c6980]">Fictional assets for a controlled presentation. Each QR resolves through the same certificate record as its printed ID.</p><div className="mt-8 grid gap-6 sm:grid-cols-2">{codes.map((code) => <article className="surface p-6" key={code.id}><Image src={code.image} width={260} height={260} alt={`QR code for ${code.id}`} unoptimized /><h2 className="mt-4 text-lg font-bold">{code.label}</h2><p className="mt-2 font-mono text-sm">{code.id}</p><p className="mt-2 break-all text-sm text-[#637087]">{code.url}</p></article>)}</div></section>;
}
