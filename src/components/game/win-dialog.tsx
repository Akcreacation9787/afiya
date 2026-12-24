"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Clock, Copy, Gift, MapPin, Phone, X } from "lucide-react";
import { toast } from "sonner";
import { BRAND } from "@/lib/brand";
import { formatDateTime } from "@/lib/format";
import type { SpinCoupon, SpinResult } from "@/lib/game-types";
import { getPrizeImage } from "@/lib/prizes";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

type WinDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  result: SpinResult | null;
};

const STATUS_COPY: Record<SpinCoupon["status"], { label: string; className: string; note: string }> = {
  active: {
    label: "ACTIVE",
    className: "bg-forest-100 text-forest-800 border-forest-300/60",
    note: "Show this code at our store counter to collect your reward.",
  },
  redeemed: {
    label: "REDEEMED",
    className: "bg-muted text-muted-foreground border-border",
    note: "This reward has already been collected.",
  },
  expired: {
    label: "EXPIRED",
    className: "bg-spice-50 text-spice-700 border-spice-200",
    note: "This coupon has crossed its last valid date.",
  },
};

async function copyText(value: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {
    // fall through to the legacy copy path
  }
  try {
    const area = document.createElement("textarea");
    area.value = value;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const copied = document.execCommand("copy");
    document.body.removeChild(area);
    return copied;
  } catch {
    return false;
  }
}

