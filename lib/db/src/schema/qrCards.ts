import { pgTable, serial, text, integer, timestamp, jsonb } from "drizzle-orm/pg-core";
import { usersTable } from "./users";

export const qrCardsTable = pgTable("qr_cards", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => usersTable.id).notNull().unique(),
  token: text("token").notNull().unique(),
  familyName: text("family_name").notNull(),
  zone: text("zone"),
  gate: text("gate"),
  members: jsonb("members").notNull(),
  emergencyContact: jsonb("emergency_contact"),
  scanCount: integer("scan_count").default(0).notNull(),
  lastScanned: timestamp("last_scanned", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export type QrCard = typeof qrCardsTable.$inferSelect;
