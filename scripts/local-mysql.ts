import { mkdirSync, writeFileSync } from "node:fs";
import { config } from "dotenv";
import { createDB } from "mysql-memory-server";

config({ path: ".env.local" });
config();

async function main() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) throw new Error("DATABASE_URL is not set in .env.local");

  const url = new URL(databaseUrl);
  const port = Number(url.port || 3307);
  const dbName = decodeURIComponent(url.pathname.replace(/^\//, ""));
  const username = decodeURIComponent(url.username || "root");

  console.log(`[local-mysql] Starting MySQL 8.4 for "${dbName}" on 127.0.0.1:${port}...`);
  const db = await createDB({
    version: "8.4.x",
    dbName,
    port,
    username,
    xEnabled: "OFF",
    logLevel: "WARN",
  });

  mkdirSync(".local", { recursive: true });
  writeFileSync(
    ".local/mysql-status.json",
    JSON.stringify({ port: db.port, dbName: db.dbName, username: db.username, version: db.mysql.version }, null, 2),
  );
  console.log(`[local-mysql] READY mysql=${db.mysql.version} port=${db.port} db=${db.dbName} user=${db.username}`);

  let stopping = false;
  const stop = async () => {
    if (stopping) return;
    stopping = true;
    console.log("[local-mysql] Stopping...");
    await db.stop();
    process.exit(0);
  };
  process.on("SIGINT", stop);
  process.on("SIGTERM", stop);
  setInterval(() => {}, 60_000);
}

main().catch((error) => {
  console.error("[local-mysql] Failed:", error);
  process.exit(1);
});
