import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { messagesTable, groupMembersTable, usersTable } from "@workspace/db/schema";
import { and, eq, desc } from "drizzle-orm";
import { requireAuth } from "../middleware/auth";

const router: IRouter = Router();

router.get("/messages/:groupId", requireAuth, async (req, res) => {
  const groupId = Number(req.params.groupId);
  const limit = Math.min(Number(req.query.limit) || 50, 200);
  if (!Number.isInteger(groupId)) {
    res.status(400).json({ error: "Invalid groupId" });
    return;
  }
  const [member] = await db
    .select()
    .from(groupMembersTable)
    .where(and(eq(groupMembersTable.groupId, groupId), eq(groupMembersTable.userId, req.user!.uid)))
    .limit(1);
  if (!member) {
    res.status(403).json({ error: "Not a member of this group" });
    return;
  }
  const rows = await db
    .select({
      id: messagesTable.id,
      groupId: messagesTable.groupId,
      senderId: messagesTable.senderId,
      content: messagesTable.content,
      deliveryMode: messagesTable.deliveryMode,
      hops: messagesTable.hops,
      createdAt: messagesTable.createdAt,
      senderName: usersTable.name,
    })
    .from(messagesTable)
    .innerJoin(usersTable, eq(messagesTable.senderId, usersTable.id))
    .where(eq(messagesTable.groupId, groupId))
    .orderBy(desc(messagesTable.createdAt))
    .limit(limit);
  res.json({
    messages: rows.reverse().map((m) => ({
      id: m.id,
      groupId: m.groupId,
      senderId: m.senderId,
      senderName: m.senderName || "Pilgrim",
      content: m.content,
      deliveryMode: m.deliveryMode,
      hops: m.hops,
      createdAt: m.createdAt,
    })),
  });
});

router.post("/messages", requireAuth, async (req, res) => {
  const groupId = Number(req.body?.groupId);
  const content = String(req.body?.content || "").trim();
  const deliveryMode = (req.body?.deliveryMode as string) || "wifi";
  if (!Number.isInteger(groupId) || !content) {
    res.status(400).json({ error: "groupId and content required" });
    return;
  }
  const [member] = await db
    .select()
    .from(groupMembersTable)
    .where(and(eq(groupMembersTable.groupId, groupId), eq(groupMembersTable.userId, req.user!.uid)))
    .limit(1);
  if (!member) {
    res.status(403).json({ error: "Not a member of this group" });
    return;
  }
  const [msg] = await db
    .insert(messagesTable)
    .values({ groupId, senderId: req.user!.uid, content, deliveryMode })
    .returning();
  const [sender] = await db.select().from(usersTable).where(eq(usersTable.id, req.user!.uid)).limit(1);
  res.json({
    id: msg!.id,
    groupId: msg!.groupId,
    senderId: msg!.senderId,
    senderName: sender?.name || "Pilgrim",
    content: msg!.content,
    deliveryMode: msg!.deliveryMode,
    hops: msg!.hops,
    createdAt: msg!.createdAt,
  });
});

export default router;
