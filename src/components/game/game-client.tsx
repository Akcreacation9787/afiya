"use client";

import { useRef, useState, type FormEvent } from "react";
import { AlertCircle, Gift, Loader2, ShieldCheck, Sparkles } from "lucide-react";
import { normalizeIndianMobile } from "@/lib/format";
import type { PublicGameConfig, SpinApiResponse, SpinResult } from "@/lib/game-types";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SpinWheel } from "./spin-wheel";
import { WinDialog } from "./win-dialog";

type GameClientProps = {
  config: PublicGameConfig;
};

export function GameClient({ config }: GameClientProps) {
  const prizes = config.prizes;
  const canPlay = config.dbReady && config.gameEnabled && prizes.length >= 2;

  const [mobile, setMobile] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSpinning, setIsSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [result, setResult] = useState<SpinResult | null>(null);
  const [playedMobile, setPlayedMobile] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const pendingResultRef = useRef<SpinResult | null>(null);

  const normalizedInput = normalizeIndianMobile(mobile);
  const samePlayedMobile = Boolean(normalizedInput && playedMobile && normalizedInput === playedMobile && result);

  const handleMobileChange = (value: string) => {
    let digits = value.replace(/\D/g, "");
    if (digits.length > 10 && digits.startsWith("91")) digits = digits.slice(2);
    if (digits.length > 10 && digits.startsWith("0")) digits = digits.slice(1);
    setMobile(digits.slice(0, 10));
    if (error) setError(null);
  };

  const startSpinAnimation = (spinResult: SpinResult) => {
    const byId = prizes.findIndex((prize) => prize.id === spinResult.prize.id);
    const segmentIndex = byId >= 0 ? byId : ((spinResult.segmentIndex % prizes.length) + prizes.length) % prizes.length;
    const segmentAngle = 360 / prizes.length;

    pendingResultRef.current = spinResult;
    setResult(null);
    setDialogOpen(false);

    setRotation((previous) => {
      const currentMod = ((previous % 360) + 360) % 360;
      // At 0deg the pointer sits at the centre of segment 0. Segment i is at i*angle.
      const targetMod = (360 - ((segmentIndex * segmentAngle) % 360)) % 360;
      const delta = (targetMod - currentMod + 360) % 360;
      return previous + 6 * 360 + delta;
    });
    setIsSpinning(true);
  };

  const handleSpin = async () => {
    if (isLoading || isSpinning) return;

    if (samePlayedMobile) {
      setDialogOpen(true);
      return;
    }

    const normalized = normalizeIndianMobile(mobile);
    if (!normalized) {
      setError("Enter a valid 10-digit Indian mobile number (starting with 6, 7, 8 or 9).");
      inputRef.current?.focus();
      return;
    }
    if (!agreed) {
      setError("Please accept the game rules and prize redemption conditions to continue.");
      return;
    }
    if (!canPlay) {
      setError("The game is not available right now. Please try again shortly.");
      return;
    }

    setError(null);
    setIsLoading(true);

    try {
      const response = await fetch("/api/spin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({ mobile: normalized, acceptedRules: true }),
      });

      let data: SpinApiResponse | null = null;
      try {
        data = (await response.json()) as SpinApiResponse;
      } catch {
        data = null;
      }

      if (!response.ok || !data || !data.ok) {
        const message = data && !data.ok ? data.error : "Something went wrong. Please try again in a moment.";
        setError(message);
        setIsLoading(false);
        return;
      }

      const spinResult = data.result;
      setPlayedMobile(normalized);
      setIsLoading(false);

      if (spinResult.alreadyPlayed) {
        setResult(spinResult);
        setDialogOpen(true);
        return;
      }

      startSpinAnimation(spinResult);
    } catch {
      setError("Could not reach the game server. Check your connection and try again.");
      setIsLoading(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void handleSpin();
  };

  const handleSpinComplete = () => {
    if (!isSpinning) return;
    const pending = pendingResultRef.current;
    pendingResultRef.current = null;
    setIsSpinning(false);
    if (pending) {
      setResult(pending);
      setDialogOpen(true);
    }
  };

  const handleCheckbox = (checked: boolean | "indeterminate") => {
    setAgreed(checked === true);
    if (error && checked === true) setError(null);
  };

  const disabled = !canPlay || isLoading || isSpinning;
  const showAnotherNumberHint = Boolean(result && playedMobile && !samePlayedMobile && normalizedInput && normalizedInput.length === 10);

  return (
    <div id="play" className="relative scroll-mt-24">
      <div className="relative overflow-hidden rounded-[1.75rem] border border-gold-400/40 bg-gradient-to-b from-forest-800 via-forest-900 to-forest-950 p-4 shadow-[0_30px_70px_rgba(0,0,0,0.45)] sm:rounded-[2rem] sm:p-6">
        <div className="bg-rangoli pointer-events-none absolute inset-0 opacity-50" aria-hidden="true" />
        <div className="pointer-events-none absolute -top-24 -right-20 size-64 rounded-full bg-gold-500/15 blur-3xl" aria-hidden="true" />

        <div className="relative mb-1 flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-gold-400/30 bg-gold-400/10 px-3 py-1 text-[10px] font-extrabold tracking-[0.18em] text-gold-200 uppercase">
            <span className="relative flex size-1.5">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-gold-300 opacity-75" />
              <span className="relative inline-flex size-1.5 rounded-full bg-gold-300" />
            </span>
            Live game
          </span>
          <span className="text-[10px] font-bold tracking-[0.12em] text-cream-100/60 uppercase sm:text-[11px]">
            One mobile • One spin
          </span>
        </div>

        <SpinWheel
          prizes={prizes}
          rotation={rotation}
          isSpinning={isSpinning}
          disabled={!canPlay || isLoading}
          onSpin={() => void handleSpin()}
          onSpinComplete={handleSpinComplete}
        />

        {!canPlay && (
          <div className="relative mb-3 flex items-start gap-2.5 rounded-2xl border border-gold-400/30 bg-gold-400/10 px-3.5 py-3 text-xs leading-relaxed font-semibold text-gold-100 sm:text-sm">
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <span>
              {!config.dbReady
                ? "We’re warming up the wheel. Please refresh this page in a moment."
                : "The game is paused right now. Please check back soon for fresh offers."}
            </span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="relative mt-3 space-y-3.5" noValidate>
          <div className="space-y-2">
            <Label htmlFor="mobile" className="flex items-baseline justify-between text-cream-50">
              <span className="text-sm font-bold">Enter your mobile number</span>
              <span className="font-tamil text-[11px] font-medium text-gold-200/90">மொபைல் நம்பர்</span>
            </Label>
            <div
              className={cn(
                "flex items-center overflow-hidden rounded-2xl border bg-cream-50 shadow-inner transition focus-within:ring-[3px] focus-within:ring-gold-400/35",
                error && error.toLowerCase().includes("mobile")
                  ? "border-spice-400 ring-2 ring-spice-400/25"
                  : "border-gold-400/40 focus-within:border-gold-400",
              )}
            >
              <span className="flex h-13 shrink-0 items-center gap-1.5 border-r border-forest-900/10 bg-cream-200/70 px-3.5 text-sm font-extrabold text-forest-900 sm:px-4">
                <span aria-hidden="true">🇮🇳</span> +91
              </span>
              <Input
                id="mobile"
                ref={inputRef}
                name="mobile"
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                placeholder="98765 43210"
                value={mobile}
                onChange={(event) => handleMobileChange(event.target.value)}
                disabled={isSpinning}
                aria-invalid={Boolean(error && error.toLowerCase().includes("mobile"))}
                aria-describedby={error ? "game-error" : "mobile-help"}
                maxLength={14}
                className="h-13 rounded-none border-0 bg-transparent px-3.5 text-base font-bold tracking-[0.08em] text-forest-950 shadow-none placeholder:font-semibold placeholder:tracking-normal placeholder:text-forest-900/35 focus-visible:ring-0 sm:text-lg"
              />
            </div>
            <p id="mobile-help" className="text-[11px] leading-relaxed text-cream-100/65">
              10-digit Indian number. Used only to verify your one spin and reward.
            </p>
          </div>

          <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-cream-50/10 bg-cream-50/[0.04] px-3.5 py-3 text-xs leading-relaxed text-cream-100/85 transition hover:bg-cream-50/[0.07] sm:text-[13px]">
            <Checkbox
              checked={agreed}
              onCheckedChange={handleCheckbox}
              disabled={isSpinning}
              aria-label="Accept game rules and prize redemption conditions"
              className="mt-0.5 border-gold-300/50 bg-cream-50/10 data-[state=checked]:border-gold-300 data-[state=checked]:bg-gold-400 data-[state=checked]:text-forest-950"
            />
            <span>
              I accept the{" "}
              <a href="#terms" className="font-bold text-gold-300 underline decoration-gold-400/50 underline-offset-2 hover:text-gold-200">
                game rules &amp; prize redemption conditions
              </a>
              . One spin per mobile number. Coupon must be redeemed at the store before it expires.
            </span>
          </label>

          <div aria-live="polite" className="min-h-0">
            {error && (
              <p
                id="game-error"
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-spice-400/45 bg-spice-500/20 px-3.5 py-2.5 text-xs leading-relaxed font-semibold text-spice-50 sm:text-[13px]"
              >
                <AlertCircle className="mt-0.5 size-4 shrink-0 text-spice-200" aria-hidden="true" />
                <span>{error}</span>
              </p>
            )}
            {!error && showAnotherNumberHint && (
              <p className="rounded-xl border border-cream-50/10 bg-cream-50/[0.05] px-3.5 py-2 text-center text-[11px] font-medium text-cream-100/70">
                Playing for a new mobile number? Press START SPIN to use its one spin.
              </p>
            )}
          </div>

          <Button
            type="submit"
            variant="gold"
            size="xl"
            disabled={disabled || !canPlay}
            className="shine-sweep h-14 w-full rounded-2xl text-base font-black tracking-[0.06em] uppercase sm:h-16 sm:text-xl"
          >
            {isLoading ? (
              <>
                <Loader2 className="size-5 animate-spin" aria-hidden="true" /> Getting your prize...
              </>
            ) : isSpinning ? (
              <>
                <Loader2 className="size-5 animate-spin" aria-hidden="true" /> Spinning the wheel...
              </>
            ) : samePlayedMobile ? (
              <>
                <Gift className="size-5" aria-hidden="true" /> View my reward
              </>
            ) : (
              <>
                <Sparkles className="size-5" aria-hidden="true" /> Start Spin
              </>
            )}
          </Button>

          <p className="flex items-center justify-center gap-1.5 text-center text-[11px] font-medium text-cream-100/55">
            <ShieldCheck className="size-3.5 text-gold-300/80" aria-hidden="true" />
            Your prize is chosen securely on our server. The wheel only reveals it.
          </p>
        </form>

        <p className="sr-only" aria-live="polite">
          {isSpinning ? "Spinning the wheel..." : result ? result.message : ""}
        </p>
      </div>

      <WinDialog open={dialogOpen} onOpenChange={setDialogOpen} result={result} />
    </div>
  );
}
