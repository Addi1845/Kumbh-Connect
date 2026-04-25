import { Link } from "wouter";
import { PageShell } from "@/components/PageShell";
import { AnnouncementBanner } from "@/components/AnnouncementBanner";
import { Icon } from "@/components/Icon";
import { useAuth } from "@/lib/auth";
import { useGetMyGroup, useListMessages } from "@workspace/api-client-react";

function MeshStatus() {
  return (
    <div className="bg-white border border-[var(--color-border-subtle)] rounded-xl px-4 py-3 mt-5 flex items-center justify-between text-sm shadow-card">
      <div className="flex items-center gap-2">
        <span className="h-2 w-2 rounded-full bg-emerald-500" />
        <span className="font-medium">Connected</span>
      </div>
      <div className="h-5 w-px bg-[var(--color-border-subtle)]" />
      <div className="flex items-center gap-2 text-[var(--color-on-surface-variant)]">
        <Icon name="hub" style={{ fontSize: 18 }} />
        <span>247 nodes</span>
      </div>
      <div className="h-5 w-px bg-[var(--color-border-subtle)]" />
      <div className="flex items-center gap-2 text-[var(--color-saffron)]">
        <Icon name="sync" style={{ fontSize: 18 }} />
        <span>Sync live</span>
      </div>
    </div>
  );
}

