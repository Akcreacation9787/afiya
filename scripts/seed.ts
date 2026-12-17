import { config } from "dotenv";

config({ path: ".env.local" });
config();

async function main() {
  const { seedDatabase } = await import("../src/db/seed");
  const { getPool } = await import("../src/db/index");
  try {
    await seedDatabase();
    console.log("[seed] Done.");
  } finally {
    await getPool().end();
  }
}

main().catch((error) => {
  console.error("[seed] Failed:", error);
  process.exit(1);
});
