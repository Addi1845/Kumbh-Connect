import { useState } from "react";
import { PageShell } from "@/components/PageShell";
import { Icon } from "@/components/Icon";
import { SosMap } from "@/components/SosMap";
import {
  useCreateAnnouncement,
  useGetAdminAnnouncements,
  useGetAdminSos,
  useGetAdminStats,
  useResolveSos,
} from "@workspace/api-client-react";

function StatBox({ label, value, icon, accent }: { label: string; value: number; icon: string; accent?: string }) {
  return (
    <div className="bg-white border border-[var(--color-border-subtle)] rounded-xl p-5 shadow-card">
      <div className="flex items-center gap-3">
        <div
          className="h-10 w-10 rounded-full flex items-center justify-center"
          style={{ background: accent || "var(--color-surface-container)", color: accent ? "#fff" : "var(--color-saffron)" }}
        >
          <Icon name={icon} filled />
        </div>
        <div>
          <div className="font-serif text-2xl leading-none">{value}</div>
          <div className="text-[11px] tracking-[0.14em] uppercase text-[var(--color-on-surface-variant)] mt-1">
            {label}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminPage() {
  const { data: stats } = useGetAdminStats({ query: { refetchInterval: 10_000 } });
  const { data: sos, refetch: refetchSos } = useGetAdminSos({ query: { refetchInterval: 5_000 } });
  const { data: announcements, refetch: refetchAnn } = useGetAdminAnnouncements({
    query: { refetchInterval: 30_000 },
  });
  const create = useCreateAnnouncement();
  const resolve = useResolveSos();
  const [zone, setZone] = useState("ALL");
  const [content, setContent] = useState("");

  async function broadcast(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim()) return;
    await create.mutateAsync({ data: { zone: zone || "ALL", content: content.trim() } });
    setContent("");
    await refetchAnn();
  }

  const s = (stats as any) || {};

  return (
    <PageShell>
      <div className="max-w-6xl mx-auto px-4 pt-6">
        <div className="flex items-center gap-3">
          <Icon name="admin_panel_settings" filled className="text-[var(--color-saffron)]" style={{ fontSize: 32 }} />
          <div>
            <h1 className="font-serif text-3xl">Command Centre</h1>
            <p className="text-sm text-[var(--color-on-surface-variant)]">
              Live overview of pilgrim safety and emergency response.
            </p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 md:grid-cols-5 gap-4">
          <StatBox label="Active SOS" value={s.activeSos ?? 0} icon="emergency" accent="var(--color-vermillion)" />
          <StatBox label="Resolved today" value={s.resolvedToday ?? 0} icon="check_circle" />
          <StatBox label="Total users" value={s.totalUsers ?? 0} icon="group" />
          <StatBox label="Total groups" value={s.totalGroups ?? 0} icon="diversity_3" />
          <StatBox label="Active zones" value={s.activeZones ?? 0} icon="public" />
        </div>

        <div className="mt-8">
          <SosMap alerts={(sos as any)?.alerts ?? []} />
        </div>

        <div className="mt-8 grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <h2 className="font-serif text-2xl">Active SOS Alerts</h2>
            <div className="mt-3 bg-white border border-[var(--color-border-subtle)] rounded-xl divide-y divide-[var(--color-border-subtle)] shadow-card">
              {((sos as any)?.alerts ?? []).length === 0 && (
                <div className="px-4 py-8 text-center text-sm text-[var(--color-on-surface-variant)]">
                  No active alerts.
                </div>
              )}
              {((sos as any)?.alerts ?? []).map((a: any) => (
                <div key={a.id} className="px-4 py-4 flex items-start gap-4">
                  <div className="h-10 w-10 rounded-full bg-[var(--color-error-container)] text-[var(--color-error)] flex items-center justify-center">
                    <Icon name="emergency" filled />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-medium">{a.userName}</span>
                      <span className="text-xs text-[var(--color-on-surface-variant)]">{a.userPhone}</span>
                      <span className="text-[10px] tracking-widest uppercase font-semibold text-[var(--color-vermillion)] bg-[var(--color-error-container)] rounded-full px-2 py-0.5">
                        {a.severity}
                      </span>
                    </div>
                    <div className="text-sm mt-1">
                      {a.aiBrief?.incidentType ?? "—"} ·{" "}
                      <span className="text-[var(--color-on-surface-variant)]">
                        {a.aiBrief?.recommendedResponse ?? ""}
                      </span>
                    </div>
                    <div className="mt-1 text-xs text-[var(--color-on-surface-variant)]">
                      {a.zone || "Zone unknown"} · {new Date(a.createdAt).toLocaleString()}
                    </div>
                  </div>
                  <button
                    onClick={async () => {
                      await resolve.mutateAsync({ id: a.id });
                      await refetchSos();
                    }}
                    className="text-sm rounded-full px-3 py-1.5 border border-[var(--color-saffron)] text-[var(--color-saffron)] hover:bg-[var(--color-saffron)] hover:text-white"
                  >
                    Resolve
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h2 className="font-serif text-2xl">Broadcast</h2>
            <form
              onSubmit={broadcast}
              className="mt-3 bg-white border border-[var(--color-border-subtle)] rounded-xl p-4 shadow-card space-y-3"
            >
              <select
                value={zone}
                onChange={(e) => setZone(e.target.value)}
                className="w-full rounded-lg border border-[var(--color-border-subtle)] px-3 py-2.5 text-sm"
              >
                <option value="ALL">All zones</option>
                {["Zone A", "Zone B", "Zone C", "Zone D", "Zone E", "Zone F"].map((z) => (
                  <option key={z} value={z}>{z}</option>
                ))}
              </select>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={3}
                placeholder="Crowd surge near Sangam Ghat. Please follow volunteer instructions."
                className="w-full rounded-lg border border-[var(--color-border-subtle)] px-3 py-2.5 text-sm resize-none"
              />
              <button
                type="submit"
                disabled={create.isPending || !content.trim()}
                className="w-full rounded-lg bg-[var(--color-saffron)] hover:bg-[#A34800] text-white font-medium py-2.5 disabled:opacity-50"
              >
                {create.isPending ? "Sending..." : "Send Announcement"}
              </button>
            </form>

            <h3 className="font-serif text-xl mt-6">Recent announcements</h3>
            <ul className="mt-3 space-y-2">
              {((announcements as any)?.announcements ?? []).map((a: any) => (
                <li
                  key={a.id}
                  className="bg-white border border-[var(--color-border-subtle)] rounded-lg px-4 py-3 text-sm shadow-card"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] tracking-[0.16em] uppercase font-semibold text-[var(--color-saffron)]">
                      {a.zone}
                    </span>
                    <span className="text-[11px] text-[var(--color-on-surface-variant)]">
                      {new Date(a.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <div className="mt-1">{a.content}</div>
                </li>
              ))}
              {((announcements as any)?.announcements ?? []).length === 0 && (
                <li className="text-sm text-[var(--color-on-surface-variant)]">No announcements yet.</li>
              )}
            </ul>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
