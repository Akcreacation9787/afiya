import { asc, count, desc, eq, gte } from "drizzle-orm";
import { getDb } from "@/db";
import { coupons, customers, prizes, spins } from "@/db/schema";
import { expireCoupons } from "./game";
import { formatMobile, istDateKey, istDayLabel, startOfIstDay } from "./format";

export type DailyStat = {
  key: string;
  label: string;
  spins: number;
  wins: number;
  isToday: boolean;
};

export type RecentSpin = {
  id: number;
  mobile: string;
  prizeName: string;
  prizeIcon: string;
  createdAt: Date;
  isWin: boolean;
  couponCode: string | null;
  couponStatus: "active" | "redeemed" | "expired" | null;
};

export type PrizeMixItem = {
  prizeName: string;
  prizeIcon: string;
  total: number;
  percent: number;
};

export async function getDashboardData() {
  const db = getDb();
  const todayStart = startOfIstDay(0);
  const weekStart = startOfIstDay(6);

  await expireCoupons();

  const [
    totalCustomersRows,
    totalSpinsRows,
    totalWinsRows,
    todaySpinsRows,
    todayWinsRows,
    todayCustomersRows,
    activeCouponsRows,
    redeemedCouponsRows,
    expiredCouponsRows,
    spinsThisWeek,
    winsThisWeek,
    latestSpinsRows,
    prizeMixRows,
  ] = await Promise.all([
    db.select({ value: count() }).from(customers),
    db.select({ value: count() }).from(spins),
    db.select({ value: count() }).from(coupons),
    db.select({ value: count() }).from(spins).where(gte(spins.createdAt, todayStart)),
    db.select({ value: count() }).from(coupons).where(gte(coupons.createdAt, todayStart)),
    db.select({ value: count() }).from(customers).where(gte(customers.createdAt, todayStart)),
    db.select({ value: count() }).from(coupons).where(eq(coupons.status, "active")),
    db.select({ value: count() }).from(coupons).where(eq(coupons.status, "redeemed")),
    db.select({ value: count() }).from(coupons).where(eq(coupons.status, "expired")),
    db.select({ createdAt: spins.createdAt }).from(spins).where(gte(spins.createdAt, weekStart)),
    db.select({ createdAt: coupons.createdAt }).from(coupons).where(gte(coupons.createdAt, weekStart)),
    db
      .select({
        id: spins.id,
        mobile: spins.mobile,
        prizeName: spins.prizeName,
        prizeIcon: spins.prizeIcon,
        createdAt: spins.createdAt,
        isWin: prizes.isWin,
        couponCode: coupons.code,
        couponStatus: coupons.status,
      })
      .from(spins)
      .innerJoin(prizes, eq(spins.prizeId, prizes.id))
      .leftJoin(coupons, eq(coupons.spinId, spins.id))
      .orderBy(desc(spins.createdAt))
      .limit(6),
    db
      .select({ prizeName: spins.prizeName, prizeIcon: spins.prizeIcon, total: count() })
      .from(spins)
      .groupBy(spins.prizeName, spins.prizeIcon),
  ]);

  const totalCustomers = Number(totalCustomersRows[0]?.value ?? 0);
  const totalSpins = Number(totalSpinsRows[0]?.value ?? 0);
  const totalWins = Number(totalWinsRows[0]?.value ?? 0);
  const todaySpins = Number(todaySpinsRows[0]?.value ?? 0);
  const todayWins = Number(todayWinsRows[0]?.value ?? 0);
  const todayCustomers = Number(todayCustomersRows[0]?.value ?? 0);

  const spinBucket = new Map<string, number>();
  for (const row of spinsThisWeek) {
    const key = istDateKey(row.createdAt);
    spinBucket.set(key, (spinBucket.get(key) ?? 0) + 1);
  }

  const winBucket = new Map<string, number>();
  for (const row of winsThisWeek) {
    const key = istDateKey(row.createdAt);
    winBucket.set(key, (winBucket.get(key) ?? 0) + 1);
  }

  const daily: DailyStat[] = [];
  for (let index = 6; index >= 0; index -= 1) {
    const day = startOfIstDay(index);
    const key = istDateKey(day);
    daily.push({
      key,
      label: istDayLabel(day),
      spins: spinBucket.get(key) ?? 0,
      wins: winBucket.get(key) ?? 0,
      isToday: index === 0,
    });
  }

  const prizeMix: PrizeMixItem[] = prizeMixRows
    .map((row) => ({
      prizeName: row.prizeName,
      prizeIcon: row.prizeIcon,
      total: Number(row.total),
      percent: totalSpins > 0 ? Math.round((Number(row.total) / totalSpins) * 100) : 0,
    }))
    .sort((a, b) => b.total - a.total);

  const recentSpins: RecentSpin[] = latestSpinsRows.map((row) => ({
    id: row.id,
    mobile: formatMobile(row.mobile),
    prizeName: row.prizeName,
    prizeIcon: row.prizeIcon,
    createdAt: row.createdAt,
    isWin: row.isWin,
    couponCode: row.couponCode,
    couponStatus: row.couponStatus,
  }));

  return {
    stats: {
      totalCustomers,
      totalSpins,
      totalWins,
      todaySpins,
      todayWins,
      todayCustomers,
      activeCoupons: Number(activeCouponsRows[0]?.value ?? 0),
      redeemedCoupons: Number(redeemedCouponsRows[0]?.value ?? 0),
      expiredCoupons: Number(expiredCouponsRows[0]?.value ?? 0),
      winRate: totalSpins > 0 ? Math.round((totalWins / totalSpins) * 100) : 0,
      redemptionRate: totalWins > 0 ? Math.round((Number(redeemedCouponsRows[0]?.value ?? 0) / totalWins) * 100) : 0,
    },
    daily,
    prizeMix,
    recentSpins,
  };
}

export async function getCustomersWithSpins(limit = 300) {
  const db = getDb();
  const rows = await db
    .select({
      customerId: customers.id,
      mobile: customers.mobile,
      rulesAcceptedAt: customers.rulesAcceptedAt,
      registeredAt: customers.createdAt,
      spinId: spins.id,
      prizeName: spins.prizeName,
      prizeIcon: spins.prizeIcon,
      spinAt: spins.createdAt,
      couponCode: coupons.code,
      couponStatus: coupons.status,
      couponExpiresAt: coupons.expiresAt,
    })
    .from(customers)
    .leftJoin(spins, eq(spins.customerId, customers.id))
    .leftJoin(coupons, eq(coupons.spinId, spins.id))
    .orderBy(desc(customers.createdAt))
    .limit(limit);

  return rows.map((row) => ({
    ...row,
    mobile: formatMobile(row.mobile),
  }));
}

export async function getSpinsHistory(limit = 300) {
  const db = getDb();
  const rows = await db
    .select({
      spinId: spins.id,
      mobile: spins.mobile,
      prizeName: spins.prizeName,
      prizeIcon: spins.prizeIcon,
      spinAt: spins.createdAt,
      couponCode: coupons.code,
      couponStatus: coupons.status,
      couponExpiresAt: coupons.expiresAt,
      redeemedAt: coupons.redeemedAt,
    })
    .from(spins)
    .leftJoin(coupons, eq(coupons.spinId, spins.id))
    .orderBy(desc(spins.createdAt))
    .limit(limit);

  return rows.map((row) => ({ ...row, mobile: formatMobile(row.mobile) }));
}

export async function getAllPrizesAdmin() {
  const db = getDb();
  return db.select().from(prizes).orderBy(asc(prizes.sortOrder), asc(prizes.id));
}
