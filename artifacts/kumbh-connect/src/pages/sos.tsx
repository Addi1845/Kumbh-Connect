import { useRef, useState } from "react";
import { PageShell } from "@/components/PageShell";
import { Icon } from "@/components/Icon";
import { useListActiveSos, useResolveSos, useTriggerSos } from "@workspace/api-client-react";

function getGeo(): Promise<{ latitude?: number; longitude?: number }> {
  return new Promise((resolve) => {
    if (!("geolocation" in navigator)) return resolve({});
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ latitude: pos.coords.latitude, longitude: pos.coords.longitude }),
      () => resolve({}),
      { timeout: 4000 },
    );
  });
}

export default function SosPage() {
  const trigger = useTriggerSos();
  const resolve = useResolveSos();
  const { data, refetch } = useListActiveSos({ query: { refetchInterval: 5_000 } });
  const alerts = (data as any)?.alerts ?? [];
  const [holdProgress, setHoldProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  function startHold() {
    setError(null);
    const start = Date.now();
    timerRef.current = window.setInterval(async () => {
      const elapsed = Date.now() - start;
      const pct = Math.min(100, (elapsed / 3000) * 100);
      setHoldProgress(pct);
      if (pct >= 100) {
        endHold(false);
        try {
          const loc = await getGeo();
          await trigger.mutateAsync({ data: { latitude: loc.latitude ?? null, longitude: loc.longitude ?? null } });
          await refetch();
        } catch (err: any) {
          setError(err?.message || "Could not send alert");
        }
      }
    }, 50);
  }
  function endHold(reset = true) {
    if (timerRef.current) window.clearInterval(timerRef.current);
    timerRef.current = null;
    if (reset) setHoldProgress(0);
  }

  const latest = alerts[0];

  return (
    <PageShell>
      <div className="bg-[#FFF5F5] min-h-[calc(100vh-64px)] -mt-0">
        <div className="max-w-3xl mx-auto px-4 pt-6">
          <div className="bg-white border border-[var(--color-border-subtle)] rounded-xl p-5 shadow-card relative overflow-hidden">
            <div className="absolute left-0 top-0 bottom-0 w-1 bg-[var(--color-vermillion)]" />
            <div className="flex items-start gap-4">
              <div className="h-11 w-11 rounded-full bg-[var(--color-error-container)] text-[var(--color-error)] flex items-center justify-center">
                <Icon name="location_on" filled />
              </div>
              <div className="flex-1">
                <div className="text-[11px] tracking-[0.14em] uppercase font-bold text-[var(--color-error)]">
                  Emergency Alert
                </div>
                <div className="font-serif text-lg mt-1">Hold the SOS button for 3 seconds</div>
                <p className="text-sm text-[var(--color-on-surface-variant)] mt-1">
                  Your location and zone will be sent to nearby volunteers and the response team. An AI brief will be
                  generated to help responders act quickly.
                </p>
              </div>
            </div>
          </div>

          {error && (
            <div className="mt-4 px-3 py-2 rounded-lg text-sm bg-[var(--color-error-container)] text-[var(--color-error)]">
              {error}
            </div>
          )}

          <div className="mt-10 flex flex-col items-center">
            <button
              type="button"
              onMouseDown={startHold}
              onMouseUp={() => endHold()}
              onMouseLeave={() => endHold()}
              onTouchStart={startHold}
              onTouchEnd={() => endHold()}
              disabled={trigger.isPending}
              className="relative h-44 w-44 rounded-full bg-[var(--color-vermillion)] text-white shadow-2xl shadow-red-900/40 flex flex-col items-center justify-center select-none active:scale-95 transition disabled:opacity-60"
            >
              <span className="absolute inset-0 rounded-full pulse-ring" />
              <Icon name="emergency" filled style={{ fontSize: 50 }} />
              <span className="mt-2 text-sm font-bold tracking-[0.2em]">SOS</span>
              <svg className="absolute inset-0" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="48" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="3" />
                <circle
                  cx="50"
                  cy="50"
                  r="48"
                  fill="none"
                  stroke="white"
                  strokeWidth="3"
                  strokeDasharray={`${holdProgress * 3.02} 999`}
                  transform="rotate(-90 50 50)"
                  strokeLinecap="round"
                />
              </svg>
            </button>
            <p className="mt-4 text-sm text-[var(--color-on-surface-variant)]">
              {trigger.isPending ? "Dispatching alert..." : "Hold to alert · Release to cancel"}
            </p>
          </div>

          {latest?.aiBrief && (
            <div className="mt-10 bg-white border border-[var(--color-border-subtle)] rounded-xl p-6 shadow-card">
              <div className="text-[11px] tracking-[0.14em] uppercase font-semibold text-[var(--color-saffron)]">
                AI Incident Brief
              </div>
              <div className="mt-1 font-serif text-2xl">
                {latest.aiBrief.incidentType} <span className="text-base text-[var(--color-on-surface-variant)]">·</span>{" "}
                <span className="text-[var(--color-vermillion)]">{latest.aiBrief.urgency}</span>
              </div>
              <div className="mt-4 grid sm:grid-cols-2 gap-4 text-sm">
                <Field label="Recommended response" value={latest.aiBrief.recommendedResponse} />
                <Field label="Responders needed" value={String(latest.aiBrief.respondersNeeded ?? "—")} />
                <Field label="Estimated response" value={latest.aiBrief.estimatedResponseTime} />
                <Field label="Priority instruction" value={latest.aiBrief.priorityInstruction} />
              </div>
            </div>
          )}

          <div className="mt-10">
            <h3 className="font-serif text-2xl">Your active alerts</h3>
            <ul className="mt-3 space-y-3">
              {alerts.length === 0 && (
                <li className="text-sm text-[var(--color-on-surface-variant)]">No active alerts. Stay safe.</li>
              )}
              {alerts.map((a: any) => (
                <li
                  key={a.id}
                  className="bg-white border border-[var(--color-border-subtle)] rounded-xl p-4 flex items-center gap-4"
                >
                  <Icon name="emergency" filled className="text-[var(--color-vermillion)]" />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium">
                      {a.severity} · {a.aiBrief?.incidentType ?? "Alert"}
                    </div>
                    <div className="text-xs text-[var(--color-on-surface-variant)]">
                      {a.zone || "Unknown zone"} · {new Date(a.createdAt).toLocaleString()}
                    </div>
                  </div>
                  <button
                    onClick={async () => {
                      await resolve.mutateAsync({ id: a.id });
                      await refetch();
                    }}
                    className="text-sm rounded-full px-3 py-1.5 border border-[var(--color-saffron)] text-[var(--color-saffron)] hover:bg-[var(--color-saffron)] hover:text-white transition"
                  >
                    Mark resolved
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </PageShell>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-[var(--color-surface-container-low)] p-3">
      <div className="text-[10px] tracking-[0.18em] uppercase text-[var(--color-on-surface-variant)]">{label}</div>
      <div className="mt-1 text-sm">{value}</div>
    </div>
  );
}
