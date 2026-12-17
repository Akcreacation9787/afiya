"use client";

import { useMemo, useState, type FormEvent } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Gift,
  Loader2,
  Search,
  ShieldCheck,
  Ticket,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { formatDateTime, formatMobile } from "@/lib/format";
import type { RewardView } from "@/lib/admin-types";
import type { CouponStatus } from "@/lib/game-types";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { CouponStatusBadge } from "./coupon-status-badge";

type Filter = "all" | CouponStatus;

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "redeemed", label: "Redeemed" },
  { value: "expired", label: "Expired" },
];

function upsertReward(list: RewardView[], reward: RewardView): RewardView[] {
  const exists = list.some((item) => item.id === reward.id);
  return exists ? list.map((item) => (item.id === reward.id ? reward : item)) : [reward, ...list];
}

function statusMessage(reward: RewardView): { tone: "success" | "error"; text: string } {
  if (reward.status === "active") {
    return { tone: "success", text: "Valid coupon. It is active and ready to redeem." };
  }
  if (reward.status === "redeemed") {
    return {
      tone: "error",
      text: `This coupon has already been redeemed${reward.redeemedAt ? ` on ${formatDateTime(reward.redeemedAt)}` : ""}. It cannot be used again.`,
    };
  }
  return { tone: "error", text: `This coupon expired on ${formatDateTime(reward.expiresAt)}. It cannot be used.` };
}

