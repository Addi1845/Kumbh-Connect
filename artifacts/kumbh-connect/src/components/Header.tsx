import { Link, useLocation } from "wouter";
import { Icon } from "./Icon";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/dashboard", label: "Dashboard" },
  { href: "/chat", label: "Chat" },
  { href: "/qr", label: "QR Card" },
];

export function Header() {
  const [location] = useLocation();
  const { lang, setLang, t } = useI18n();
  const { token, logout } = useAuth();
  const cycleLang = () => {
    const next = lang === "en" ? "hi" : lang === "hi" ? "mr" : "en";
    setLang(next);
  };

  return (
    <header className="fixed top-0 inset-x-0 z-50 h-16 bg-[var(--color-nav-bg)] text-white">
      <div className="mx-auto h-full max-w-6xl px-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <Icon name="local_florist" className="text-[var(--color-saffron-light)]" filled style={{ fontSize: 26 }} />
          <span className="text-base font-bold tracking-wide">{t("KumbhConnect")}</span>
        </Link>
        <nav className="hidden md:flex items-center gap-7 text-sm">
          {navLinks.map((l) => {
            const active = location === l.href;
            return (
              <Link
                key={l.href}
                href={l.href}
                className={
                  active ? "text-[var(--color-nav-active)] font-medium" : "text-white/70 hover:text-white"
                }
              >
                {t(l.label)}
              </Link>
            );
          })}
        </nav>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={cycleLang}
            className="flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold uppercase tracking-wide text-[var(--color-saffron-light)] hover:bg-white/5"
            title="Change language"
          >
            <Icon name="language" style={{ fontSize: 18 }} />
            <span>{lang}</span>
          </button>
          <span className="relative inline-flex items-center justify-center text-[var(--color-saffron-light)]">
            <Icon name="sensors" style={{ fontSize: 20 }} />
            <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-emerald-400 ring-2 ring-[var(--color-nav-bg)] animate-pulse" />
          </span>
          {token ? (
            <button
              type="button"
              onClick={logout}
              className="hidden sm:inline text-xs text-white/70 hover:text-white border border-white/20 rounded-full px-3 py-1"
            >
              {t("Sign out")}
            </button>
          ) : null}
        </div>
      </div>
    </header>
  );
}
