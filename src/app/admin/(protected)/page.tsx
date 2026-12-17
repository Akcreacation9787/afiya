import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  ExternalLink,
  Gift,
  History,
  QrCode,
  RefreshCw,
  Ticket,
  Users,
} from "lucide-react";
import { getDashboardData } from "@/lib/admin-data";
import { formatDateTime, formatTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CouponStatusBadge } from "@/components/admin/coupon-status-badge";

export const metadata: Metadata = { title: "Dashboard" };
export const dynamic = "force-dynamic";

const CARD_TONES = {
  forest: { bubble: "bg-forest-700 text-gold-300", ring: "hover:border-forest-500/40" },
  gold: { bubble: "bg-gold-300 text-forest-950", ring: "hover:border-gold-500/50" },
  red: { bubble: "bg-spice-500 text-cream-50", ring: "hover:border-spice-400/40" },
  teal: { bubble: "bg-cyan-700 text-cream-50", ring: "hover:border-cyan-600/40" },
} as const;

export default async function AdminDashboardPage() {
  const { stats, daily, prizeMix, recentSpins } = await getDashboardData();
  const maxDaily = Math.max(1, ...daily.map((day) => Math.max(day.spins, day.wins)));

  const cards = [
    {
      label: "Total customers",
      value: stats.totalCustomers,
      sub: `+${stats.todayCustomers} registered today`,
      icon: Users,
      tone: "forest" as const,
    },
    {
      label: "Total spins",
      value: stats.totalSpins,
      sub: `${stats.todaySpins} spin${stats.todaySpins === 1 ? "" : "s"} today`,
      icon: RefreshCw,
      tone: "gold" as const,
    },
    {
      label: "Rewards won",
      value: stats.totalWins,
      sub: `${stats.winRate}% of spins won a reward`,
      icon: Gift,
      tone: "red" as const,
    },
    {
      label: "Rewards redeemed",
      value: stats.redeemedCoupons,
      sub: `${stats.redemptionRate}% of rewards collected`,
      icon: CheckCircle2,
      tone: "teal" as const,
    },
  ];

  const miniStats = [
    { label: "Today's spins", value: stats.todaySpins, icon: RefreshCw },
    { label: "Today's wins", value: stats.todayWins, icon: Gift },
    { label: "Active coupons", value: stats.activeCoupons, icon: Ticket },
    { label: "Expired coupons", value: stats.expiredCoupons, icon: Clock },
  ];

  return (
    <div>
      <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-extrabold tracking-[0.22em] text-spice-600 uppercase">Overview</p>
          <h1 className="mt-1.5 font-display text-3xl leading-tight font-black text-forest-950 sm:text-4xl">
            Dashboard
          </h1>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground">
            Daily game statistics for Aafiya Snacks, Sayalgudi. All days and times use Indian Standard Time (IST).
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline">
            <Link href="/admin/rewards">
              <Ticket className="size-4" aria-hidden="true" /> Verify a reward
            </Link>
          </Button>
          <Button asChild variant="default">
            <Link href="/" target="_blank">
              <ExternalLink className="size-4" aria-hidden="true" /> Open game
            </Link>
          </Button>
        </div>
      </div>

      {/* main stats */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          const tone = CARD_TONES[card.tone];
          return (
            <Card key={card.label} className={cn("relative overflow-hidden rounded-2xl border-gold-600/15 bg-cream-50 shadow-[0_10px_30px_rgba(15,63,45,0.05)] transition", tone.ring)}>
              <CardContent className="flex items-start justify-between gap-3 p-5">
                <div>
                  <p className="text-[11px] font-extrabold tracking-[0.14em] text-muted-foreground uppercase">{card.label}</p>
                  <p className="mt-2 font-display text-4xl leading-none font-black text-forest-950">
                    {card.value.toLocaleString("en-IN")}
                  </p>
                  <p className="mt-2.5 text-xs font-semibold text-muted-foreground">{card.sub}</p>
                </div>
                <span className={cn("grid size-11 shrink-0 place-items-center rounded-2xl shadow-sm", tone.bubble)}>
                  <Icon className="size-5" aria-hidden="true" />
                </span>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* small daily tiles */}
      <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {miniStats.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="flex items-center gap-3 rounded-2xl border border-gold-600/15 bg-cream-50/70 px-4 py-3.5">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-cream-200 text-forest-700">
                <Icon className="size-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-[10px] font-extrabold tracking-[0.1em] text-muted-foreground uppercase">{item.label}</p>
                <p className="font-display text-2xl leading-tight font-black text-forest-950">{item.value.toLocaleString("en-IN")}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* charts row */}
      <div className="mt-5 grid gap-5 xl:grid-cols-[1.3fr_0.7fr]">
        <Card className="rounded-2xl border-gold-600/15 bg-cream-50 shadow-[0_10px_30px_rgba(15,63,45,0.05)]">
          <CardHeader className="flex-row items-start justify-between gap-4">
            <div>
              <CardTitle>Last 7 days</CardTitle>
              <CardDescription>Spins and winning coupons per day</CardDescription>
            </div>
            <div className="flex shrink-0 flex-col gap-1.5 text-[11px] font-bold text-muted-foreground sm:flex-row sm:gap-4">
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2.5 rounded-sm bg-forest-700" aria-hidden="true" /> Spins
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2.5 rounded-sm bg-gold-400" aria-hidden="true" /> Wins
              </span>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex h-48 items-end gap-1.5 sm:gap-4">
              {daily.map((day) => {
                const spinHeight = day.spins > 0 ? Math.max(4, (day.spins / maxDaily) * 100) : 0;
                const winHeight = day.wins > 0 ? Math.max(4, (day.wins / maxDaily) * 100) : 0;
                return (
                  <div key={day.key} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                    <div
                      className="flex h-[9.5rem] w-full items-end justify-center gap-1 sm:gap-2"
                      title={`${day.label}: ${day.spins} spin${day.spins === 1 ? "" : "s"}, ${day.wins} win${day.wins === 1 ? "" : "s"}`}
                    >
                      <div
                        className="w-1/3 max-w-6 rounded-t-md bg-forest-700 transition-all duration-500"
                        style={{ height: `${spinHeight}%` }}
                        aria-hidden="true"
                      />
                      <div
                        className="w-1/3 max-w-6 rounded-t-md bg-gold-400 transition-all duration-500"
                        style={{ height: `${winHeight}%` }}
                        aria-hidden="true"
                      />
                    </div>
                    <div className="text-center">
                      <p className={cn("text-[10px] leading-none font-bold sm:text-[11px]", day.isToday ? "text-spice-600" : "text-muted-foreground")}>
                        {day.isToday ? "Today" : day.label}
                      </p>
                      <p className="mt-1 text-[10px] leading-none font-extrabold text-forest-900 sm:hidden">{day.spins}</p>
                    </div>
                  </div>
                );
              })}
            </div>
            <p className="mt-3 text-[11px] text-muted-foreground">
              Hover or tap a bar group to see the exact numbers. Spins include losing spins; wins count only coupons created.
            </p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-gold-600/15 bg-cream-50 shadow-[0_10px_30px_rgba(15,63,45,0.05)]">
          <CardHeader>
            <CardTitle>Prize mix</CardTitle>
            <CardDescription>Which prizes customers have won so far</CardDescription>
          </CardHeader>
          <CardContent>
            {prizeMix.length === 0 ? (
              <div className="flex min-h-40 flex-col items-center justify-center rounded-xl border border-dashed border-gold-600/25 bg-cream-100/60 px-4 py-6 text-center">
                <span className="text-3xl" aria-hidden="true">🎡</span>
                <p className="mt-2 text-sm font-bold text-forest-900">No spins yet</p>
                <p className="mt-1 text-xs text-muted-foreground">The prize mix will appear after your first customer plays.</p>
              </div>
            ) : (
              <ul className="space-y-3.5">
                {prizeMix.slice(0, 6).map((item) => (
                  <li key={item.prizeName}>
                    <div className="flex items-center justify-between gap-2 text-xs font-bold text-forest-950">
                      <span className="flex min-w-0 items-center gap-2">
                        <span className="text-base" aria-hidden="true">{item.prizeIcon}</span>
                        <span className="truncate">{item.prizeName}</span>
                      </span>
                      <span className="shrink-0 text-muted-foreground">
                        {item.total} <span className="text-muted-foreground/60">•</span> {item.percent}%
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-cream-200">
                      <div className="h-full rounded-full bg-gradient-to-r from-forest-600 to-gold-400" style={{ width: `${item.percent}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      {/* recent spins */}
      <Card className="mt-5 rounded-2xl border-gold-600/15 bg-cream-50 shadow-[0_10px_30px_rgba(15,63,45,0.05)]">
        <CardHeader className="flex-row items-center justify-between gap-3">
          <div>
            <CardTitle className="flex items-center gap-2">
              <History className="size-5 text-spice-600" aria-hidden="true" /> Recent spins
            </CardTitle>
            <CardDescription>Latest customer plays and their coupon status</CardDescription>
          </div>
          <Button asChild variant="outline" size="sm" className="shrink-0">
            <Link href="/admin/spins">
              View all <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent className="px-0 pb-0 sm:px-0 sm:pb-0">
          {recentSpins.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 pb-8 text-center">
              <span className="grid size-14 place-items-center rounded-2xl bg-cream-200 text-forest-700">
                <QrCode className="size-6" aria-hidden="true" />
              </span>
              <p className="mt-3 font-display text-xl font-bold text-forest-950">No spins yet</p>
              <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                Print the game QR code and place it at your counter. Customer spins will show up here right away.
              </p>
              <Button asChild variant="default" size="sm" className="mt-4">
                <Link href="/admin/qr">
                  Get the QR code <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="border-gold-600/15 hover:bg-transparent">
                  <TableHead className="pl-5 sm:pl-6">Customer</TableHead>
                  <TableHead>Prize</TableHead>
                  <TableHead>Time</TableHead>
                  <TableHead>Coupon</TableHead>
                  <TableHead className="pr-5 sm:pr-6">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentSpins.map((spin) => (
                  <TableRow key={spin.id} className="border-gold-600/10 hover:bg-cream-100/60">
                    <TableCell className="pl-5 font-bold text-forest-950 sm:pl-6">{spin.mobile}</TableCell>
                    <TableCell>
                      <span className="inline-flex items-center gap-2">
                        <span className="text-base" aria-hidden="true">{spin.prizeIcon}</span>
                        <span className="font-semibold">{spin.prizeName}</span>
                      </span>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      <span className="block text-xs font-semibold text-forest-900">{formatTime(spin.createdAt)}</span>
                      <span className="block text-[11px]">{formatDateTime(spin.createdAt).split(",")[0]}</span>
                    </TableCell>
                    <TableCell>
                      {spin.couponCode ? (
                        <span className="font-mono text-xs font-bold tracking-wide text-forest-900">{spin.couponCode}</span>
                      ) : (
                        <span className="text-xs text-muted-foreground">No coupon</span>
                      )}
                    </TableCell>
                    <TableCell className="pr-5 sm:pr-6">
                      <CouponStatusBadge status={spin.couponStatus} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <p className="mt-5 text-center text-[11px] text-muted-foreground">
        Last refreshed {formatDateTime(new Date())} IST
      </p>
    </div>
  );
}