export function RewardsManager({ initialRewards }: { initialRewards: RewardView[] }) {
  const [rewards, setRewards] = useState<RewardView[]>(initialRewards);
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");
  const [code, setCode] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [verified, setVerified] = useState<RewardView | null>(null);
  const [message, setMessage] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  const [redeemTarget, setRedeemTarget] = useState<RewardView | null>(null);
  const [redeeming, setRedeeming] = useState(false);

  const counts = useMemo(
    () => ({
      all: rewards.length,
      active: rewards.filter((item) => item.status === "active").length,
      redeemed: rewards.filter((item) => item.status === "redeemed").length,
      expired: rewards.filter((item) => item.status === "expired").length,
    }),
    [rewards],
  );

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    const digits = query.replace(/\D/g, "");
    return rewards.filter((reward) => {
      if (filter !== "all" && reward.status !== filter) return false;
      if (!query) return true;
      return (
        reward.code.toLowerCase().includes(query) ||
        reward.prizeName.toLowerCase().includes(query) ||
        reward.mobile.toLowerCase().includes(query) ||
        (digits.length > 0 && reward.mobile.replace(/\D/g, "").includes(digits))
      );
    });
  }, [rewards, filter, search]);

  const handleVerify = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (verifying) return;
    const trimmed = code.trim();
    if (!trimmed) {
      setMessage({ tone: "error", text: "Enter a coupon code to verify." });
      setVerified(null);
      return;
    }

    setVerifying(true);
    setMessage(null);
    try {
      const response = await fetch("/api/admin/rewards/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: trimmed }),
      });
      const data = (await response.json()) as { ok?: boolean; error?: string; reward?: RewardView };
      if (!response.ok || !data?.ok || !data.reward) {
        setVerified(null);
        setMessage({ tone: "error", text: data?.error ?? "No reward found for this code." });
        setVerifying(false);
        return;
      }

      const reward = data.reward;
      setVerified(reward);
      setRewards((previous) => upsertReward(previous, reward));
      setMessage(statusMessage(reward));
      setCode(reward.code);
    } catch {
      setVerified(null);
      setMessage({ tone: "error", text: "Could not reach the server. Please try again." });
    } finally {
      setVerifying(false);
    }
  };

  const confirmRedeem = async () => {
    const target = redeemTarget;
    if (!target || redeeming) return;
    setRedeeming(true);

    try {
      const response = await fetch("/api/admin/rewards/redeem", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: target.code }),
      });
      const data = (await response.json()) as {
        ok?: boolean;
        error?: string;
        reward?: RewardView;
        message?: string;
      };

      if (data.reward) {
        const updated = data.reward;
        setRewards((previous) => upsertReward(previous, updated));
        if (verified && verified.id === updated.id) setVerified(updated);
      }

      if (response.ok && data.ok) {
        toast.success(data.message ?? "Reward marked as redeemed.");
        setMessage({ tone: "success", text: `${target.code} was redeemed successfully. It cannot be used again.` });
      } else {
        const errorText = data.error ?? "Could not redeem this reward.";
        toast.error(errorText);
        setMessage({ tone: "error", text: errorText });
      }
      setRedeemTarget(null);
    } catch {
      toast.error("Could not reach the server. Please try again.");
    } finally {
      setRedeeming(false);
    }
  };

  return (
    <div>
      <div className="mb-6">
        <p className="text-[11px] font-extrabold tracking-[0.22em] text-spice-600 uppercase">Counter tools</p>
        <h1 className="mt-1.5 font-display text-3xl leading-tight font-black text-forest-950 sm:text-4xl">
          Rewards &amp; redemption
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Ask the customer for their coupon code, verify it here, then mark it as redeemed when you hand over the reward. Expired and already redeemed codes cannot be used again.
        </p>
      </div>

      {/* verify */}
      <Card className="mb-5 overflow-hidden rounded-2xl border-forest-700/20 bg-cream-50 shadow-[0_14px_40px_rgba(15,63,45,0.08)]">
        <div className="h-1.5 w-full bg-gradient-to-r from-forest-700 via-gold-400 to-spice-500" aria-hidden="true" />
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-2xl">
            <span className="grid size-10 place-items-center rounded-2xl bg-forest-700 text-gold-300">
              <ShieldCheck className="size-5" aria-hidden="true" />
            </span>
            Verify a reward coupon
          </CardTitle>
          <CardDescription>Type the code exactly as shown on the customer&apos;s coupon. Spaces and lowercase letters are fine.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleVerify} className="flex flex-col gap-2.5 sm:flex-row">
            <div className="flex-1">
              <Label htmlFor="verify-code" className="sr-only">
                Coupon code
              </Label>
              <div className="relative">
                <Ticket className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                <Input
                  id="verify-code"
                  name="code"
                  value={code}
                  onChange={(event) => {
                    setCode(event.target.value.toUpperCase());
                    if (message) setMessage(null);
                  }}
                  placeholder="AFY-XXXX-XXXX"
                  autoComplete="off"
                  autoCapitalize="characters"
                  spellCheck={false}
                  disabled={verifying}
                  className="h-12 rounded-xl bg-white pl-10 font-mono text-base font-bold tracking-[0.08em] uppercase sm:text-lg"
                />
              </div>
            </div>
            <Button type="submit" size="lg" disabled={verifying} className="h-12 rounded-xl px-7 sm:w-44">
              {verifying ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" /> Checking...
                </>
              ) : (
                <>
                  <Search className="size-4" aria-hidden="true" /> Verify code
                </>
              )}
            </Button>
          </form>

          {message && (
            <div
              role="status"
              aria-live="polite"
              className={cn(
                "mt-4 flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm font-semibold",
                message.tone === "success"
                  ? "border-forest-500/25 bg-forest-50 text-forest-800"
                  : "border-spice-500/25 bg-spice-50 text-spice-700",
              )}
            >
              {message.tone === "success" ? (
                <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              ) : (
                <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              )}
              <span>{message.text}</span>
            </div>
          )}

          {verified && (
            <div
              className={cn(
                "mt-4 rounded-2xl border-2 p-4 sm:p-5",
                verified.status === "active"
                  ? "border-forest-500/35 bg-forest-50/70"
                  : "border-spice-500/25 bg-spice-50/60",
              )}
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-start gap-3.5">
                  <span
                    className="grid size-14 shrink-0 place-items-center rounded-2xl text-2xl shadow-sm ring-1 ring-black/10"
                    style={{ backgroundColor: verified.prizeColor }}
                    aria-hidden="true"
                  >
                    {verified.prizeIcon}
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-lg font-black tracking-[0.08em] text-forest-950">{verified.code}</span>
                      <CouponStatusBadge status={verified.status} />
                    </div>
                    <p className="mt-1 text-sm font-bold text-forest-950">{verified.prizeName}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{verified.prizeDescription}</p>
                    <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold text-forest-900">
                      <span>{formatMobile(verified.mobile)}</span>
                      <span className="text-muted-foreground/50">•</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="size-3.5" aria-hidden="true" /> Expires {formatDateTime(verified.expiresAt)}
                      </span>
                    </p>
                    {verified.redeemedAt && (
                      <p className="mt-1 text-xs font-semibold text-muted-foreground">
                        Redeemed on {formatDateTime(verified.redeemedAt)}
                      </p>
                    )}
                  </div>
                </div>

                {verified.status === "active" ? (
                  <Button
                    type="button"
                    variant="gold"
                    size="lg"
                    onClick={() => setRedeemTarget(verified)}
                    className="h-12 shrink-0 rounded-xl px-6 font-extrabold"
                  >
                    <CheckCircle2 className="size-5" aria-hidden="true" /> Redeem reward
                  </Button>
                ) : (
                  <span className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-spice-500/20 bg-cream-50 px-3.5 py-2.5 text-xs font-bold text-spice-700">
                    <XCircle className="size-4" aria-hidden="true" /> Cannot be redeemed
                  </span>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* reward list */}
      <Card className="rounded-2xl border-gold-600/15 bg-cream-50 shadow-[0_10px_30px_rgba(15,63,45,0.05)]">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl">
            <Gift className="size-5 text-spice-600" aria-hidden="true" /> Reward coupons
          </CardTitle>
          <CardDescription>
            {counts.all} coupon{counts.all === 1 ? "" : "s"} issued • {counts.active} active • {counts.redeemed} redeemed • {counts.expired} expired
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Filter rewards by status">
              {FILTERS.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setFilter(item.value)}
                  aria-pressed={filter === item.value}
                  className={cn(
                    "inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-bold transition",
                    filter === item.value
                      ? "border-forest-800 bg-forest-800 text-cream-50 shadow-sm"
                      : "border-gold-600/20 bg-white/60 text-forest-800 hover:border-gold-500 hover:bg-cream-100",
                  )}
                >
                  {item.label}
                  <span className={cn("rounded-full px-1.5 py-0.5 text-[10px] font-extrabold", filter === item.value ? "bg-gold-400 text-forest-950" : "bg-cream-200 text-forest-800")}>
                    {counts[item.value]}
                  </span>
                </button>
              ))}
            </div>
            <div className="relative w-full lg:w-72">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search code, mobile or prize"
                aria-label="Search reward coupons"
                className="h-10 bg-white pl-9"
              />
            </div>
          </div>

          {rewards.length === 0 ? (
            <div className="mt-5 flex flex-col items-center justify-center rounded-2xl border border-dashed border-gold-600/25 bg-cream-100/60 px-6 py-12 text-center">
              <span className="grid size-14 place-items-center rounded-2xl bg-cream-200 text-forest-700">
                <Gift className="size-6" aria-hidden="true" />
              </span>
              <p className="mt-3 font-display text-xl font-bold text-forest-950">No reward coupons yet</p>
              <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                Coupons appear here when customers win a prize on the wheel. Share the game link or QR code to get started.
              </p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="mt-5 rounded-2xl border border-dashed border-gold-600/25 bg-cream-100/60 px-6 py-10 text-center">
              <p className="font-display text-lg font-bold text-forest-950">No coupons match this view</p>
              <p className="mt-1 text-sm text-muted-foreground">Try a different status filter or clear the search.</p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={() => {
                  setFilter("all");
                  setSearch("");
                }}
              >
                Clear filters
              </Button>
            </div>
          ) : (
            <ul className="mt-4 space-y-2.5">
              {filtered.map((reward) => (
                <li
                  key={reward.id}
                  className="flex flex-col gap-3 rounded-2xl border border-gold-600/15 bg-white/70 p-4 transition hover:border-gold-500/40 hover:bg-white sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <span
                      className="grid size-11 shrink-0 place-items-center rounded-xl text-xl shadow-sm ring-1 ring-black/10"
                      style={{ backgroundColor: reward.prizeColor }}
                      aria-hidden="true"
                    >
                      {reward.prizeIcon}
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-sm font-black tracking-[0.08em] text-forest-950">{reward.code}</span>
                        <CouponStatusBadge status={reward.status} />
                      </div>
                      <p className="mt-1 text-sm font-bold text-forest-950">{reward.prizeName}</p>
                      <p className="mt-0.5 text-[11.5px] leading-relaxed text-muted-foreground">
                        {formatMobile(reward.mobile)} • Expires {formatDateTime(reward.expiresAt)}
                        {reward.redeemedAt ? ` • Redeemed ${formatDateTime(reward.redeemedAt)}` : ""}
                      </p>
                    </div>
                  </div>
                  {reward.status === "active" ? (
                    <Button
                      type="button"
                      variant="default"
                      size="sm"
                      onClick={() => setRedeemTarget(reward)}
                      className="w-fit shrink-0"
                    >
                      <CheckCircle2 className="size-4" aria-hidden="true" /> Redeem
                    </Button>
                  ) : (
                    <span className="shrink-0 text-[11px] font-bold text-muted-foreground">
                      {reward.status === "redeemed" ? "Used at counter" : "Past expiry date"}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <AlertDialog
        open={Boolean(redeemTarget)}
        onOpenChange={(open) => {
          if (!open && !redeeming) setRedeemTarget(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Redeem this reward?</AlertDialogTitle>
            <AlertDialogDescription>
              Coupon <span className="font-mono font-bold text-forest-900">{redeemTarget?.code}</span> for{" "}
              <strong className="text-forest-900">{redeemTarget?.prizeName}</strong> belongs to{" "}
              {redeemTarget ? formatMobile(redeemTarget.mobile) : ""}. Mark it as redeemed only after you hand over the reward. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={redeeming}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              disabled={redeeming}
              onClick={(event) => {
                event.preventDefault();
                void confirmRedeem();
              }}
            >
              {redeeming ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" /> Redeeming...
                </>
              ) : (
                <>
                  <CheckCircle2 className="size-4" aria-hidden="true" /> Yes, redeem reward
                </>
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
