import { desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { coupons, customers, spins } from "@/db/schema";
import { getAdminSession } from "@/lib/auth";
import { formatDateTime, istDateKey, toCsv } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ ok: false, error: "Unauthorized." }, { status: 401 });

  try {
    const db = getDb();
    const rows = await db
      .select({
        customerId: customers.id,
        mobile: customers.mobile,
        rulesAcceptedAt: customers.rulesAcceptedAt,
        registeredAt: customers.createdAt,
        spinId: spins.id,
        prizeName: spins.prizeName,
        spinAt: spins.createdAt,
        couponCode: coupons.code,
        couponStatus: coupons.status,
        couponExpiresAt: coupons.expiresAt,
        redeemedAt: coupons.redeemedAt,
      })
      .from(customers)
      .leftJoin(spins, eq(spins.customerId, customers.id))
      .leftJoin(coupons, eq(coupons.spinId, spins.id))
      .orderBy(desc(customers.createdAt));

    const header = [
      "Customer ID",
      "Mobile",
      "Rules Accepted At (IST)",
      "Registered At (IST)",
      "Spin ID",
      "Prize",
      "Spin At (IST)",
      "Coupon Code",
      "Coupon Status",
      "Coupon Expires At (IST)",
      "Redeemed At (IST)",
    ];

    const csvRows: (string | number | null)[][] = [
      header,
      ...rows.map((row) => [
        row.customerId,
        row.mobile,
        formatDateTime(row.rulesAcceptedAt),
        formatDateTime(row.registeredAt),
        row.spinId ?? "",
        row.prizeName ?? "Not played yet",
        formatDateTime(row.spinAt),
        row.couponCode ?? "",
        row.couponStatus ?? "",
        formatDateTime(row.couponExpiresAt),
        formatDateTime(row.redeemedAt),
      ]),
    ];

    const csv = `\uFEFF${toCsv(csvRows)}`;
    const filename = `aafiya-customers-${istDateKey(new Date())}.csv`;

    return new Response(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("[api/admin/export/customers] Export failed:", error);
    return NextResponse.json({ ok: false, error: "Could not export customer records." }, { status: 500 });
  }
}

export const runtime = "nodejs";
