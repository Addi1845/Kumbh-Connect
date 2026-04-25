import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import {
  sosAlertsTable,
  usersTable,
  groupsTable,
  announcementsTable,
} from "@workspace/db/schema";
import { eq, count, desc, and, gte, isNotNull } from "drizzle-orm";

const router: IRouter = Router();

router.get("/admin/stats", async (_req, res) => {
  const startOfDay = new Date();
  startOfDay.setUTCHours(0, 0, 0, 0);

  const [activeSosRow] = await db
    .select({ value: count() })
    .from(sosAlertsTable)
    .where(eq(sosAlertsTable.status, "active"));
  const [resolvedTodayRow] = await db
    .select({ value: count() })
    .from(sosAlertsTable)
    .where(and(eq(sosAlertsTable.status, "resolved"), gte(sosAlertsTable.resolvedAt, startOfDay)));
  const [usersRow] = await db.select({ value: count() }).from(usersTable);
  const [groupsRow] = await db.select({ value: count() }).from(groupsTable);
  const zones = await db
    .selectDistinct({ zone: usersTable.zone })
    .from(usersTable)
    .where(isNotNull(usersTable.zone));

  res.json({
    activeSos: Number(activeSosRow.value),
    resolvedToday: Number(resolvedTodayRow.value),
    totalUsers: Number(usersRow.value),
    totalGroups: Number(groupsRow.value),
    activeZones: zones.length,
  });
});

router.get("/admin/sos", async (_req, res) => {
  const rows = await db
    .select({
      alert: sosAlertsTable,
      user: usersTable,
    })
    .from(sosAlertsTable)
    .innerJoin(usersTable, eq(sosAlertsTable.userId, usersTable.id))
    .where(eq(sosAlertsTable.status, "active"))
    .orderBy(desc(sosAlertsTable.createdAt));
  res.json({
    alerts: rows.map((r) => ({
      id: r.alert.id,
      userId: r.alert.userId,
      userName: r.user.name || "Pilgrim",
      userPhone: r.user.phone,
      zone: r.alert.zone,
      gate: r.alert.gate,
      latitude: r.alert.latitude,
      longitude: r.alert.longitude,
      severity: r.alert.severity,
      status: r.alert.status,
      aiBrief: r.alert.aiBrief,
      createdAt: r.alert.createdAt,
      resolvedAt: r.alert.resolvedAt,
    })),
  });
});

router.get("/admin/announcements", async (_req, res) => {
  const rows = await db
    .select()
    .from(announcementsTable)
    .orderBy(desc(announcementsTable.createdAt))
    .limit(20);
  res.json({
    announcements: rows.map((r) => ({
      id: r.id,
      zone: r.zone,
      content: r.content,
      createdAt: r.createdAt,
    })),
  });
});

export default router;
