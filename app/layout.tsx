import type { Metadata } from "next";
import "./globals.css";
import { PrototypeBanner } from "@/components/shared/prototype-banner";

export const metadata: Metadata = {
  title: { default: "Bluethink Verify", template: "%s | Bluethink Verify" },
  description: "Securely authenticate internship certificates using a Certificate ID or QR code.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"),
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" data-scroll-behavior="smooth"><body><PrototypeBanner />{children}</body></html>;
}
