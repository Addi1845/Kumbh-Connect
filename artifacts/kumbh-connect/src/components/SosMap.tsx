import { useMemo } from "react";
import { Icon } from "./Icon";

interface Alert {
  id: number;
  userName: string;
  zone?: string | null;
  severity: string;
  latitude?: number | null;
  longitude?: number | null;
  createdAt: string;
  aiBrief?: { incidentType?: string } | null;
}

const ZONE_POSITIONS: Record<string, { x: number; y: number; label: string }> = {
  "Zone A": { x: 18, y: 22, label: "A" },
  "Zone B": { x: 48, y: 16, label: "B" },
  "Zone C": { x: 78, y: 24, label: "C" },
  "Zone D": { x: 22, y: 64, label: "D" },
  "Zone E": { x: 52, y: 72, label: "E" },
  "Zone F": { x: 80, y: 64, label: "F" },
};

const GHATS = [
  { x: 50, y: 45, label: "Sangam" },
  { x: 30, y: 40, label: "Ram Ghat" },
  { x: 70, y: 50, label: "Hanuman Ghat" },
];

const SEVERITY_COLOR: Record<string, string> = {
  critical: "#7f1d1d",
  high: "#b91c1c",
  medium: "#ea580c",
  low: "#ca8a04",
};

function projectAlert(a: Alert, idx: number): { x: number; y: number; placed: "geo" | "zone" | "drift" } {
  if (typeof a.latitude === "number" && typeof a.longitude === "number") {
    // Crude projection around assumed Prayagraj center (25.43, 81.88)
    const cx = 81.88;
    const cy = 25.43;
    const span = 0.05;
    const x = Math.min(95, Math.max(5, ((a.longitude - cx) / span) * 50 + 50));
    const y = Math.min(95, Math.max(5, 50 - ((a.latitude - cy) / span) * 50));
    return { x, y, placed: "geo" };
  }
  if (a.zone && ZONE_POSITIONS[a.zone]) {
    const z = ZONE_POSITIONS[a.zone];
    const angle = (idx * 47) % 360;
    const r = 4 + ((idx * 3) % 4);
    return {
      x: z.x + Math.cos((angle * Math.PI) / 180) * r,
      y: z.y + Math.sin((angle * Math.PI) / 180) * r,
      placed: "zone",
    };
  }
  return { x: 50 + ((idx * 11) % 30) - 15, y: 50 + ((idx * 7) % 30) - 15, placed: "drift" };
}

