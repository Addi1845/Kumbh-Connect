import { Router, type IRouter } from "express";
import { nanoid } from "nanoid";
import { db } from "@workspace/db";
import { qrCardsTable } from "@workspace/db/schema";
import { eq, sql } from "drizzle-orm";
import { requireAuth } from "../middleware/auth";

const router: IRouter = Router();

function buildScanUrl(req: any, token: string): string {
  const proto = req.headers["x-forwarded-proto"] || "https";
  const host = req.headers["x-forwarded-host"] || req.headers.host;
  return `${proto}://${host}/scan/${token}`;
}

router.post("/qr/generate", requireAuth, async (req, res) => {
  const familyName = String(req.body?.familyName || "").trim();
  const members = Array.isArray(req.body?.members) ? req.body.members : [];
  if (!familyName || members.length === 0) {
    res.status(400).json({ error: "familyName and members required" });
    return;
  }
  const zone = req.body?.zone ?? null;
  const gate = req.body?.gate ?? null;
  const emergencyContact = req.body?.emergencyContact ?? null;

  const [existing] = await db
    .select()
    .from(qrCardsTable)
    .where(eq(qrCardsTable.userId, req.user!.uid))
    .limit(1);

  let card;
  if (existing) {
    [card] = await db
      .update(qrCardsTable)
      .set({ familyName, zone, gate, members, emergencyContact })
      .where(eq(qrCardsTable.id, existing.id))
      .returning();
  } else {
    const token = nanoid(12);
    [card] = await db
      .insert(qrCardsTable)
      .values({
        userId: req.user!.uid,
        token,
        familyName,
        zone,
        gate,
        members,
        emergencyContact,
      })
      .returning();
  }

  res.json({
    token: card!.token,
    scanUrl: buildScanUrl(req, card!.token),
    familyName: card!.familyName,
    zone: card!.zone,
    gate: card!.gate,
    members: card!.members,
    emergencyContact: card!.emergencyContact,
    scanCount: card!.scanCount,
    lastScanned: card!.lastScanned,
  });
});

router.get("/qr/mine", requireAuth, async (req, res) => {
  const [card] = await db
    .select()
    .from(qrCardsTable)
    .where(eq(qrCardsTable.userId, req.user!.uid))
    .limit(1);
  if (!card) {
    res.json({});
    return;
  }
  res.json({
    token: card.token,
    scanUrl: buildScanUrl(req, card.token),
    familyName: card.familyName,
    zone: card.zone,
    gate: card.gate,
    members: card.members,
    emergencyContact: card.emergencyContact,
    scanCount: card.scanCount,
    lastScanned: card.lastScanned,
  });
});

router.get("/qr/:token", async (req, res) => {
  const token = String(req.params.token || "");
  const [card] = await db.select().from(qrCardsTable).where(eq(qrCardsTable.token, token)).limit(1);
  if (!card) {
    res.status(404).json({ error: "Card not found" });
    return;
  }
  await db
    .update(qrCardsTable)
    .set({ scanCount: sql`${qrCardsTable.scanCount} + 1`, lastScanned: new Date() })
    .where(eq(qrCardsTable.id, card.id));
  res.json({
    familyName: card.familyName,
    zone: card.zone,
    gate: card.gate,
    members: card.members,
    emergencyContact: card.emergencyContact,
  });
});

export default router;
