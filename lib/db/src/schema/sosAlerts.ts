import { pgTable, serial, text, integer, timestamp, doublePrecision, jsonb } from "drizzle-orm/pg-core";
import { usersTable } from "./users";

export const sosAlertsTable = pgTable("sos_alerts", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => usersTable.id).notNull(),
  zone: text("zone"),
  gate: text("gate"),
  latitude: doublePrecision("latitude"),
  longitude: doublePrecision("longitude"),
  severity: text("severity").default("high").notNull(),
  status: text("status").default("active").notNull(),
  aiBrief: jsonb("ai_brief"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  resolvedAt: timestamp("resolved_at", { withTimezone: true }),
});

export type SosAlert = typeof sosAlertsTable.$inferSelect;
