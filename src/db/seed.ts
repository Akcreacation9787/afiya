import bcrypt from "bcryptjs";
import { eq, notInArray } from "drizzle-orm";
import { DEFAULT_PRIZES } from "@/lib/prizes";
import { getDb } from "./index";
import { admins, prizes, settings } from "./schema";

const DEFAULT_SETTINGS: Record<string, string> = {
  redemption_days: "7",
  game_enabled: "true",
};

export async function seedDatabase() {
  const db = getDb();

  const adminEmail = (process.env.ADMIN_EMAIL ?? "").trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD ?? "";

  const existingAdmins = await db.select().from(admins).limit(1);
  if (existingAdmins.length === 0) {
    if (!adminEmail || adminPassword.length < 8) {
      throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD (8+ characters) before seeding.");
    }
    const passwordHash = await bcrypt.hash(adminPassword, 12);
    await db.insert(admins).values({
      email: adminEmail,
      name: "Store Admin",
      passwordHash,
    });
    console.log(`[seed] Created admin account: ${adminEmail}`);
  } else {
    console.log("[seed] Admin account already exists; skipped.");
  }

  const activeKeys = DEFAULT_PRIZES.map((prize) => prize.prizeKey);
  await db
    .update(prizes)
    .set({ isActive: false, weight: 0 })
    .where(notInArray(prizes.prizeKey, activeKeys));

  const existingPrizes = await db.select({ prizeKey: prizes.prizeKey }).from(prizes);
  const existingKeys = new Set(existingPrizes.map((row) => row.prizeKey));
  const missingPrizes = DEFAULT_PRIZES.filter((prize) => !existingKeys.has(prize.prizeKey));

  if (missingPrizes.length > 0) {
    await db.insert(prizes).values(missingPrizes);
    console.log(`[seed] Added ${missingPrizes.length} prize segment(s).`);
  } else {
    console.log("[seed] Prize segments already exist; skipped.");
  }

  for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) {
    const existing = await db.select().from(settings).where(eq(settings.key, key)).limit(1);
    if (existing.length === 0) {
      await db.insert(settings).values({ key, value });
    }
  }
  console.log("[seed] Settings are ready.");
}