function SosCard() {
  return (
    <div className="bg-white border border-[var(--color-border-subtle)] rounded-xl p-6 shadow-card relative overflow-hidden">
      <div className="absolute left-0 top-0 bottom-0 w-1 bg-[var(--color-vermillion)]" />
      <h3 className="font-serif text-xl text-[var(--color-on-surface)]">Emergency Assistance</h3>
      <p className="text-sm text-[var(--color-on-surface-variant)]">Press for 3 seconds to alert the safety team</p>
      <div className="mt-6 flex flex-col items-center">
        <div className="relative h-32 w-32 flex items-center justify-center">
          <span className="absolute inset-0 rounded-full border-2 border-dashed border-[var(--color-vermillion)]/40 spin-slow" />
          <span className="absolute inset-3 rounded-full border-2 border-[var(--color-vermillion)]/20" />
          <Link
            href="/sos"
            className="relative w-20 h-20 rounded-full bg-[var(--color-vermillion)] text-white flex flex-col items-center justify-center shadow-lg shadow-red-900/30 hover:scale-105 transition"
          >
            <Icon name="emergency" filled style={{ fontSize: 26 }} />
            <span className="text-[10px] font-bold tracking-widest mt-0.5">SOS</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

function FamilyGroupCard({ group, members }: any) {
  const overflow = Math.max(0, members.length - 3);
  if (!group) {
    return (
      <div className="bg-white border border-[var(--color-border-subtle)] rounded-xl p-6 shadow-card">
        <h3 className="font-serif text-xl">Family Group</h3>
        <p className="text-sm text-[var(--color-on-surface-variant)] mt-1">
          You're not in a group yet. Create one to start sharing your status, or join an existing group with a code.
        </p>
        <div className="mt-5 flex flex-col gap-2">
          <Link
            href="/chat"
            className="rounded-lg bg-[var(--color-saffron)] hover:bg-[#A34800] text-white text-sm font-medium py-3 text-center"
          >
            Create or Join Group
          </Link>
        </div>
      </div>
    );
  }
  return (
    <div className="bg-white border border-[var(--color-border-subtle)] rounded-xl p-6 shadow-card relative overflow-hidden">
      <div className="absolute left-0 top-0 bottom-0 w-1 bg-[var(--color-saffron)]" />
      <div className="flex items-start justify-between">
        <div>
          <div className="text-[11px] tracking-[0.14em] uppercase font-semibold text-[var(--color-on-surface-variant)]">
            Family Group
          </div>
          <div className="font-serif text-xl mt-1">{group.name}</div>
          <div className="text-xs text-[var(--color-on-surface-variant)] mt-0.5">
            Code <span className="font-mono font-semibold text-[var(--color-on-surface)]">{group.code}</span>
            {" · "}
            {group.memberCount} members
          </div>
        </div>
        <Icon name="group" className="text-[var(--color-saffron)]" />
      </div>
      <div className="mt-4 flex items-center gap-2">
        <div className="flex -space-x-2">
          {members.slice(0, 3).map((m: any) => (
            <div
              key={m.id}
              title={m.name}
              className="h-9 w-9 rounded-full bg-[var(--color-surface-container-high)] border-2 border-white flex items-center justify-center text-xs font-semibold text-[var(--color-on-surface)]"
            >
              {(m.name || "P").slice(0, 1).toUpperCase()}
            </div>
          ))}
          {overflow > 0 && (
            <div className="h-9 w-9 rounded-full bg-[var(--color-saffron)] text-white border-2 border-white flex items-center justify-center text-xs font-semibold">
              +{overflow}
            </div>
          )}
        </div>
      </div>
      <Link
        href="/chat"
        className="mt-5 block w-full text-center rounded-lg bg-[var(--color-saffron)] hover:bg-[#A34800] text-white text-sm font-medium py-3"
      >
        Open Chat
      </Link>
    </div>
  );
}

function IdentityCard() {
  return (
    <div className="bg-white border border-[var(--color-border-subtle)] rounded-xl p-5 shadow-card">
      <div className="text-[11px] tracking-[0.14em] uppercase font-semibold text-[var(--color-on-surface-variant)]">
        Your identity
      </div>
      <div className="mt-3 flex items-center gap-3">
        <div className="h-16 w-16 rounded-lg bg-[var(--color-surface-container)] flex items-center justify-center text-[var(--color-saffron)]">
          <Icon name="qr_code_2" style={{ fontSize: 36 }} />
        </div>
        <div className="text-sm text-[var(--color-on-surface-variant)]">
          Scannable family card linked to your phone
        </div>
      </div>
      <Link href="/qr" className="mt-4 inline-flex items-center gap-1 text-sm text-[var(--color-saffron)] font-medium">
        Manage QR Card <Icon name="arrow_forward" style={{ fontSize: 16 }} />
      </Link>
    </div>
  );
}

function StatusCard({ user }: any) {
  return (
    <div className="bg-white border border-[var(--color-border-subtle)] rounded-xl p-5 shadow-card">
      <div className="text-[11px] tracking-[0.14em] uppercase font-semibold text-[var(--color-on-surface-variant)]">
        Status
      </div>
      <div className="mt-2 font-serif text-2xl text-[var(--color-secondary)]">Safe</div>
      <div className="text-xs text-[var(--color-on-surface-variant)] mt-1">
        Last sync: just now {user?.zone ? `· ${user.zone}` : ""}
      </div>
    </div>
  );
}

function RecentActivity({ groupId }: { groupId: number | undefined }) {
  const { data } = useListMessages(groupId ?? 0, { limit: 3 }, {
    query: { enabled: !!groupId },
  });
  const messages = (data as any)?.messages ?? [];
  return (
    <div className="bg-white border border-[var(--color-border-subtle)] rounded-xl p-5 shadow-card">
      <div className="flex items-center justify-between">
        <h3 className="font-serif text-xl">Recent Activity</h3>
        <Link href="/chat" className="text-sm text-[var(--color-saffron)] font-medium">
          View all
        </Link>
      </div>
      <ul className="mt-3 divide-y divide-[var(--color-border-subtle)]">
        {messages.length === 0 && (
          <li className="py-4 text-sm text-[var(--color-on-surface-variant)]">No recent messages.</li>
        )}
        {messages.slice(-3).reverse().map((m: any) => (
          <li key={m.id} className="py-3 flex items-start gap-3">
            <div className="h-9 w-9 rounded-full bg-[var(--color-surface-container)] text-[var(--color-saffron)] flex items-center justify-center">
              <Icon name="chat_bubble" filled style={{ fontSize: 18 }} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium truncate">
                {m.senderName}: {m.content}
              </div>
              <div className="text-xs text-[var(--color-on-surface-variant)]">
                {new Date(m.createdAt).toLocaleString()}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const { data } = useGetMyGroup({ query: { refetchInterval: 15_000 } });
  const group = (data as any)?.group;
  const members = (data as any)?.members ?? [];

  return (
    <PageShell>
      <AnnouncementBanner />
      <div className="max-w-6xl mx-auto px-4">
        <div className="mt-6">
          <h1 className="font-serif text-3xl">Namaste, {user?.name || "pilgrim"}</h1>
          <p className="text-sm text-[var(--color-on-surface-variant)]">
            {user?.zone ? `${user.zone}` : "Zone not set"} · {user?.gate ? `Gate ${user.gate}` : "Gate not set"}
          </p>
        </div>
        <MeshStatus />
        <div className="mt-6 grid md:grid-cols-2 gap-5">
          <SosCard />
          <FamilyGroupCard group={group} members={members} />
        </div>
        <div className="mt-5 grid md:grid-cols-2 gap-5">
          <IdentityCard />
          <StatusCard user={user} />
        </div>
        <div className="mt-5">
          <RecentActivity groupId={group?.id} />
        </div>
      </div>
    </PageShell>
  );
}
