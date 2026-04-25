import { useRoute } from "wouter";
import { Header } from "@/components/Header";
import { Icon } from "@/components/Icon";
import { useGetQrByToken } from "@workspace/api-client-react";

export default function ScanPage() {
  const [, params] = useRoute("/scan/:token");
  const token = params?.token || "";
  const { data, isLoading, error } = useGetQrByToken(token);

  return (
    <div className="min-h-screen">
      <Header />
      <main className="pt-24 pb-16 px-4 max-w-lg mx-auto">
        <div className="text-center">
          <Icon name="local_florist" filled className="text-[var(--color-saffron)]" style={{ fontSize: 36 }} />
          <h1 className="font-serif text-3xl mt-2">Family Identification</h1>
          <p className="text-sm text-[var(--color-on-surface-variant)]">
            This card belongs to a pilgrim attending the Mahakumbh.
          </p>
        </div>
        {isLoading && <div className="mt-10 text-center text-[var(--color-on-surface-variant)]">Loading…</div>}
        {error && (
          <div className="mt-10 bg-[var(--color-error-container)] text-[var(--color-error)] rounded-xl p-5 text-center">
            This QR code is not valid or has been removed.
          </div>
        )}
        {data && (
          <div className="mt-8 bg-white border border-[var(--color-border-subtle)] rounded-2xl p-6 shadow-card">
            <div className="text-[11px] tracking-[0.14em] uppercase font-semibold text-[var(--color-on-surface-variant)]">
              Family
            </div>
            <div className="font-serif text-2xl">{(data as any).familyName}</div>
            <div className="text-sm text-[var(--color-on-surface-variant)]">
              {(data as any).zone || "Zone unknown"} · {(data as any).gate ? `Gate ${(data as any).gate}` : "Gate unknown"}
            </div>
            <div className="mt-5 text-[11px] tracking-[0.14em] uppercase font-semibold text-[var(--color-on-surface-variant)]">
              Members
            </div>
            <ul className="mt-2 divide-y divide-[var(--color-border-subtle)]">
              {((data as any).members || []).map((m: any, i: number) => (
                <li key={i} className="py-2 flex items-center justify-between text-sm">
                  <span className="font-medium">{m.name}</span>
                  <span className="text-[var(--color-on-surface-variant)]">
                    {m.relation || ""} {m.age ? `· ${m.age} yrs` : ""}
                  </span>
                </li>
              ))}
            </ul>
            {(data as any).emergencyContact?.phone && (
              <a
                href={`tel:${(data as any).emergencyContact.phone}`}
                className="mt-6 flex items-center justify-center gap-2 w-full rounded-lg bg-[var(--color-vermillion)] text-white py-3 font-semibold"
              >
                <Icon name="call" filled style={{ fontSize: 20 }} />
                Call {(data as any).emergencyContact.name}
              </a>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
