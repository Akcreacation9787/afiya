/**
 * End-to-end API smoke test for Aafiya Snacks Spin & Win.
 *
 * Run the app and MySQL first, then:
 *   npm run test:smoke
 *
 * The script temporarily changes prize weights and settings to test wins,
 * losses, redemption, and expiry. It always restores the original values and
 * removes its test customers at the end.
 */
import { config } from "dotenv";
import mysql, { type RowDataPacket } from "mysql2/promise";
import type { PrizeView, RewardView } from "../src/lib/admin-types";
import type { SpinResult } from "../src/lib/game-types";

config({ path: ".env.local" });
config();

const BASE = (process.env.SMOKE_BASE_URL ?? "http://127.0.0.1:3000").replace(/\/$/, "");
const ORIGIN = new URL(BASE).origin;

const TEST_MOBILES = [
  "9000000001",
  "9000000002",
  "9000000003",
  "9000000004",
  "9000000005",
  "9000000006",
];

type SpinResponse = {
  ok?: boolean;
  code?: string;
  error?: string;
  result?: SpinResult;
};

type ActionResponse = {
  ok?: boolean;
  code?: string;
  error?: string;
  prize?: PrizeView;
  reward?: RewardView;
  settings?: { gameEnabled: boolean; redemptionDays: number };
};

let passed = 0;
const failures: string[] = [];

function check(condition: unknown, label: string, detail = "") {
  if (condition) {
    passed += 1;
    console.log(`  PASS  ${label}`);
  } else {
    failures.push(detail ? `${label} — ${detail}` : label);
    console.log(`  FAIL  ${label}${detail ? ` — ${detail}` : ""}`);
  }
}

function section(title: string) {
  console.log(`\n${title}`);
}

