import {
  boolean,
  index,
  int,
  mysqlEnum,
  mysqlTable,
  timestamp,
  uniqueIndex,
  varchar,
} from "drizzle-orm/mysql-core";

export const admins = mysqlTable("admins", {
  id: int("id").autoincrement().primaryKey(),
  email: varchar("email", { length: 191 }).notNull().unique(),
  name: varchar("name", { length: 80 }).notNull(),
  passwordHash: varchar("password_hash", { length: 255 }).notNull(),
  createdAt: timestamp("created_at", { mode: "date" }).defaultNow().notNull(),
});

export const customers = mysqlTable("customers", {
  id: int("id").autoincrement().primaryKey(),
  mobile: varchar("mobile", { length: 15 }).notNull().unique(),
  rulesAcceptedAt: timestamp("rules_accepted_at", { mode: "date" }).notNull(),
  createdAt: timestamp("created_at", { mode: "date" }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { mode: "date" }).defaultNow().onUpdateNow().notNull(),
});

export const prizes = mysqlTable("prizes", {
  id: int("id").autoincrement().primaryKey(),
  prizeKey: varchar("prize_key", { length: 32 }).notNull().unique(),
  name: varchar("name", { length: 80 }).notNull(),
  description: varchar("description", { length: 180 }).notNull(),
  icon: varchar("icon", { length: 24 }).notNull(),
  color: varchar("color", { length: 9 }).notNull(),
  textColor: varchar("text_color", { length: 9 }).notNull(),
  /** Relative weight in basis points. 10000 = 100%. */
  weight: int("weight").notNull().default(0),
  isWin: boolean("is_win").notNull().default(true),
  isActive: boolean("is_active").notNull().default(true),
  sortOrder: int("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { mode: "date" }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { mode: "date" }).defaultNow().onUpdateNow().notNull(),
});

export const spins = mysqlTable(
  "spins",
  {
    id: int("id").autoincrement().primaryKey(),
    customerId: int("customer_id")
      .notNull()
      .references(() => customers.id),
    prizeId: int("prize_id")
      .notNull()
      .references(() => prizes.id),
    mobile: varchar("mobile", { length: 15 }).notNull(),
    prizeName: varchar("prize_name", { length: 80 }).notNull(),
    prizeIcon: varchar("prize_icon", { length: 24 }).notNull(),
    createdAt: timestamp("created_at", { mode: "date" }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("spins_customer_unique").on(table.customerId),
    index("spins_created_at_idx").on(table.createdAt),
  ],
);

export const coupons = mysqlTable(
  "coupons",
  {
    id: int("id").autoincrement().primaryKey(),
    code: varchar("code", { length: 24 }).notNull(),
    spinId: int("spin_id")
      .notNull()
      .references(() => spins.id),
    customerId: int("customer_id")
      .notNull()
      .references(() => customers.id),
    prizeId: int("prize_id")
      .notNull()
      .references(() => prizes.id),
    status: mysqlEnum("status", ["active", "redeemed", "expired"]).notNull().default("active"),
    expiresAt: timestamp("expires_at", { mode: "date" }).notNull(),
    redeemedAt: timestamp("redeemed_at", { mode: "date" }),
    redeemedByAdminId: int("redeemed_by_admin_id").references(() => admins.id),
    createdAt: timestamp("created_at", { mode: "date" }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("coupons_code_unique").on(table.code),
    uniqueIndex("coupons_spin_unique").on(table.spinId),
    index("coupons_status_idx").on(table.status),
    index("coupons_expires_at_idx").on(table.expiresAt),
  ],
);

export const settings = mysqlTable("settings", {
  key: varchar("key", { length: 64 }).primaryKey(),
  value: varchar("value", { length: 255 }).notNull(),
});

export type Admin = typeof admins.$inferSelect;
export type Customer = typeof customers.$inferSelect;
export type Prize = typeof prizes.$inferSelect;
export type Spin = typeof spins.$inferSelect;
export type Coupon = typeof coupons.$inferSelect;
