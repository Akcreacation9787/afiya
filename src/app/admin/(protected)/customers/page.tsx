import type { Metadata } from "next";
import Link from "next/link";
import { Download, Search, Users } from "lucide-react";
import { getCustomersWithSpins } from "@/lib/admin-data";
import { formatDateTime } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CouponStatusBadge } from "@/components/admin/coupon-status-badge";

export const metadata: Metadata = { title: "Customers" };
export const dynamic = "force-dynamic";

type CustomersPageProps = {
  searchParams: Promise<{ q?: string | string[] }>;
};

export default async function AdminCustomersPage({ searchParams }: CustomersPageProps) {
  const params = await searchParams;
  const rawQuery = Array.isArray(params.q) ? params.q[0] : params.q;
  const query = (rawQuery ?? "").trim();
  const title = "Customers";

  const allRows = await getCustomersWithSpins();
  const lowerQuery = query.toLowerCase();
  const digitQuery = query.replace(/\D/g, "");
  const rows = query
    ? allRows.filter((row) => {
        const mobileDigits = row.mobile.replace(/\D/g, "");
        return (
          row.mobile.toLowerCase().includes(lowerQuery) ||
          (digitQuery.length > 0 && mobileDigits.includes(digitQuery)) ||
          (row.prizeName ?? "").toLowerCase().includes(lowerQuery) ||
          (row.couponCode ?? "").toLowerCase().includes(lowerQuery)
        );
      })
    : allRows;

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-extrabold tracking-[0.22em] text-spice-600 uppercase">People</p>
          <h1 className="mt-1.5 font-display text-3xl leading-tight font-black text-forest-950 sm:text-4xl">{title}</h1>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground">
            Customers who registered for the Spin &amp; Win game, with their spin and reward details.
          </p>
        </div>
        <Button asChild variant="default" className="w-fit shrink-0">
          <a href="/api/admin/export/customers">
            <Download className="size-4" aria-hidden="true" /> Export CSV
          </a>
        </Button>
      </div>

      <Card className="rounded-2xl border-gold-600/15 bg-cream-50 shadow-[0_10px_30px_rgba(15,63,45,0.05)]">
        <CardHeader className="gap-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <CardTitle className="flex items-center gap-2 text-xl">
                <Users className="size-5 text-forest-700" aria-hidden="true" /> Customer records
              </CardTitle>
              <CardDescription className="mt-1">
                Showing {rows.length} of {allRows.length} customer{allRows.length === 1 ? "" : "s"}
                {allRows.length >= 300 ? " (latest 300 records)" : ""}.
              </CardDescription>
            </div>
            <form action="/admin/customers" className="flex w-full flex-col gap-2 sm:flex-row lg:w-auto">
              <div className="relative min-w-0 flex-1 lg:w-72">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                <Input
                  name="q"
                  defaultValue={query}
                  placeholder="Search mobile, prize or coupon"
                  aria-label="Search customers"
                  className="h-10 bg-cream-50 pl-9"
                />
              </div>
              <div className="flex gap-2">
                <Button type="submit" variant="outline" className="flex-1 sm:flex-none">
                  Search
                </Button>
                {query && (
                  <Button asChild variant="ghost" className="flex-1 sm:flex-none">
                    <Link href="/admin/customers">Clear</Link>
                  </Button>
                )}
              </div>
            </form>
          </div>
        </CardHeader>
        <CardContent className="px-0 pb-0 sm:px-0 sm:pb-0">
          {allRows.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 pb-10 text-center">
              <span className="grid size-14 place-items-center rounded-2xl bg-cream-200 text-forest-700">
                <Users className="size-6" aria-hidden="true" />
              </span>
              <p className="mt-3 font-display text-xl font-bold text-forest-950">No customers yet</p>
              <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                Customer records appear here as soon as someone enters their mobile number and starts a spin.
              </p>
            </div>
          ) : rows.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 pb-10 text-center">
              <p className="font-display text-xl font-bold text-forest-950">No matches for “{query}”</p>
              <p className="mt-1 text-sm text-muted-foreground">Try a mobile number, prize name, or coupon code.</p>
              <Button asChild variant="outline" size="sm" className="mt-4">
                <Link href="/admin/customers">Show all customers</Link>
              </Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="border-gold-600/15 hover:bg-transparent">
                  <TableHead className="pl-5 sm:pl-6">Customer</TableHead>
                  <TableHead>Registered</TableHead>
                  <TableHead>Spin</TableHead>
                  <TableHead>Prize won</TableHead>
                  <TableHead>Coupon</TableHead>
                  <TableHead className="pr-5 sm:pr-6">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((row) => (
                  <TableRow key={row.customerId} className="border-gold-600/10 hover:bg-cream-100/60">
                    <TableCell className="pl-5 sm:pl-6">
                      <span className="block font-bold text-forest-950">{row.mobile}</span>
                      <span className="block text-[11px] text-muted-foreground">Rules accepted {formatDateTime(row.rulesAcceptedAt)}</span>
                    </TableCell>
                    <TableCell className="text-xs font-semibold text-muted-foreground">{formatDateTime(row.registeredAt)}</TableCell>
                    <TableCell>
                      {row.spinAt ? (
                        <>
                          <span className="block text-xs font-semibold text-forest-900">{formatDateTime(row.spinAt)}</span>
                          <span className="block text-[11px] text-muted-foreground">Spin #{row.spinId}</span>
                        </>
                      ) : (
                        <span className="text-xs text-muted-foreground">Not played yet</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {row.prizeName ? (
                        <span className="inline-flex items-center gap-2 font-semibold">
                          <span className="text-base" aria-hidden="true">{row.prizeIcon}</span>
                          {row.prizeName}
                        </span>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {row.couponCode ? (
                        <span className="font-mono text-xs font-bold tracking-wide text-forest-900">{row.couponCode}</span>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell className="pr-5 sm:pr-6">
                      <CouponStatusBadge status={row.couponStatus} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <p className="mt-4 text-[11px] leading-relaxed text-muted-foreground">
        CSV export includes all customer records with mobile number, registration time, spin details, coupon code, status, expiry, and redemption time.
      </p>
    </div>
  );
}
