import { useEffect, useRef, useState } from "react";
import { PageShell } from "@/components/PageShell";
import { Icon } from "@/components/Icon";
import {
  useCreateGroup,
  useGetMyGroup,
  useJoinGroup,
  useListMessages,
  useSendMessage,
} from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth";

function CreateOrJoin() {
  const [tab, setTab] = useState<"create" | "join">("create");
  const [groupName, setGroupName] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const create = useCreateGroup();
  const join = useJoinGroup();

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!groupName.trim()) return;
    try {
      await create.mutateAsync({ data: { groupName: groupName.trim() } });
    } catch (err: any) {
      setError(err?.message || "Failed");
    }
  }
  async function handleJoin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!code.trim()) return;
    try {
      await join.mutateAsync({ data: { code: code.trim().toUpperCase() } });
    } catch (err: any) {
      setError(err?.message || "Failed to join");
    }
  }

  return (
    <div className="max-w-md mx-auto mt-10 bg-white border border-[var(--color-border-subtle)] rounded-2xl p-6 shadow-card">
      <h2 className="font-serif text-2xl text-center">Family Group</h2>
      <p className="text-sm text-center text-[var(--color-on-surface-variant)] mt-1">
        Stay in touch with the people who walk with you.
      </p>
      <div className="mt-5 grid grid-cols-2 rounded-lg bg-[var(--color-surface-container)] p-1 text-sm">
        <button
          onClick={() => setTab("create")}
          className={
            "py-2 rounded-md font-medium " +
            (tab === "create" ? "bg-white shadow text-[var(--color-on-surface)]" : "text-[var(--color-on-surface-variant)]")
          }
        >
          Create Group
        </button>
        <button
          onClick={() => setTab("join")}
          className={
            "py-2 rounded-md font-medium " +
            (tab === "join" ? "bg-white shadow text-[var(--color-on-surface)]" : "text-[var(--color-on-surface-variant)]")
          }
        >
          Join Group
        </button>
      </div>
      {error && (
        <div className="mt-4 px-3 py-2 rounded-lg text-sm bg-[var(--color-error-container)] text-[var(--color-error)]">
          {error}
        </div>
      )}
      {tab === "create" ? (
        <form onSubmit={handleCreate} className="mt-5 space-y-3">
          <input
            value={groupName}
            onChange={(e) => setGroupName(e.target.value)}
            placeholder="Sharma Family"
            className="w-full rounded-lg border border-[var(--color-border-subtle)] px-3 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-saffron)]/40"
          />
          <button
            type="submit"
            disabled={create.isPending}
            className="w-full rounded-lg bg-[var(--color-saffron)] text-white py-3 font-medium hover:bg-[#A34800] disabled:opacity-60"
          >
            {create.isPending ? "Creating..." : "Create"}
          </button>
          {(create.data as any)?.code && (
            <div className="rounded-lg bg-[var(--color-surface-container)] px-4 py-3 text-center">
              <div className="text-[11px] uppercase tracking-wider text-[var(--color-on-surface-variant)]">
                Share this code
              </div>
              <div className="mt-1 font-mono font-bold text-3xl text-[var(--color-saffron)]">
                {(create.data as any).code}
              </div>
            </div>
          )}
        </form>
      ) : (
        <form onSubmit={handleJoin} className="mt-5 space-y-3">
          <input
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="ABC123"
            maxLength={8}
            className="w-full rounded-lg border border-[var(--color-border-subtle)] px-3 py-3 text-sm font-mono uppercase tracking-widest text-center focus:outline-none focus:ring-2 focus:ring-[var(--color-saffron)]/40"
          />
          <button
            type="submit"
            disabled={join.isPending}
            className="w-full rounded-lg bg-[var(--color-saffron)] text-white py-3 font-medium hover:bg-[#A34800] disabled:opacity-60"
          >
            {join.isPending ? "Joining..." : "Join Group"}
          </button>
        </form>
      )}
    </div>
  );
}

function DeliveryBanner() {
  const online = navigator.onLine;
  if (!online) {
    return (
      <div className="bg-[var(--color-surface-container-highest)] text-[var(--color-on-surface-variant)] text-[11px] tracking-[0.14em] uppercase font-semibold py-1.5 px-4 flex items-center gap-2 justify-center">
        <Icon name="cloud_off" style={{ fontSize: 16 }} /> Offline · Messages queued
      </div>
    );
  }
  return (
    <div className="bg-emerald-50 text-emerald-800 text-[11px] tracking-[0.14em] uppercase font-semibold py-1.5 px-4 flex items-center gap-2 justify-center">
      <Icon name="wifi" style={{ fontSize: 16 }} /> Wi-Fi · Sending via Internet
    </div>
  );
}

