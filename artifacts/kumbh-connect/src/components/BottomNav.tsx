import { Link, useLocation } from "wouter";
import { Icon } from "./Icon";

const items = [
  { href: "/dashboard", label: "Home", icon: "home" },
  { href: "/chat", label: "Chat", icon: "chat" },
  { href: "/sos", label: "SOS", icon: "emergency", center: true },
  { href: "/qr", label: "QR Card", icon: "qr_code_scanner" },
  { href: "/admin", label: "Admin", icon: "admin_panel_settings" },
];

export function BottomNav() {
  const [location] = useLocation();
  if (location === "/" || location === "/register" || location.startsWith("/scan/")) return null;

  return (
    <nav className="fixed bottom-0 inset-x-0 z-40 bg-white border-t border-[var(--color-border-subtle)] h-16 md:hidden">
      <ul className="grid grid-cols-5 h-full max-w-md mx-auto">
        {items.map((it) => {
          const active = location === it.href;
          if (it.center) {
            return (
              <li key={it.href} className="flex items-end justify-center">
                <Link
                  href={it.href}
                  className="-translate-y-3 inline-flex flex-col items-center gap-1"
                >
                  <span className="relative inline-flex items-center justify-center w-14 h-14 rounded-full bg-[var(--color-vermillion)] text-white shadow-lg shadow-red-900/30 scale-110">
                    <Icon name={it.icon} filled style={{ fontSize: 28 }} />
                  </span>
                  <span className="text-[10px] font-semibold tracking-wider uppercase text-[var(--color-vermillion)]">
                    {it.label}
                  </span>
                </Link>
              </li>
            );
          }
          return (
            <li key={it.href} className="flex">
              <Link
                href={it.href}
                className={
                  "flex-1 flex flex-col items-center justify-center gap-0.5 " +
                  (active
                    ? "text-[var(--color-saffron)]"
                    : "text-[#7A6E68] hover:text-[var(--color-on-surface)]")
                }
              >
                <Icon name={it.icon} filled={active} style={{ fontSize: 22 }} />
                <span className="text-[10px] font-medium uppercase tracking-wide">{it.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
