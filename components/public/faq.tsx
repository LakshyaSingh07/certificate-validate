import { ChevronDown } from "lucide-react";

const items = [
  ["Where can I find my Certificate ID?", "Look near the QR code or verification section of the internship certificate. It typically begins with BT-INT or BT-DEMO."],
  ["How do I scan my certificate QR code?", "Use your phone camera to open the encoded verification link, or use the camera and image upload tools on this page."],
  ["What does Certificate Verified mean?", "The displayed details match an active record in the certificate database at the time shown. Compare them with the presented certificate."],
  ["Why is my certificate not found?", "The ID may be mistyped, the record may still be a draft, or it may not exist. Recheck the ID before contacting authorized support."],
  ["What does a revoked certificate mean?", "The issuer's current records state that the certificate is no longer valid. Confidential internal reasons are not displayed publicly."],
  ["Can I download my certificate from this website?", "No. Original certificate files are private and are not available through public verification."],
  ["Who should I contact if details are incorrect?", "Contact the authorized Bluethink HR representative through an official company channel. This prototype does not publish unverified contact details."],
] as const;

export function Faq() { return <div className="mx-auto mt-8 max-w-3xl divide-y divide-[#dfe5ee] rounded-2xl border border-[#dfe5ee] bg-white px-5">{items.map(([question, answer]) => <details className="group py-1" key={question}><summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 font-semibold text-[#14213d]">{question}<ChevronDown className="shrink-0 transition group-open:rotate-180" size={20} /></summary><p className="pb-5 pr-9 text-base leading-7 text-[#5c6980]">{answer}</p></details>)}</div>; }
