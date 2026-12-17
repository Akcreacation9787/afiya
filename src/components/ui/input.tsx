import * as React from "react";
import { cn } from "@/lib/utils";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "flex h-11 w-full min-w-0 rounded-xl border border-input bg-cream-50 px-3.5 py-2 text-base text-foreground shadow-xs transition-[color,box-shadow,border-color] outline-none placeholder:text-muted-foreground/70 focus-visible:border-gold-500 focus-visible:ring-[3px] focus-visible:ring-gold-400/30 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-spice-500 aria-invalid:ring-spice-500/20 md:text-sm",
        className,
      )}
      {...props}
    />
  );
}

export { Input };
