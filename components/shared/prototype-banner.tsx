import { application } from "@/config/application";

export function PrototypeBanner() {
  if (!application.demoMode) return null;
  return <div className="bg-[#0b1f3a] px-4 py-2 text-center text-sm font-medium text-white">{application.prototypeNotice}</div>;
}
