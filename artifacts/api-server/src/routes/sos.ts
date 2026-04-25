import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { sosAlertsTable, usersTable } from "@workspace/db/schema";
import { eq, and, desc } from "drizzle-orm";
import { requireAuth } from "../middleware/auth";
import { generateSosAiBrief } from "../lib/gemini";

const router: IRouter = Router();

function serialize(row: any, user: any) {
  return {
    id: row.id,
    userId: row.userId,
    userName: user?.name || "Pilgrim",
    userPhone: user?.phone ?? null,
    zone: row.zone,
    gate: row.gate,
    latitude: row.latitude,
    longitude: row.longitude,
    severity: row.severity,
    status: row.status,
    aiBrief: row.aiBrief,
    createdAt: row.createdAt,
    resolvedAt: row.resolvedAt,
  };
}

router.post("/sos", requireAuth, async (req, res) => {
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, req.user!.uid)).limit(1);
  const zone = req.body?.zone ?? user?.zone ?? null;
  const gate = req.body?.gate ?? user?.gate ?? null;
  const latitude = req.body?.latitude ?? null;
  const longitude = req.body?.longitude ?? null;

  const aiBrief = await generateSosAiBrief({
    zone,
    gate,
    latitude,
    longitude,
    userName: user?.name,
  });

  const [alert] = await db
    .insert(sosAlertsTable)
    .values({
      userId: req.user!.uid,
      zone,
      gate,
      latitude,
      longitude,
      severity: aiBrief.urgency || "HIGH",
      status: "active",
      aiBrief,
    })
    .returning();
  res.json(serialize(alert, user));
});

router.get("/sos/active", requireAuth, async (req, res) => {
  const rows = await db
    .select({
      alert: sosAlertsTable,
      user: usersTable,
    })
    .from(sosAlertsTable)
    .innerJoin(usersTable, eq(sosAlertsTable.userId, usersTable.id))
    .where(and(eq(sosAlertsTable.userId, req.user!.uid), eq(sosAlertsTable.status, "active")))
    .orderBy(desc(sosAlertsTable.createdAt));
  res.json({ alerts: rows.map((r) => serialize(r.alert, r.user)) });
});

router.post("/sos/:id/resolve", requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  await db
    .update(sosAlertsTable)
    .set({ status: "resolved", resolvedAt: new Date() })
    .where(and(eq(sosAlertsTable.id, id), eq(sosAlertsTable.userId, req.user!.uid)));
  res.json({ success: true });
});

export default router;
