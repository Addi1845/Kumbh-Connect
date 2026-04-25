import type { ReactNode } from "react";
import { Header } from "./Header";
import { BottomNav } from "./BottomNav";

export function PageShell({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className="min-h-screen bg-[var(--color-background)] text-[var(--color-on-background)]">
      <Header />
      <main className={`pt-16 pb-24 md:pb-10 ${className}`}>{children}</main>
      <BottomNav />
    </div>
  );
}
