import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import { PageShell } from "@/components/PageShell";
import { Icon } from "@/components/Icon";
import { useGenerateQr, useGetMyQr } from "@workspace/api-client-react";

interface MemberInput {
  name: string;
  relation: string;
  age: string;
}

export default function QrPage() {
  const { data, refetch } = useGetMyQr({ query: { refetchInterval: 30_000 } });
  const card = data as any;
  const generate = useGenerateQr();
  const [editing, setEditing] = useState(false);

  const hasCard = card && card.token;

  return (
    <PageShell>
      <div className="max-w-3xl mx-auto px-4 pt-6">
        <div className="flex items-center justify-between">
          <h1 className="font-serif text-3xl">QR Family Card</h1>
          {hasCard && (
            <button
              onClick={() => setEditing((e) => !e)}
              className="text-sm rounded-full px-4 py-1.5 border border-[var(--color-border-subtle)] hover:bg-white"
            >
              {editing ? "Cancel" : "Edit"}
            </button>
          )}
        </div>
        {!hasCard || editing ? (
          <CardForm
            initial={hasCard ? card : null}
            submitting={generate.isPending}
            onSubmit={async (payload) => {
              await generate.mutateAsync({ data: payload });
              await refetch();
              setEditing(false);
            }}
          />
        ) : (
          <CardDisplay card={card} />
        )}
      </div>
    </PageShell>
  );
}

