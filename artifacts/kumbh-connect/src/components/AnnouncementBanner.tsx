import { useListAnnouncements } from "@workspace/api-client-react";

export function AnnouncementBanner() {
  const { data } = useListAnnouncements(undefined, {
    query: { refetchInterval: 30_000 },
  });
  const items = (data as any)?.announcements ?? [];
  if (items.length === 0) return null;
  const text = items
    .slice(0, 5)
    .map((a: any) => `${a.zone === "ALL" ? "" : `[${a.zone}] `}${a.content}`)
    .join("   •   ");

  return (
    <div className="bg-[var(--color-saffron)] text-white">
      <div className="max-w-6xl mx-auto px-4 h-9 flex items-center gap-3 overflow-hidden">
        <span className="relative inline-flex h-2 w-2 shrink-0">
          <span className="absolute inset-0 rounded-full bg-white/70 animate-ping" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-white" />
        </span>
        <div className="overflow-hidden flex-1">
          <span className="scroll-marquee text-sm font-medium">{text}   •   {text}</span>
        </div>
      </div>
    </div>
  );
}
