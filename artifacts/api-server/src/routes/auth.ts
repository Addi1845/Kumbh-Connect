import { Router, type IRouter } from "express";
import bcrypt from "bcryptjs";
import { db } from "@workspace/db";
import { usersTable, otpsTable } from "@workspace/db/schema";
import { eq, and, desc, gt } from "drizzle-orm";
import { signToken } from "../lib/jwt";
import { requireAuth } from "../middleware/auth";

const router: IRouter = Router();

router.post("/auth/send-otp", async (req, res) => {
  const phone = String(req.body?.phone || "").trim();
  if (!/^\d{10}$/.test(phone)) {
    res.status(400).json({ error: "Phone must be 10 digits" });
    return;
  }
  const otp = String(Math.floor(100000 + Math.random() * 900000));
  const codeHash = await bcrypt.hash(otp, 8);
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000);
  await db.insert(otpsTable).values({ phone, codeHash, expiresAt });
  // Demo mode: return the OTP so the user can use it without Twilio
  res.json({ success: true, otp });
});

router.post("/auth/verify-otp", async (req, res) => {
  const phone = String(req.body?.phone || "").trim();
  const otp = String(req.body?.otp || "").trim();
  const name = req.body?.name ? String(req.body.name).trim() : null;
  const zone = req.body?.zone ? String(req.body.zone).trim() : null;
  const gate = req.body?.gate ? String(req.body.gate).trim() : null;

  if (!/^\d{10}$/.test(phone) || !/^\d{6}$/.test(otp)) {
    res.status(400).json({ error: "Invalid phone or OTP" });
    return;
  }

  const records = await db
    .select()
    .from(otpsTable)
    .where(and(eq(otpsTable.phone, phone), eq(otpsTable.used, false), gt(otpsTable.expiresAt, new Date())))
    .orderBy(desc(otpsTable.createdAt))
    .limit(5);

  let matched = false;
  for (const r of records) {
    if (await bcrypt.compare(otp, r.codeHash)) {
      matched = true;
      await db.update(otpsTable).set({ used: true }).where(eq(otpsTable.id, r.id));
      break;
    }
  }
  if (!matched) {
    res.status(401).json({ error: "Invalid or expired OTP" });
    return;
  }

  let [user] = await db.select().from(usersTable).where(eq(usersTable.phone, phone)).limit(1);
  if (!user) {
    [user] = await db
      .insert(usersTable)
      .values({ phone, name, zone, gate })
      .returning();
  } else if (name || zone || gate) {
    [user] = await db
      .update(usersTable)
      .set({
        name: name ?? user.name,
        zone: zone ?? user.zone,
        gate: gate ?? user.gate,
        lastSeen: new Date(),
      })
      .where(eq(usersTable.id, user.id))
      .returning();
  }

  const token = signToken({ uid: user!.id, phone: user!.phone });
  res.json({
    token,
    user: {
      id: user!.id,
      phone: user!.phone,
      name: user!.name,
      zone: user!.zone,
      gate: user!.gate,
      status: user!.status,
      lastSeen: user!.lastSeen,
    },
  });
});

router.get("/auth/me", requireAuth, async (req, res) => {
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, req.user!.uid)).limit(1);
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  res.json({
    id: user.id,
    phone: user.phone,
    name: user.name,
    zone: user.zone,
    gate: user.gate,
    status: user.status,
    lastSeen: user.lastSeen,
  });
});

export default router;