export default function ChatPage() {
  const { user } = useAuth();
  const { data: groupData } = useGetMyGroup();
  const group = (groupData as any)?.group;
  const members = (groupData as any)?.members ?? [];
  const groupId = group?.id;
  const { data: msgData } = useListMessages(
    groupId ?? 0,
    { limit: 100 },
    { query: { enabled: !!groupId, refetchInterval: 3_000 } },
  );
  const messages = (msgData as any)?.messages ?? [];
  const send = useSendMessage();
  const [text, setText] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages.length]);

  if (!group) {
    return (
      <PageShell>
        <CreateOrJoin />
      </PageShell>
    );
  }

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    const v = text.trim();
    if (!v || !groupId) return;
    setText("");
    try {
      await send.mutateAsync({ data: { groupId, content: v, deliveryMode: "wifi" } });
    } catch {
      setText(v);
    }
  }

  const onlineCount = members.filter((m: any) => m.status === "safe").length;

  return (
    <PageShell className="!pb-0">
      <div className="bg-white border-b border-[var(--color-border-subtle)] sticky top-16 z-30">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center gap-3">
          <div className="h-10 w-10 rounded-full bg-[var(--color-saffron)] text-white flex items-center justify-center font-semibold">
            {group.name.slice(0, 1)}
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-serif text-lg leading-tight truncate">{group.name}</div>
            <div className="flex items-center gap-2 text-xs text-[var(--color-on-surface-variant)]">
              <span className="font-mono px-2 py-0.5 rounded-full border border-[var(--color-border-subtle)]">
                {group.code}
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                {onlineCount} of {members.length} online
              </span>
            </div>
          </div>
          <Icon name="more_vert" className="text-[var(--color-on-surface-variant)]" />
        </div>
        <DeliveryBanner />
      </div>

      <div ref={scrollRef} className="max-w-3xl mx-auto px-4 pt-5 pb-24 overflow-y-auto" style={{ maxHeight: "calc(100vh - 220px)" }}>
        <div className="text-center text-[11px] tracking-[0.18em] uppercase text-[var(--color-on-surface-variant)] mb-4">
          Today
        </div>
        <ul className="space-y-3">
          {messages.length === 0 && (
            <li className="text-center text-sm text-[var(--color-on-surface-variant)] py-10">
              No messages yet — say something to your group.
            </li>
          )}
          {messages.map((m: any) => {
            const sent = m.senderId === user?.id;
            return (
              <li key={m.id} className={"flex flex-col " + (sent ? "items-end" : "items-start")}>
                {!sent && (
                  <div className="text-[10px] tracking-[0.16em] uppercase font-semibold text-[var(--color-on-surface-variant)] mb-1">
                    {m.senderName}
                  </div>
                )}
                <div
                  className={
                    "max-w-[75%] px-4 py-2.5 rounded-xl " +
                    (sent
                      ? "bg-[var(--color-saffron)] text-white rounded-tr-sm"
                      : "bg-white border border-[var(--color-border-subtle)] rounded-tl-sm text-[var(--color-on-surface)]")
                  }
                >
                  <div className="text-sm whitespace-pre-wrap">{m.content}</div>
                </div>
                <div
                  className={
                    "mt-1 flex items-center gap-1 text-[10px] tracking-[0.16em] uppercase " +
                    (sent ? "text-[var(--color-on-surface-variant)]" : "text-[var(--color-secondary)]")
                  }
                >
                  <span>
                    {new Date(m.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </span>
                  <Icon name={m.deliveryMode === "mesh" ? "sensors" : m.deliveryMode === "sms" ? "sms" : "wifi"} style={{ fontSize: 12 }} />
                  <span>{m.deliveryMode}</span>
                  {sent && <Icon name="done_all" style={{ fontSize: 12 }} />}
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      <form
        onSubmit={handleSend}
        className="fixed left-0 right-0 bottom-16 md:bottom-0 z-30 bg-white border-t border-[var(--color-border-subtle)]"
      >
        <div className="max-w-3xl mx-auto px-3 py-2 flex items-center gap-2">
          <button type="button" className="h-10 w-10 rounded-full text-[var(--color-on-surface-variant)] hover:bg-[var(--color-surface-container)] flex items-center justify-center">
            <Icon name="add" />
          </button>
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Message group..."
            className="flex-1 rounded-full border border-[var(--color-border-subtle)] bg-[var(--color-surface-container-low)] px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-saffron)]/40"
          />
          <button
            type="submit"
            disabled={!text.trim() || send.isPending}
            className="h-10 w-10 rounded-full bg-[var(--color-saffron)] hover:bg-[#A34800] text-white flex items-center justify-center disabled:opacity-50"
          >
            <Icon name="send" filled style={{ fontSize: 20 }} />
          </button>
        </div>
      </form>
    </PageShell>
  );
}
