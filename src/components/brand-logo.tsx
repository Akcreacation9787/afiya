import Link from "next/link";
import { cn } from "@/lib/utils";

type BrandLogoProps = {
  variant?: "light" | "dark";
  href?: string;
  compact?: boolean;
  className?: string;
};

export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "relative grid size-11 shrink-0 place-items-center rounded-full bg-gradient-to-b from-forest-700 to-forest-950 shadow-[0_4px_14px_rgba(6,31,22,0.35)] ring-2 ring-gold-400 ring-offset-2 ring-offset-transparent",
        className,
      )}
    >
      <svg viewBox="0 0 64 64" className="size-9" aria-hidden="true">
        <defs>
          <linearGradient id="aafiya-bowl" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fae3a0" />
            <stop offset="55%" stopColor="#eebc45" />
            <stop offset="100%" stopColor="#c4861a" />
          </linearGradient>
        </defs>
        {/* leaf */}
        <path d="M31.5 24c.4-6.5 5.4-10.7 12-10.8-.5 6.3-5 10.6-12 10.8Z" fill="#7fbc9b" />
        <path d="M31.5 24c2.5-3.7 6-6.4 10.4-8" stroke="#0b3224" strokeWidth="1.4" strokeLinecap="round" fill="none" />
        {/* snack puffs */}
        <circle cx="23" cy="30" r="5.6" fill="#d62828" />
        <circle cx="32.5" cy="27" r="5.8" fill="#fff8e8" />
        <circle cx="42" cy="30" r="5.6" fill="#e76f00" />
        <circle cx="23" cy="30" r="1.4" fill="#fae3a0" />
        <circle cx="42" cy="30" r="1.4" fill="#fae3a0" />
        {/* bowl */}
        <path d="M14 36h36c0 9.2-8 16.5-18 16.5S14 45.2 14 36Z" fill="url(#aafiya-bowl)" />
        <path d="M14 36h36" stroke="#fff3c4" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M24 45.5c5 2.2 11 2.2 16 0" stroke="#9c6613" strokeWidth="1.6" strokeLinecap="round" fill="none" />
      </svg>
    </span>
  );
}

export function BrandLogo({ variant = "dark", href = "/", compact = false, className }: BrandLogoProps) {
  const primary = variant === "light" ? "text-cream-50" : "text-forest-900";
  const secondary = variant === "light" ? "text-gold-300" : "text-gold-600";

  const content = (
    <>
      <BrandMark />
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className={cn("font-display text-[1.7rem] font-black tracking-[-0.03em]", primary)}>
            Aafiya
          </span>
          <span className={cn("mt-1 pl-0.5 text-[0.6rem] font-extrabold tracking-[0.36em] uppercase", secondary)}>
            Snacks
          </span>
        </span>
      )}
    </>
  );

  if (href === "" || href === null) {
    return <span className={cn("inline-flex items-center gap-2.5", className)}>{content}</span>;
  }

  return (
    <Link href={href} className={cn("inline-flex items-center gap-2.5", className)} aria-label="Aafiya Snacks home">
      {content}
    </Link>
  );
}