function parseDbUrl(value: string) {
  const url = new URL(value);
  const sslMode = url.searchParams.get("ssl");
  const useSsl = sslMode === "true" || sslMode === "required" || sslMode === "1";
  return {
    host: url.hostname,
    port: Number(url.port || 3306),
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database: decodeURIComponent(url.pathname.replace(/^\//, "")),
    timezone: "Z",
    ...(useSsl ? { ssl: { rejectUnauthorized: false } } : {}),
  };
}

async function api(path: string, init: RequestInit = {}) {
  return fetch(`${BASE}${path}`, {
    ...init,
    headers: { Origin: ORIGIN, ...(init.headers ?? {}) },
  });
}

async function readJson<T>(response: Response): Promise<T> {
  try {
    return (await response.json()) as T;
  } catch {
    return {} as T;
  }
}

async function main() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) throw new Error("DATABASE_URL is missing.");
  const db = await mysql.createConnection(parseDbUrl(databaseUrl));

  let cookie = "";
  const adminHeaders = (): Record<string, string> =>
    cookie ? { Cookie: cookie, Origin: ORIGIN } : { Origin: ORIGIN };

  const adminJson = async (path: string, method: string, body: unknown) => {
    const response = await api(path, {
      method,
      headers: { "Content-Type": "application/json", ...adminHeaders() },
      body: JSON.stringify(body),
    });
    return { response, data: await readJson<ActionResponse>(response) };
  };

  const spin = async (mobile: string) => {
    const response = await api("/api/spin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mobile, acceptedRules: true }),
    });
    return { response, data: await readJson<SpinResponse>(response) };
  };

  const countsFor = async (mobile: string) => {
    const [rows] = await db.query<RowDataPacket[]>(
      `SELECT
        (SELECT COUNT(*) FROM spins s JOIN customers c ON c.id = s.customer_id WHERE c.mobile = ?) AS spins,
        (SELECT COUNT(*) FROM coupons co JOIN customers c2 ON c2.id = co.customer_id WHERE c2.mobile = ?) AS coupons`,
      [mobile, mobile],
    );
    return { spins: Number(rows[0]?.spins ?? 0), coupons: Number(rows[0]?.coupons ?? 0) };
  };

  const cleanup = async () => {
    await db.query("DELETE FROM coupons WHERE customer_id IN (SELECT id FROM customers WHERE mobile IN (?))", [TEST_MOBILES]);
    await db.query("DELETE FROM spins WHERE customer_id IN (SELECT id FROM customers WHERE mobile IN (?))", [TEST_MOBILES]);
    await db.query("DELETE FROM customers WHERE mobile IN (?)", [TEST_MOBILES]);
  };

  let originalPrizes: PrizeView[] = [];
  const originalSettings = { gameEnabled: true, redemptionDays: 7 };
  let prizesChanged = false;

  const patchPrize = async (prize: PrizeView) =>
    adminJson(`/api/admin/prizes/${prize.id}`, "PATCH", {
      name: prize.name,
      description: prize.description,
      icon: prize.icon,
      weight: prize.weight,
      isWin: prize.isWin,
      isActive: prize.isActive,
    });

  const forcePrize = async (targetKey: string) => {
    const target = originalPrizes.find((prize) => prize.prizeKey === targetKey);
    if (!target) throw new Error(`Missing prize ${targetKey}`);
    prizesChanged = true;

    const targetResult = await patchPrize({ ...target, weight: 10000, isWin: target.isWin, isActive: true });
    if (!targetResult.response.ok) throw new Error(`Could not force ${targetKey}: ${targetResult.data.error}`);

    for (const prize of originalPrizes) {
      if (prize.prizeKey === targetKey) continue;
      const result = await patchPrize({ ...prize, weight: 0 });
      if (!result.response.ok) throw new Error(`Could not zero ${prize.prizeKey}: ${result.data.error}`);
    }
  };

  try {
    await cleanup();

    // Snapshot settings from the database so they can be restored.
    const [settingRows] = await db.query<RowDataPacket[]>(
      "SELECT `key`, `value` FROM settings WHERE `key` IN ('game_enabled', 'redemption_days')",
    );
    for (const row of settingRows) {
      if (row.key === "game_enabled") originalSettings.gameEnabled = row.value !== "false";
      if (row.key === "redemption_days") originalSettings.redemptionDays = Number(row.value) || 7;
    }

    section("1. Public pages, validation, and QR");
    const home = await api("/");
    const homeHtml = await home.text();
    check(home.status === 200, "Home page returns 200");
    check(homeHtml.includes("SPIN &amp; WIN") || homeHtml.includes("SPIN & WIN"), "Home page shows the Spin & Win headline");
    check(homeHtml.includes("உடனே Aafiya Snacks"), "Home page shows the Tamil headline");

    const prizesPublic = await api("/api/prizes");
    const publicData = await readJson<{ ok?: boolean; prizes?: unknown[] }>(prizesPublic);
    check(prizesPublic.status === 200 && publicData.ok === true, "Public prize config loads");
    check(Array.isArray(publicData.prizes) && publicData.prizes.length === 8, "Public config has 8 active segments");

    const extraField = await api("/api/spin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mobile: TEST_MOBILES[0], acceptedRules: true, prizeId: 1, prizeKey: "discount_50" }),
    });
    const extraData = await readJson<SpinResponse>(extraField);
    check(extraField.status === 400 && extraData.code === "INVALID_INPUT", "Spin rejects extra client prize fields");
    check((await countsFor(TEST_MOBILES[0])).spins === 0, "Rejected request creates no spin");

    const badMobile = await spin("12345");
    check(badMobile.response.status === 400 && badMobile.data.code === "INVALID_MOBILE", "Invalid mobile number is rejected");

    const noRules = await api("/api/spin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mobile: TEST_MOBILES[0], acceptedRules: false }),
    });
    check(noRules.status === 400, "Rules must be accepted before playing");

    const qrPng = await api(`/api/qr?format=png&url=${encodeURIComponent(`${BASE}/`)}`);
    const pngBytes = new Uint8Array(await qrPng.arrayBuffer());
    check(qrPng.status === 200 && qrPng.headers.get("content-type") === "image/png", "QR PNG endpoint returns PNG");
    check(pngBytes[0] === 0x89 && pngBytes[1] === 0x50 && pngBytes[2] === 0x4e && pngBytes[3] === 0x47, "QR PNG has a valid signature");
    const qrSvg = await api(`/api/qr?format=svg&url=${encodeURIComponent(`${BASE}/`)}`);
    const svgText = await qrSvg.text();
    check(qrSvg.status === 200 && (qrSvg.headers.get("content-type") ?? "").includes("image/svg+xml"), "QR SVG endpoint returns SVG");
    check(svgText.includes("<svg"), "QR SVG contains SVG markup");
    const badQr = await api(`/api/qr?format=png&url=${encodeURIComponent("javascript:alert(1)")}`);
    check(badQr.status === 400, "QR endpoint rejects non-http(s) URLs");

    section("2. Admin authentication and guards");
    const unauthPrizes = await api("/api/admin/prizes");
    check(unauthPrizes.status === 401, "Admin API blocks requests without a session");

    const badLogin = await api("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: process.env.ADMIN_EMAIL, password: "definitely-wrong-password" }),
    });
    check(badLogin.status === 401, "Wrong admin password is rejected");

    const login = await api("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD }),
    });
    const setCookies = typeof login.headers.getSetCookie === "function" ? login.headers.getSetCookie() : [login.headers.get("set-cookie") ?? ""];
    cookie = setCookies.map((value) => value.split(";")[0]).filter(Boolean).join("; ");
    check(login.status === 200 && cookie.includes("aafiya_admin_session="), "Admin login sets the session cookie");

    const prizeListResponse = await api("/api/admin/prizes", { headers: adminHeaders() });
    const prizeListData = await readJson<{ prizes?: PrizeView[] }>(prizeListResponse);
    originalPrizes = (prizeListData.prizes ?? []).map((prize) => ({
      id: prize.id,
      prizeKey: prize.prizeKey,
      name: prize.name,
      description: prize.description,
      icon: prize.icon,
      color: prize.color,
      textColor: prize.textColor,
      weight: prize.weight,
      isWin: prize.isWin,
      isActive: prize.isActive,
      sortOrder: prize.sortOrder,
    }));
    check(prizeListResponse.status === 200 && originalPrizes.length === 8, "Admin can load all prizes");
    const defaultTotal = originalPrizes.reduce((sum, prize) => sum + prize.weight, 0);
    check(defaultTotal === 10000, "Default active weights add up to 100%", `total=${defaultTotal}`);

    const firstPrize = originalPrizes[0];
    const tooHeavy = await patchPrize({ ...firstPrize, weight: 10001 });
    check(tooHeavy.response.status === 400, "Prize weight above 100% is rejected");
    const tooShort = await patchPrize({ ...firstPrize, name: "A" });
    check(tooShort.response.status === 400, "Invalid prize name is rejected");

    section("3. Winning spin, one-spin rule, and race safety");
    await forcePrize("free_snack");

    const win = await spin(TEST_MOBILES[0]);
    const winResult = win.data.result;
    check(win.response.status === 200 && win.data.ok === true, "Winning spin returns 200");
    check(winResult?.alreadyPlayed === false && winResult?.isWin === true, "Fresh spin is a win");
    check(winResult?.prize.prizeKey === "free_snack", "Server picks the forced prize (free_snack)", winResult?.prize.prizeKey);
    check(/^AFY-[A-Z2-9]{4}-[A-Z2-9]{4}$/.test(winResult?.coupon?.code ?? ""), "Coupon code has the AFY-XXXX-XXXX format");
    check(winResult?.coupon?.status === "active", "New coupon is active");
    const expiryDays = winResult?.coupon ? (new Date(winResult.coupon.expiresAt).getTime() - Date.now()) / 86_400_000 : 0;
    check(expiryDays > 6.9 && expiryDays <= 7.01, "Default coupon validity is 7 days", `days=${expiryDays.toFixed(3)}`);
    const winCode = winResult?.coupon?.code ?? "";
    check((await countsFor(TEST_MOBILES[0])).spins === 1 && (await countsFor(TEST_MOBILES[0])).coupons === 1, "Win creates exactly one spin and one coupon");

    const again = await spin(TEST_MOBILES[0]);
    check(again.response.status === 200 && again.data.result?.alreadyPlayed === true, "Second spin returns the already-played result");
    check(again.data.result?.coupon?.code === winCode, "Repeat request returns the same coupon");
    const afterAgain = await countsFor(TEST_MOBILES[0]);
    check(afterAgain.spins === 1 && afterAgain.coupons === 1, "Second spin does not create extra records");

    const raceMobile = TEST_MOBILES[2];
    const [raceA, raceB] = await Promise.all([spin(raceMobile), spin(raceMobile)]);
    const raceFresh = [raceA, raceB].filter((item) => item.data.result?.alreadyPlayed === false).length;
    const raceCodes = new Set([raceA.data.result?.coupon?.code, raceB.data.result?.coupon?.code].filter(Boolean));
    const raceCounts = await countsFor(raceMobile);
    check(raceFresh === 1, "Two simultaneous spins produce exactly one fresh spin", `fresh=${raceFresh}`);
    check(raceCodes.size === 1 && raceCounts.spins === 1 && raceCounts.coupons === 1, "Simultaneous spins share one coupon and one row set");
    [...new Set([raceA, raceB].map((item) => item.response.status))].forEach((status) => {
      check(status === 200, "Both simultaneous requests return a handled response");
    });

    section("4. Staff verification, redemption, expiry, and CSV");
    const verifyNoAuth = await api("/api/admin/rewards/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: winCode }),
    });
    check(verifyNoAuth.status === 401, "Reward verification requires admin login");

    const looseCode = winCode.replace(/-/g, "").toLowerCase();
    const verify = await adminJson("/api/admin/rewards/verify", "POST", { code: looseCode });
    check(verify.response.status === 200 && verify.data.reward?.status === "active", "Staff can verify an active coupon (case and hyphens ignored)");
    check(verify.data.reward?.code === winCode, "Verification returns the normalised coupon code");

    const redeem = await adminJson("/api/admin/rewards/redeem", "POST", { code: winCode });
    check(redeem.response.status === 200 && redeem.data.ok === true, "Staff can redeem an active coupon");
    check(redeem.data.reward?.status === "redeemed" && Boolean(redeem.data.reward?.redeemedAt), "Redeemed coupon has a redeemed status and time");

    const redeemAgain = await adminJson("/api/admin/rewards/redeem", "POST", { code: winCode });
    check(redeemAgain.response.status === 409 && redeemAgain.data.code === "ALREADY_REDEEMED", "Redeemed coupon cannot be used again");
    const verifyRedeemed = await adminJson("/api/admin/rewards/verify", "POST", { code: winCode });
    check(verifyRedeemed.data.reward?.status === "redeemed", "Redeemed coupon shows as redeemed on verification");

    const expiryMobile = TEST_MOBILES[3];
    const expiryWin = await spin(expiryMobile);
    const expiryCode = expiryWin.data.result?.coupon?.code ?? "";
    check(expiryWin.response.status === 200 && Boolean(expiryCode), "Second winning coupon created for expiry test");
    await db.query("UPDATE coupons SET expires_at = DATE_SUB(UTC_TIMESTAMP(), INTERVAL 1 DAY) WHERE code = ?", [expiryCode]);
    const verifyExpired = await adminJson("/api/admin/rewards/verify", "POST", { code: expiryCode });
    check(verifyExpired.data.reward?.status === "expired", "Past-dated coupon is reported as expired");
    const redeemExpired = await adminJson("/api/admin/rewards/redeem", "POST", { code: expiryCode });
    check(redeemExpired.response.status === 409 && redeemExpired.data.code === "EXPIRED", "Expired coupon cannot be redeemed");
    const [expiredRows] = await db.query<RowDataPacket[]>("SELECT status FROM coupons WHERE code = ?", [expiryCode]);
    check(expiredRows[0]?.status === "expired", "Expired coupon status is saved in the database");

    const csv = await api("/api/admin/export/customers", { headers: adminHeaders() });
    const csvText = await csv.text();
    check(csv.status === 200 && (csv.headers.get("content-type") ?? "").includes("text/csv"), "Customer CSV export returns a CSV file");
    check(csvText.includes("Customer ID") && csvText.includes(winCode) && csvText.includes("9000000001"), "CSV contains customer, coupon, and header rows");
    const csvNoAuth = await api("/api/admin/export/customers");
    check(csvNoAuth.status === 401, "CSV export requires admin login");

    section("5. Losing spin");
    await forcePrize("better_luck");
    const loss = await spin(TEST_MOBILES[1]);
    check(loss.response.status === 200 && loss.data.result?.isWin === false, "Forced losing segment returns a non-winning result");
    check(loss.data.result?.prize.prizeKey === "better_luck" && loss.data.result?.coupon === null, "Losing spin has no coupon");
    const lossCounts = await countsFor(TEST_MOBILES[1]);
    check(lossCounts.spins === 1 && lossCounts.coupons === 0, "Losing spin creates a spin record only");
    const lossAgain = await spin(TEST_MOBILES[1]);
    check(lossAgain.data.result?.alreadyPlayed === true && lossAgain.data.result?.coupon === null, "Losing customer cannot spin again");

    section("6. Game settings and coupon validity");
    const pauseSettings = await adminJson("/api/admin/settings", "PATCH", { gameEnabled: false, redemptionDays: 5 });
    check(pauseSettings.response.status === 200 && pauseSettings.data.settings?.gameEnabled === false, "Admin can pause the game");
    const pausedSpin = await spin(TEST_MOBILES[4]);
    check(pausedSpin.response.status === 503 && pausedSpin.data.code === "GAME_PAUSED", "Spin is blocked while the game is paused");
    check((await countsFor(TEST_MOBILES[4])).spins === 0, "Paused spin creates no record");

    const resumeSettings = await adminJson("/api/admin/settings", "PATCH", { gameEnabled: true, redemptionDays: 5 });
    check(resumeSettings.response.status === 200 && resumeSettings.data.settings?.gameEnabled === true, "Admin can resume the game");
    await forcePrize("free_snack");
    const fiveDaySpin = await spin(TEST_MOBILES[5]);
    const fiveDayDelta = fiveDaySpin.data.result?.coupon
      ? (new Date(fiveDaySpin.data.result.coupon.expiresAt).getTime() - Date.now()) / 86_400_000
      : 0;
    check(fiveDayDelta > 4.9 && fiveDayDelta <= 5.01, "Coupon uses the configured validity (5 days)", `days=${fiveDayDelta.toFixed(3)}`);

    const badSettings = await adminJson("/api/admin/settings", "PATCH", { gameEnabled: true, redemptionDays: 0 });
    check(badSettings.response.status === 400, "Invalid coupon validity is rejected");

    section("7. Restore defaults");
    for (const prize of originalPrizes) {
      const restored = await patchPrize(prize);
      if (!restored.response.ok) throw new Error(`Restore failed for ${prize.prizeKey}: ${restored.data.error}`);
    }
    prizesChanged = false;
    const restoreSettings = await adminJson("/api/admin/settings", "PATCH", originalSettings);
    check(restoreSettings.response.status === 200, "Original game settings restored");

    const afterRestoreResponse = await api("/api/admin/prizes", { headers: adminHeaders() });
    const afterRestoreData = await readJson<{ prizes?: PrizeView[] }>(afterRestoreResponse);
    const restoredWeights = (afterRestoreData.prizes ?? []).map((prize) => `${prize.prizeKey}:${prize.weight}`).sort().join("|");
    const originalWeights = originalPrizes.map((prize) => `${prize.prizeKey}:${prize.weight}`).sort().join("|");
    check(restoredWeights === originalWeights, "All original prize weights are back in place");
  } finally {
    // Always restore and clean up, even after an assertion or network failure.
    try {
      if (cookie && originalPrizes.length > 0 && prizesChanged) {
        for (const prize of originalPrizes) {
          await patchPrize(prize);
        }
      }
      if (cookie) {
        await adminJson("/api/admin/settings", "PATCH", originalSettings);
      }
    } catch (error) {
      console.error("[smoke] Restore warning:", error);
    }
    try {
      await cleanup();
    } catch (error) {
      console.error("[smoke] Cleanup warning:", error);
    }
    await db.end();
  }

  console.log(`\nResult: ${passed} passed, ${failures.length} failed`);
  if (failures.length > 0) {
    console.error("Failures:");
    for (const failure of failures) console.error(` - ${failure}`);
    process.exit(1);
  }
}

main().catch((error) => {
  console.error("[smoke] Fatal error:", error);
  process.exit(1);
});
