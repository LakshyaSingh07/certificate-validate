import type { InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn("min-h-12 w-full rounded-xl border border-[#cfd8e6] bg-white px-4 text-base text-[#14213d] placeholder:text-[#8290a7] hover:border-[#9eadc2] focus:border-[#155eef] focus:outline-none", className)} {...props} />;
}
