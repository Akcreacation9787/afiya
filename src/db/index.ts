import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import * as schema from "./schema";

function buildPoolOptions() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not set. Copy .env.example to .env.local and fill it in.");
  }

  const url = new URL(connectionString);
  if (url.protocol !== "mysql:" && url.protocol !== "mysql2:") {
    throw new Error("DATABASE_URL must start with mysql://");
  }

  const sslMode = url.searchParams.get("ssl");
  const useSsl = sslMode === "true" || sslMode === "required" || sslMode === "1";

  return {
    host: url.hostname,
    port: Number(url.port || 3306),
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database: decodeURIComponent(url.pathname.replace(/^\//, "")),
    timezone: "Z",
    connectionLimit: 5,
    waitForConnections: true,
    enableKeepAlive: true,
    ...(useSsl ? { ssl: { rejectUnauthorized: false } } : {}),
  };
}

type DbPool = ReturnType<typeof mysql.createPool>;

function createDb(pool: DbPool) {
  return drizzle(pool, { schema, mode: "default" });
}

type Db = ReturnType<typeof createDb>;

const globalForDb = globalThis as unknown as {
  aafiyaPool?: DbPool;
  aafiyaDb?: Db;
};

export function getPool(): DbPool {
  if (!globalForDb.aafiyaPool) {
    globalForDb.aafiyaPool = mysql.createPool(buildPoolOptions());
  }
  return globalForDb.aafiyaPool;
}

export function getDb(): Db {
  if (!globalForDb.aafiyaDb) {
    globalForDb.aafiyaDb = createDb(getPool());
  }
  return globalForDb.aafiyaDb;
}
