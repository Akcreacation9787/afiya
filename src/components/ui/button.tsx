import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full text-sm font-bold whitespace-nowrap transition-all outline-none select-none focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground shadow-sm hover:bg-forest-800 active:scale-[0.98]",
        gold: "bg-gradient-to-b from-gold-300 to-gold-500 text-forest-950 shadow-[0_6px_0_#9c6613] hover:brightness-105 active:translate-y-[3px] active:shadow-[0_3px_0_#9c6613]",
        destructive:
          "bg-destructive text-destructive-foreground shadow-sm hover:bg-spice-700 active:scale-[0.98]",
        outline:
          "border border-border bg-card text-foreground shadow-xs hover:border-gold-500 hover:bg-accent active:scale-[0.98]",
        secondary: "bg-secondary text-secondary-foreground shadow-xs hover:bg-gold-300 active:scale-[0.98]",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "rounded-md text-primary underline-offset-4 hover:underline",
        success: "bg-forest-600 text-white shadow-sm hover:bg-forest-700 active:scale-[0.98]",
      },
      size: {
        default: "h-10 px-5 has-[>svg]:px-4",
        sm: "h-8 gap-1.5 px-3.5 text-xs has-[>svg]:px-3",
        lg: "h-12 px-7 text-base has-[>svg]:px-6",
        xl: "h-14 px-8 text-base has-[>svg]:px-7",
        icon: "size-10",
        "icon-sm": "size-8",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot : "button";
  return <Comp data-slot="button" className={cn(buttonVariants({ variant, size, className }))} {...props} />;
}

export { Button, buttonVariants };
