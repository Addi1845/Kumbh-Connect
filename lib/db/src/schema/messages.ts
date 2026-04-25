import { pgTable, serial, text, integer, timestamp } from "drizzle-orm/pg-core";
import { groupsTable } from "./groups";
import { usersTable } from "./users";

export const messagesTable = pgTable("messages", {
  id: serial("id").primaryKey(),
  groupId: integer("group_id").references(() => groupsTable.id, { onDelete: "cascade" }).notNull(),
  senderId: integer("sender_id").references(() => usersTable.id).notNull(),
  content: text("content").notNull(),
  deliveryMode: text("delivery_mode").default("wifi").notNull(),
  hops: integer("hops").default(0).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export type Message = typeof messagesTable.$inferSelect;
