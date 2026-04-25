import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { announcementsTable } from "@workspace/db/schema";
import { eq, desc, or } from "drizzle-orm";
import { requireAuth, optionalAuth } from "../middleware/auth";

const router: IRouter = Router();

router.get("/announcements", optionalAuth, async (req, res) => {
  const zone = req.query.zone ? String(req.query.zone) : undefined;
  const where = zone
    ? or(eq(announcementsTable.zone, zone), eq(announcementsTable.zone, "ALL"))
    : undefined;
  const rows = await db
    .select()
    .from(announcementsTable)
    .where(where as any)
    .orderBy(desc(announcementsTable.createdAt))
    .limit(50);
  res.json({
    announcements: rows.map((r) => ({
      id: r.id,
      zone: r.zone,
      content: r.content,
      createdAt: r.createdAt,
    })),
  });
});

router.post("/announcements", requireAuth, async (req, res) => {
  const content = String(req.body?.content || "").trim();
  const zone = String(req.body?.zone || "ALL").trim();
  if (!content) {
    res.status(400).json({ error: "content required" });
    return;
  }
  const [row] = await db.insert(announcementsTable).values({ zone, content }).returning();
  res.json({ id: row!.id, zone: row!.zone, content: row!.content, createdAt: row!.createdAt });
});

export default router;