function CardDisplay({ card }: { card: any }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (canvasRef.current && card?.scanUrl) {
      QRCode.toCanvas(canvasRef.current, card.scanUrl, { width: 240, margin: 1, color: { dark: "#1f1b19", light: "#ffffff" } });
    }
  }, [card?.scanUrl]);

  return (
    <div className="mt-6 bg-white border border-[var(--color-border-subtle)] rounded-2xl p-6 shadow-card">
      <div className="grid md:grid-cols-2 gap-6 items-start">
        <div className="flex flex-col items-center">
          <canvas ref={canvasRef} className="rounded-lg" />
          <div className="mt-4 text-center">
            <div className="text-[11px] tracking-[0.14em] uppercase font-semibold text-[var(--color-on-surface-variant)]">
              Scan token
            </div>
            <div className="font-mono text-lg text-[var(--color-saffron)]">{card.token}</div>
          </div>
          <div className="mt-3 text-xs text-[var(--color-on-surface-variant)]">
            Scanned {card.scanCount ?? 0} times
            {card.lastScanned && ` · last ${new Date(card.lastScanned).toLocaleString()}`}
          </div>
        </div>
        <div>
          <div className="text-[11px] tracking-[0.14em] uppercase font-semibold text-[var(--color-on-surface-variant)]">
            Family
          </div>
          <div className="font-serif text-2xl mt-1">{card.familyName}</div>
          <div className="text-sm text-[var(--color-on-surface-variant)]">
            {card.zone || "Zone unknown"} · {card.gate ? `Gate ${card.gate}` : "Gate unknown"}
          </div>
          <div className="mt-5 text-[11px] tracking-[0.14em] uppercase font-semibold text-[var(--color-on-surface-variant)]">
            Members
          </div>
          <ul className="mt-2 divide-y divide-[var(--color-border-subtle)]">
            {(card.members || []).map((m: any, i: number) => (
              <li key={i} className="py-2 flex items-center justify-between text-sm">
                <span className="font-medium">{m.name}</span>
                <span className="text-[var(--color-on-surface-variant)]">
                  {m.relation || ""} {m.age ? `· ${m.age} yrs` : ""}
                </span>
              </li>
            ))}
          </ul>
          {card.emergencyContact?.name && (
            <div className="mt-5 rounded-lg bg-[var(--color-surface-container-low)] p-4">
              <div className="text-[11px] tracking-[0.14em] uppercase font-semibold text-[var(--color-on-surface-variant)]">
                Emergency contact
              </div>
              <div className="mt-1 font-medium">{card.emergencyContact.name}</div>
              {card.emergencyContact.relation && (
                <div className="text-xs text-[var(--color-on-surface-variant)]">
                  {card.emergencyContact.relation}
                </div>
              )}
              <a
                href={`tel:${card.emergencyContact.phone}`}
                className="mt-2 inline-flex items-center gap-1 text-[var(--color-saffron)] font-medium"
              >
                <Icon name="call" style={{ fontSize: 16 }} /> {card.emergencyContact.phone}
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function CardForm({
  initial,
  submitting,
  onSubmit,
}: {
  initial: any | null;
  submitting: boolean;
  onSubmit: (payload: any) => Promise<void>;
}) {
  const [familyName, setFamilyName] = useState(initial?.familyName ?? "");
  const [zone, setZone] = useState(initial?.zone ?? "");
  const [gate, setGate] = useState(initial?.gate ?? "");
  const [members, setMembers] = useState<MemberInput[]>(
    initial?.members?.length
      ? initial.members.map((m: any) => ({ name: m.name, relation: m.relation || "", age: m.age?.toString() || "" }))
      : [{ name: "", relation: "", age: "" }],
  );
  const [contactName, setContactName] = useState(initial?.emergencyContact?.name ?? "");
  const [contactPhone, setContactPhone] = useState(initial?.emergencyContact?.phone ?? "");
  const [contactRelation, setContactRelation] = useState(initial?.emergencyContact?.relation ?? "");

  function setMember(i: number, key: keyof MemberInput, val: string) {
    setMembers((cur) => cur.map((m, idx) => (idx === i ? { ...m, [key]: val } : m)));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!familyName.trim()) return;
    const cleanMembers = members
      .filter((m) => m.name.trim())
      .map((m) => ({
        name: m.name.trim(),
        relation: m.relation.trim() || null,
        age: m.age ? Number(m.age) : null,
      }));
    if (cleanMembers.length === 0) return;
    await onSubmit({
      familyName: familyName.trim(),
      zone: zone.trim() || null,
      gate: gate.trim() || null,
      members: cleanMembers,
      emergencyContact: contactName && contactPhone
        ? { name: contactName.trim(), phone: contactPhone.trim(), relation: contactRelation.trim() || null }
        : null,
    });
  }

  return (
    <form
      onSubmit={submit}
      className="mt-6 bg-white border border-[var(--color-border-subtle)] rounded-2xl p-6 shadow-card space-y-5"
    >
      <div>
        <label className="text-[11px] tracking-[0.14em] uppercase font-semibold text-[var(--color-on-surface-variant)]">
          Family name
        </label>
        <input
          value={familyName}
          onChange={(e) => setFamilyName(e.target.value)}
          placeholder="Sharma Family"
          className="mt-2 w-full rounded-lg border border-[var(--color-border-subtle)] px-3 py-3 text-sm"
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-[11px] tracking-[0.14em] uppercase font-semibold text-[var(--color-on-surface-variant)]">
            Zone
          </label>
          <input
            value={zone}
            onChange={(e) => setZone(e.target.value)}
            placeholder="Zone C"
            className="mt-2 w-full rounded-lg border border-[var(--color-border-subtle)] px-3 py-3 text-sm"
          />
        </div>
        <div>
          <label className="text-[11px] tracking-[0.14em] uppercase font-semibold text-[var(--color-on-surface-variant)]">
            Gate
          </label>
          <input
            value={gate}
            onChange={(e) => setGate(e.target.value)}
            placeholder="Ram Ghat"
            className="mt-2 w-full rounded-lg border border-[var(--color-border-subtle)] px-3 py-3 text-sm"
          />
        </div>
      </div>
      <div>
        <div className="flex items-center justify-between">
          <label className="text-[11px] tracking-[0.14em] uppercase font-semibold text-[var(--color-on-surface-variant)]">
            Family members
          </label>
          <button
            type="button"
            onClick={() => setMembers((m) => [...m, { name: "", relation: "", age: "" }])}
            className="text-xs text-[var(--color-saffron)] font-medium inline-flex items-center gap-1"
          >
            <Icon name="add" style={{ fontSize: 14 }} /> Add
          </button>
        </div>
        <div className="mt-2 space-y-2">
          {members.map((m, i) => (
            <div key={i} className="grid grid-cols-12 gap-2 items-center">
              <input
                value={m.name}
                onChange={(e) => setMember(i, "name", e.target.value)}
                placeholder="Name"
                className="col-span-5 rounded-lg border border-[var(--color-border-subtle)] px-3 py-2 text-sm"
              />
              <input
                value={m.relation}
                onChange={(e) => setMember(i, "relation", e.target.value)}
                placeholder="Relation"
                className="col-span-4 rounded-lg border border-[var(--color-border-subtle)] px-3 py-2 text-sm"
              />
              <input
                value={m.age}
                onChange={(e) => setMember(i, "age", e.target.value.replace(/\D/g, ""))}
                placeholder="Age"
                className="col-span-2 rounded-lg border border-[var(--color-border-subtle)] px-3 py-2 text-sm"
              />
              <button
                type="button"
                onClick={() => setMembers((cur) => cur.filter((_, idx) => idx !== i))}
                disabled={members.length === 1}
                className="col-span-1 text-[var(--color-on-surface-variant)] disabled:opacity-30"
              >
                <Icon name="close" style={{ fontSize: 18 }} />
              </button>
            </div>
          ))}
        </div>
      </div>
      <div>
        <label className="text-[11px] tracking-[0.14em] uppercase font-semibold text-[var(--color-on-surface-variant)]">
          Emergency contact
        </label>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <input
            value={contactName}
            onChange={(e) => setContactName(e.target.value)}
            placeholder="Name"
            className="rounded-lg border border-[var(--color-border-subtle)] px-3 py-2 text-sm"
          />
          <input
            value={contactPhone}
            onChange={(e) => setContactPhone(e.target.value)}
            placeholder="+91 9876543210"
            className="rounded-lg border border-[var(--color-border-subtle)] px-3 py-2 text-sm"
          />
          <input
            value={contactRelation}
            onChange={(e) => setContactRelation(e.target.value)}
            placeholder="Relation"
            className="col-span-2 rounded-lg border border-[var(--color-border-subtle)] px-3 py-2 text-sm"
          />
        </div>
      </div>
      <button
        type="submit"
        disabled={submitting || !familyName.trim() || members.every((m) => !m.name.trim())}
        className="w-full rounded-lg bg-[var(--color-saffron)] hover:bg-[#A34800] disabled:opacity-50 text-white font-medium py-3"
      >
        {submitting ? "Saving..." : initial ? "Update Card" : "Generate Card"}
      </button>
    </form>
  );
}
