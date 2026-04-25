import { Router, type IRouter } from "express";
import { customAlphabet } from "nanoid";
import { db } from "@workspace/db";
import { groupsTable, groupMembersTable, usersTable } from "@workspace/db/schema";
import { eq, count } from "drizzle-orm";
import { requireAuth } from "../middleware/auth";

const router: IRouter = Router();
const codeGen = customAlphabet("ABCDEFGHJKLMNPQRSTUVWXYZ23456789", 6);

router.post("/groups/create", requireAuth, async (req, res) => {
  const groupName = String(req.body?.groupName || "").trim();
  if (!groupName) {
    res.status(400).json({ error: "groupName required" });
    return;
  }
  const code = codeGen();
  const [group] = await db
    .insert(groupsTable)
    .values({ name: groupName, code, createdBy: req.user!.uid })
    .returning();
  await db.insert(groupMembersTable).values({ groupId: group!.id, userId: req.user!.uid, role: "owner" });
  const [{ value: memberCount }] = await db
    .select({ value: count() })
    .from(groupMembersTable)
    .where(eq(groupMembersTable.groupId, group!.id));
  res.json({ id: group!.id, name: group!.name, code: group!.code, memberCount: Number(memberCount) });
});

router.post("/groups/join", requireAuth, async (req, res) => {
  const code = String(req.body?.code || "").trim().toUpperCase();
  if (!code) {
    res.status(400).json({ error: "code required" });
    return;
  }
  const [group] = await db.select().from(groupsTable).where(eq(groupsTable.code, code)).limit(1);
  if (!group) {
    res.status(404).json({ error: "Group not found" });
    return;
  }
  const existing = await db
    .select()
    .from(groupMembersTable)
    .where(eq(groupMembersTable.userId, req.user!.uid))
    .limit(1);
  if (existing.length === 0) {
    await db.insert(groupMembersTable).values({ groupId: group.id, userId: req.user!.uid });
  }
  const [{ value: memberCount }] = await db
    .select({ value: count() })
    .from(groupMembersTable)
    .where(eq(groupMembersTable.groupId, group.id));
  res.json({ id: group.id, name: group.name, code: group.code, memberCount: Number(memberCount) });
});

router.get("/groups/mine", requireAuth, async (req, res) => {
  const [membership] = await db
    .select()
    .from(groupMembersTable)
    .where(eq(groupMembersTable.userId, req.user!.uid))
    .limit(1);
  if (!membership) {
    res.json({ group: null, members: [] });
    return;
  }
  const [group] = await db.select().from(groupsTable).where(eq(groupsTable.id, membership.groupId)).limit(1);
  const members = await db
    .select({
      id: usersTable.id,
      name: usersTable.name,
      phone: usersTable.phone,
      zone: usersTable.zone,
      gate: usersTable.gate,
      status: usersTable.status,
      lastSeen: usersTable.lastSeen,
      role: groupMembersTable.role,
    })
    .from(groupMembersTable)
    .innerJoin(usersTable, eq(groupMembersTable.userId, usersTable.id))
    .where(eq(groupMembersTable.groupId, membership.groupId));
  const memberCount = members.length;
  res.json({
    group: { id: group!.id, name: group!.name, code: group!.code, memberCount },
    members: members.map((m) => ({
      id: m.id,
      name: m.name || "Pilgrim",
      phone: m.phone,
      zone: m.zone,
      gate: m.gate,
      status: m.status,
      role: m.role,
      lastSeen: m.lastSeen,
    })),
  });
});

export default router;