export function WinDialog({ open, onOpenChange, result }: WinDialogProps) {
  const [copied, setCopied] = useState(false);
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (resetTimer.current) clearTimeout(resetTimer.current);
    };
  }, []);

  // Confetti only for a fresh winning spin.
  useEffect(() => {
    if (!open || !result || !result.isWin || result.alreadyPlayed) return;
    if (result.coupon?.status !== "active") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let cancelled = false;
    const timers: ReturnType<typeof setTimeout>[] = [];

    import("canvas-confetti").then(({ default: confetti }) => {
      if (cancelled) return;
      const colors = ["#E8B13A", "#D62828", "#FFF8E8", "#1F6F43", "#F6D77A"];

      confetti({
        particleCount: 110,
        spread: 78,
        startVelocity: 46,
        origin: { x: 0.5, y: 0.55 },
        colors,
        zIndex: 120,
        disableForReducedMotion: true,
      });

      timers.push(
        setTimeout(() => {
          if (!cancelled) {
            confetti({ particleCount: 55, angle: 60, spread: 62, origin: { x: 0, y: 0.72 }, colors, zIndex: 120 });
          }
        }, 220),
      );
      timers.push(
        setTimeout(() => {
          if (!cancelled) {
            confetti({ particleCount: 55, angle: 120, spread: 62, origin: { x: 1, y: 0.72 }, colors, zIndex: 120 });
          }
        }, 380),
      );
      timers.push(
        setTimeout(() => {
          if (!cancelled) {
            confetti({ particleCount: 70, spread: 100, startVelocity: 32, scalar: 0.9, origin: { x: 0.5, y: 0.35 }, colors, zIndex: 120 });
          }
        }, 780),
      );
    });

    return () => {
      cancelled = true;
      timers.forEach((timer) => clearTimeout(timer));
    };
  }, [open, result]);

  if (!result) return null;

  const { prize, coupon, alreadyPlayed } = result;
  const offerImage = getPrizeImage(prize.prizeKey);
  const isWin = result.isWin && Boolean(coupon);
  const couponStatus = coupon ? STATUS_COPY[coupon.status] : null;

  const handleCopy = async () => {
    if (!coupon) return;
    const copiedOk = await copyText(coupon.code);
    if (copiedOk) {
      setCopied(true);
      toast.success("Coupon code copied!");
      if (resetTimer.current) clearTimeout(resetTimer.current);
      resetTimer.current = setTimeout(() => setCopied(false), 2200);
    } else {
      toast.error("Could not copy automatically. Select the code and copy it.");
    }
  };

  let kicker = "Better luck next time";
  let title = "No prize this time";
  let tamilLine = "அடுத்த முறை நிச்சயம்!";
  if (isWin) {
    kicker = alreadyPlayed ? "Your spin is already used" : "Congratulations, you won!";
    if (coupon?.status === "redeemed") {
      title = "Reward already redeemed";
      tamilLine = "இந்த பரிசு ஏற்கனவே பெறப்பட்டது.";
    } else if (coupon?.status === "expired") {
      title = "This coupon has expired";
      tamilLine = "இந்த கூப்பனின் காலம் முடிந்துவிட்டது.";
    } else {
      title = alreadyPlayed ? "Your reward is waiting" : `You won ${prize.name}!`;
      tamilLine = alreadyPlayed ? "உங்கள் பரிசு காத்திருக்கிறது!" : "வாழ்த்துக்கள்!";
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="max-h-[92vh] max-w-[26.5rem] gap-0 overflow-y-auto border-0 bg-transparent p-0 shadow-none sm:max-w-[28rem]"
      >
        <div className="relative overflow-hidden rounded-[2rem] bg-cream-50 shadow-2xl ring-1 ring-gold-400/60">
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            aria-label="Close result"
            className="absolute top-4 right-4 z-20 grid size-9 cursor-pointer place-items-center rounded-full bg-forest-950/25 text-cream-50 backdrop-blur-sm transition hover:bg-forest-950/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-300"
          >
            <X className="size-4" />
          </button>

          {/* celebration header */}
          <div
            className={cn(
              "relative overflow-hidden px-5 pt-7 pb-14 text-center text-cream-50",
              isWin
                ? "bg-gradient-to-br from-forest-700 via-forest-900 to-forest-950"
                : "bg-gradient-to-br from-forest-800 via-forest-900 to-forest-950",
            )}
          >
            <div className="bg-rangoli pointer-events-none absolute inset-0 opacity-70" aria-hidden="true" />
            {isWin && (
              <>
                <div className="pointer-events-none absolute -top-20 -left-16 size-56 rounded-full bg-gold-400/25 blur-2xl" aria-hidden="true" />
                <div className="pointer-events-none absolute -right-16 -bottom-24 size-56 rounded-full bg-spice-500/30 blur-2xl" aria-hidden="true" />
              </>
            )}

            {offerImage ? (
              <div className="relative mx-auto mb-4 w-full max-w-[16.5rem]">
                {isWin && (
                  <span className="animate-pulse-ring pointer-events-none absolute -inset-1 rounded-2xl bg-gold-300/35" aria-hidden="true" />
                )}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={offerImage}
                  alt={prize.name}
                  className="relative mx-auto max-h-72 w-full rounded-2xl bg-forest-950/40 object-contain shadow-[0_14px_30px_rgba(0,0,0,0.4)] ring-2 ring-gold-400/80"
                />
              </div>
            ) : (
              <div className="relative mx-auto mb-4 w-fit">
                {isWin && (
                  <span className="animate-pulse-ring absolute inset-0 rounded-full bg-gold-300/60" aria-hidden="true" />
                )}
                <div
                  className={cn(
                    "relative grid size-24 place-items-center overflow-hidden rounded-full text-5xl shadow-[0_14px_30px_rgba(0,0,0,0.3)] ring-4",
                    isWin
                      ? "bg-gradient-to-b from-cream-50 to-gold-200 ring-gold-400"
                      : "bg-cream-50/10 ring-cream-50/20",
                  )}
                >
                  <span aria-hidden="true">{prize.icon}</span>
                </div>
              </div>
            )}

            <p className="relative text-[11px] font-extrabold tracking-[0.24em] text-gold-300 uppercase">{kicker}</p>
            <DialogTitle className="relative mt-2 font-display text-[1.75rem] leading-[1.1] font-black text-cream-50 sm:text-[2rem]">
              {title}
            </DialogTitle>
            {offerImage && (
              <p className="relative mx-auto mt-1.5 max-w-xs text-xs leading-relaxed font-medium text-cream-100/80">
                {prize.description}
              </p>
            )}
            <p className="font-tamil relative mt-2 text-sm font-semibold text-gold-200 sm:text-base">{tamilLine}</p>
            <DialogDescription className="sr-only">
              {isWin
                ? `Spin result: ${prize.name}. ${coupon ? `Coupon code ${coupon.code}, status ${coupon.status}.` : ""}`
                : "No prize was won on this spin."}
            </DialogDescription>
          </div>

          {/* ticket body */}
          <div className="relative -mt-10 px-5 pb-5 sm:px-6 sm:pb-6">
            {isWin && coupon ? (
              <div className="animate-coupon-pop relative rounded-2xl border-2 border-dashed border-forest-700/30 bg-white px-4 py-4 text-center shadow-[0_12px_30px_rgba(11,50,36,0.12)]">
                <span className="absolute top-1/2 -left-3 size-6 -translate-y-1/2 rounded-full bg-cream-50 ring-1 ring-forest-700/10" aria-hidden="true" />
                <span className="absolute top-1/2 -right-3 size-6 -translate-y-1/2 rounded-full bg-cream-50 ring-1 ring-forest-700/10" aria-hidden="true" />

                <p className="text-[10px] font-extrabold tracking-[0.26em] text-muted-foreground uppercase">
                  Your reward coupon
                </p>
                <div className="mt-2 flex items-center justify-center gap-1.5">
                  <span className="font-mono text-[1.55rem] font-black tracking-[0.08em] text-forest-900 sm:text-[1.8rem]">
                    {coupon.code}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopy}
                    aria-label="Copy coupon code"
                    className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-full text-forest-700 transition hover:bg-forest-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
                  >
                    {copied ? <Check className="size-4 text-forest-600" /> : <Copy className="size-4" />}
                  </button>
                </div>
                <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
                  {couponStatus && (
                    <span className={cn("rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold tracking-[0.12em]", couponStatus.className)}>
                      {couponStatus.label}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-muted-foreground">
                    <Clock className="size-3" aria-hidden="true" />
                    Valid till {formatDateTime(coupon.expiresAt)}
                  </span>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-forest-700/15 bg-white px-4 py-4 text-center shadow-[0_12px_30px_rgba(11,50,36,0.1)]">
                <span className="mx-auto mb-2 grid size-9 place-items-center rounded-full bg-cream-200 text-forest-700">
                  <Gift className="size-4" aria-hidden="true" />
                </span>
                <p className="text-sm font-bold text-forest-900">
                  {alreadyPlayed ? "This mobile number has already used its spin." : "No coupon was generated for this spin."}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  {alreadyPlayed
                    ? "One customer gets one spin only. Visit the store for fresh & tasty snacks."
                    : "Visit Aafiya Snacks for fresh snacks and a little surprise on your next visit."}
                </p>
              </div>
            )}

            {isWin && coupon && coupon.status === "active" && (
              <div className="mt-4 rounded-2xl bg-cream-100 p-4 text-left ring-1 ring-gold-500/20">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full bg-forest-700 text-cream-50">
                    <MapPin className="size-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold tracking-[0.12em] text-forest-800 uppercase">How to redeem</p>
                    <p className="mt-1 text-sm leading-snug font-bold text-forest-950">
                      Visit {BRAND.name}, {BRAND.addressLine1}
                    </p>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      {BRAND.addressLine2}. Show this coupon code to our staff. They will verify it and hand over your reward.
                    </p>
                    <p className="mt-1.5 text-[11px] font-semibold text-spice-700">
                      One-time use only. Expired or redeemed codes cannot be used again.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {isWin && coupon && coupon.status !== "active" && (
              <div className="mt-4 rounded-2xl bg-cream-100 p-4 text-center text-xs leading-relaxed font-semibold text-muted-foreground ring-1 ring-gold-500/20">
                {couponStatus?.note}
                {coupon.redeemedAt ? ` Redeemed on ${formatDateTime(coupon.redeemedAt)}.` : null}
                {coupon.status === "expired" ? ` Expired on ${formatDateTime(coupon.expiresAt)}.` : null}
              </div>
            )}

            <div className="mt-4 flex flex-col gap-2">
              {isWin && coupon && coupon.status === "active" && (
                <Button type="button" variant="gold" size="lg" onClick={handleCopy} className="h-12 w-full text-base">
                  {copied ? <Check className="size-5" /> : <Copy className="size-5" />}
                  {copied ? "Coupon copied!" : "Copy coupon code"}
                </Button>
              )}
              {isWin && coupon && coupon.status === "active" ? (
                <div className="grid grid-cols-2 gap-2">
                  <Button asChild variant="outline" className="h-11 w-full">
                    <a href={BRAND.mapUrl} target="_blank" rel="noopener noreferrer">
                      <MapPin className="size-4" /> Directions
                    </a>
                  </Button>
                  <Button asChild variant="outline" className="h-11 w-full">
                    <a href={BRAND.phoneHref}>
                      <Phone className="size-4" /> Call store
                    </a>
                  </Button>
                </div>
              ) : (
                <Button asChild variant="gold" size="lg" className="h-12 w-full text-base">
                  <a href={BRAND.mapUrl} target="_blank" rel="noopener noreferrer">
                    <MapPin className="size-5" /> Visit our store
                  </a>
                </Button>
              )}
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                className="cursor-pointer py-1.5 text-xs font-bold text-muted-foreground transition hover:text-forest-800"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
