import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export const controlClass = "h-10 w-full rounded-md border border-border bg-card px-3 text-sm";

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input className={cn(controlClass, className)} {...props} />;
}