export function SosMap({ alerts }: { alerts: Alert[] }) {
  const points = useMemo(
    () => alerts.map((a, i) => ({ alert: a, ...projectAlert(a, i) })),
    [alerts],
  );
  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    for (const a of alerts) {
      const k = a.zone || "Unknown";
      c[k] = (c[k] || 0) + 1;
    }
    return c;
  }, [alerts]);

  return (
    <div className="bg-white border border-[var(--color-border-subtle)] rounded-xl shadow-card overflow-hidden">
      <div className="px-5 py-4 border-b border-[var(--color-border-subtle)] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Icon name="map" filled className="text-[var(--color-saffron)]" />
          <h2 className="font-serif text-2xl">Live SOS Map</h2>
        </div>
        <div className="text-xs text-[var(--color-on-surface-variant)] flex items-center gap-3">
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" /> Real-time
          </span>
          <span>{alerts.length} active</span>
        </div>
      </div>
      <div className="relative aspect-[16/9] bg-gradient-to-br from-[#f5ebe0] via-[#f0dec8] to-[#e8d3b0]">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
          <defs>
            <pattern id="grid" width="6" height="6" patternUnits="userSpaceOnUse">
              <path d="M 6 0 L 0 0 0 6" fill="none" stroke="rgba(138,114,101,0.18)" strokeWidth="0.2" />
            </pattern>
            <radialGradient id="pulse" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgba(185,28,28,0.6)" />
              <stop offset="100%" stopColor="rgba(185,28,28,0)" />
            </radialGradient>
          </defs>
          <rect width="100" height="100" fill="url(#grid)" />
          {/* Ganga river */}
          <path
            d="M 0 52 Q 25 40, 50 50 T 100 48"
            stroke="rgba(0,105,107,0.55)"
            strokeWidth="3.2"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M 0 52 Q 25 40, 50 50 T 100 48"
            stroke="rgba(0,105,107,0.25)"
            strokeWidth="6"
            fill="none"
            strokeLinecap="round"
          />
          {/* Yamuna river */}
          <path
            d="M 50 100 Q 48 75, 52 60 T 60 50"
            stroke="rgba(0,105,107,0.45)"
            strokeWidth="2.5"
            fill="none"
            strokeLinecap="round"
          />
          {/* Zone polygons */}
          {Object.entries(ZONE_POSITIONS).map(([name, z]) => (
            <g key={name}>
              <circle
                cx={z.x}
                cy={z.y}
                r={9}
                fill="rgba(196,90,0,0.08)"
                stroke="rgba(196,90,0,0.35)"
                strokeWidth="0.4"
                strokeDasharray="0.8 0.6"
              />
              <text
                x={z.x}
                y={z.y + 0.6}
                textAnchor="middle"
                fontSize="2.6"
                fontWeight="700"
                fill="#974400"
                fontFamily="DM Sans, sans-serif"
              >
                {z.label}
              </text>
            </g>
          ))}
          {/* Ghat markers */}
          {GHATS.map((g) => (
            <g key={g.label}>
              <circle cx={g.x} cy={g.y} r="0.8" fill="#574237" />
              <text
                x={g.x + 1.4}
                y={g.y + 0.6}
                fontSize="1.8"
                fill="#574237"
                fontFamily="DM Sans, sans-serif"
              >
                {g.label}
              </text>
            </g>
          ))}
          {/* SOS pulses */}
          {points.map(({ alert, x, y }) => {
            const color = SEVERITY_COLOR[alert.severity] || SEVERITY_COLOR.high;
            return (
              <g key={alert.id}>
                <circle cx={x} cy={y} r="6" fill="url(#pulse)">
                  <animate attributeName="r" values="3;7;3" dur="1.8s" repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0.8;0;0.8" dur="1.8s" repeatCount="indefinite" />
                </circle>
                <circle cx={x} cy={y} r="1.6" fill={color} stroke="white" strokeWidth="0.5" />
              </g>
            );
          })}
        </svg>
        {/* Hover tooltips */}
        {points.map(({ alert, x, y, placed }) => (
          <div
            key={alert.id}
            className="absolute group"
            style={{ left: `${x}%`, top: `${y}%`, transform: "translate(-50%, -50%)" }}
          >
            <div className="h-5 w-5 rounded-full cursor-pointer" />
            <div className="opacity-0 group-hover:opacity-100 transition pointer-events-none absolute left-1/2 bottom-full -translate-x-1/2 mb-2 w-56 bg-[var(--color-inverse-surface)] text-[var(--color-inverse-on-surface)] text-xs rounded-lg p-3 shadow-elevated z-10">
              <div className="font-semibold">{alert.userName}</div>
              <div className="opacity-80 mt-0.5">
                {alert.aiBrief?.incidentType || "Alert"} · {alert.severity}
              </div>
              <div className="opacity-60 mt-1">
                {alert.zone || "Zone unknown"} · {placed === "geo" ? "GPS" : placed === "zone" ? "by zone" : "approx."}
              </div>
              <div className="opacity-60 mt-1">{new Date(alert.createdAt).toLocaleTimeString()}</div>
            </div>
          </div>
        ))}
        {/* Empty overlay */}
        {alerts.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="bg-white/85 backdrop-blur rounded-lg px-4 py-3 text-sm text-[var(--color-on-surface-variant)] shadow-card">
              No active SOS alerts on the grounds.
            </div>
          </div>
        )}
      </div>
      <div className="px-5 py-4 grid grid-cols-2 sm:grid-cols-4 gap-3 border-t border-[var(--color-border-subtle)]">
        <Legend swatch={SEVERITY_COLOR.critical} label="Critical" />
        <Legend swatch={SEVERITY_COLOR.high} label="High" />
        <Legend swatch={SEVERITY_COLOR.medium} label="Medium" />
        <Legend swatch={SEVERITY_COLOR.low} label="Low" />
      </div>
      {Object.keys(counts).length > 0 && (
        <div className="px-5 pb-4 flex flex-wrap gap-2">
          {Object.entries(counts).map(([zone, n]) => (
            <span
              key={zone}
              className="text-xs rounded-full bg-[var(--color-surface-container)] px-3 py-1 text-[var(--color-on-surface)]"
            >
              <span className="font-semibold">{zone}</span> · {n} active
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function Legend({ swatch, label }: { swatch: string; label: string }) {
  return (
    <div className="flex items-center gap-2 text-xs text-[var(--color-on-surface-variant)]">
      <span className="h-3 w-3 rounded-full ring-2 ring-white" style={{ background: swatch }} />
      <span className="font-medium text-[var(--color-on-surface)]">{label}</span>
    </div>
  );
}
