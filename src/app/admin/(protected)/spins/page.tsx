import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, History } from "lucide-react";
import { getSpinsHistory } from "@/lib/admin-data";
import { formatDateTime } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CouponStatusBadge } from "@/components/admin/coupon-status-badge";

export const metadata: Metadata = { title: "Spin History" };
export const dynamic = "force-dynamic";

export default async function AdminSpinsPage() {
  const rows = await getSpinsHistory();
  const winCount = rows.filter((row) => row.couponCode).length;

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-extrabold tracking-[0.22em] text-spice-600 uppercase">Game log</p>
          <h1 className="mt-1.5 font-display text-3xl leading-tight font-black text-forest-950 sm:text-4xl">Spin history</h1>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground">
            Every spin recorded by the server, newest first. The prize shown here is the result that was saved at spin time.
          </p>
        </div>
        <Button asChild variant="outline" className="w-fit shrink-0">
          <Link href="/admin/rewards">
            Verify or redeem a reward <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </Button>
      </div>

      <Card className="rounded-2xl border-gold-600/15 bg-cream-50 shadow-[0_10px_30px_rgba(15,63,45,0.05)]">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl">
            <History className="size-5 text-forest-700" aria-hidden="true" /> All spins
          </CardTitle>
          <CardDescription>
            Showing {rows.length} of the latest 300 spins{rows.length > 0 ? ` • ${winCount} winning spin${winCount === 1 ? "" : "s"} in this list` : ""}.
          </CardDescription>
        </CardHeader>
        <CardContent className="px-0 pb-0 sm:px-0 sm:pb-0">
          {rows.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 pb-10 text-center">
              <span className="grid size-14 place-items-center rounded-2xl bg-cream-200 text-forest-700">
                <History className="size-6" aria-hidden="true" />
              </span>
              <p className="mt-3 font-display text-xl font-bold text-forest-950">No spins recorded yet</p>
              <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                When a customer presses START SPIN, the server records the result here.
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="border-gold-600/15 hover:bg-transparent">
                  <TableHead className="pl-5 sm:pl-6">Spin</TableHead>
                  <TableHead>Mobile</TableHead>
                  <TableHead>Prize</TableHead>
                  <TableHead>Spin time (IST)</TableHead>
                  <TableHead>Coupon</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="pr-5 sm:pr-6">Redeemed at</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((row) => (
                  <TableRow key={row.spinId} className="border-gold-600/10 hover:bg-cream-100/60">
                    <TableCell className="pl-5 font-mono text-xs font-bold text-muted-foreground sm:pl-6">
                      #{String(row.spinId).padStart(4, "0")}
                    </TableCell>
                    <TableCell className="font-bold text-forest-950">{row.mobile}</TableCell>
                    <TableCell>
                      <span className="inline-flex items-center gap-2 font-semibold">
                        <span className="text-base" aria-hidden="true">{row.prizeIcon}</span>
                        {row.prizeName}
                      </span>
                    </TableCell>
                    <TableCell className="text-xs font-semibold text-muted-foreground">{formatDateTime(row.spinAt)}</TableCell>
                    <TableCell>
                      {row.couponCode ? (
                        <span className="font-mono text-xs font-bold tracking-wide text-forest-900">{row.couponCode}</span>
                      ) : (
                        <span className="text-xs text-muted-foreground">No coupon</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <CouponStatusBadge status={row.couponStatus} />
                    </TableCell>
                    <TableCell className="pr-5 text-xs text-muted-foreground sm:pr-6">
                      {row.redeemedAt ? formatDateTime(row.redeemedAt) : "—"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
