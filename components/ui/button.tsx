import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Button({ className, type = "button", ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type={type} className={cn("inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#155eef] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1048be] disabled:cursor-not-allowed disabled:opacity-55", className)} {...props} />;
}
