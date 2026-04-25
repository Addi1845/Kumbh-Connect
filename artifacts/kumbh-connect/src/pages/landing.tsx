import { Link, useLocation } from "wouter";
import { Header } from "@/components/Header";
import { Icon } from "@/components/Icon";
import { useAuth } from "@/lib/auth";

function StatCard({ value, label }: { value: string; label: string }) {
  return (
    <div className="bg-white/85 backdrop-blur-md p-5 rounded-xl border border-[var(--color-border-subtle)] text-center min-w-[160px]">
      <div className="font-serif text-3xl text-[var(--color-saffron)] font-semibold leading-none">{value}</div>
      <div className="mt-2 text-[11px] tracking-[0.12em] uppercase font-semibold text-[var(--color-on-surface-variant)]">
        {label}
      </div>
    </div>
  );
}

function FeatureCard({
  icon,
  iconClass,
  title,
  body,
}: {
  icon: string;
  iconClass?: string;
  title: string;
  body: string;
}) {
  return (
    <div className="bg-white border border-[var(--color-border-subtle)] rounded-xl p-6 shadow-card hover:shadow-elevated transition">
      <div
        className={
          "w-12 h-12 rounded-full flex items-center justify-center bg-[var(--color-surface-container)] " +
          (iconClass ?? "text-[var(--color-saffron)]")
        }
      >
        <Icon name={icon} filled style={{ fontSize: 24 }} />
      </div>
      <h3 className="font-serif text-xl mt-4 text-[var(--color-on-surface)]">{title}</h3>
      <p className="text-sm leading-relaxed text-[var(--color-on-surface-variant)] mt-2">{body}</p>
      <div className="mt-5 h-32 rounded-lg bg-gradient-to-br from-[var(--color-surface-container-low)] to-[var(--color-surface-container-high)] border border-[var(--color-border-subtle)]" />
    </div>
  );
}

export default function LandingPage() {
  const { token } = useAuth();
  const [, navigate] = useLocation();

  return (
    <div className="min-h-screen">
      <Header />
      <section className="hero-gradient pt-28 pb-24 px-4 min-h-[860px] flex flex-col items-center justify-center text-center">
        <Icon name="local_florist" filled className="text-[var(--color-saffron)]" style={{ fontSize: 48 }} />
        <h1 className="font-serif text-5xl md:text-6xl text-white mt-3">KumbhConnect</h1>
        <p className="mt-5 max-w-2xl text-base md:text-lg text-white/75 leading-relaxed">
          Family safety and communication for the Mahakumbh 2027 — engineered to keep working when the network does
          not.
        </p>
        <div className="mt-9 flex flex-wrap gap-3 justify-center">
          <button
            onClick={() => navigate(token ? "/dashboard" : "/register")}
            className="bg-[var(--color-saffron)] hover:bg-[#A34800] text-white font-medium rounded-lg px-7 py-3 inline-flex items-center gap-2 shadow-elevated"
          >
            Get Started <Icon name="arrow_forward" style={{ fontSize: 18 }} />
          </button>
          <a
            href="#features"
            className="border-2 border-white/40 text-white rounded-lg px-7 py-3 font-medium hover:bg-white/10"
          >
            Learn More
          </a>
        </div>
        <div className="mt-14 flex flex-wrap justify-center gap-4">
          <StatCard value="10 Cr+" label="Pilgrims supported" />
          <StatCard value="0" label="Internet required" />
          <StatCard value="3" label="Core features" />
        </div>
      </section>

      <section id="features" className="py-20 px-4 bg-[var(--color-background)]">
        <div className="max-w-6xl mx-auto text-center">
          <span className="inline-block text-[11px] tracking-[0.16em] uppercase font-semibold text-[var(--color-saffron)] bg-[var(--color-surface-container)] rounded-full px-3 py-1.5">
            Secure connectivity
          </span>
          <h2 className="font-serif text-4xl md:text-5xl mt-4 text-[var(--color-on-surface)]">
            Traditional Faith, Modern Protection
          </h2>
          <p className="mt-4 max-w-2xl mx-auto text-[var(--color-on-surface-variant)]">
            Three quiet systems working in concert so every pilgrim — child, elder, sadhak — stays connected to the
            people who love them.
          </p>
          <div className="mt-12 grid md:grid-cols-3 gap-6 text-left">
            <FeatureCard
              icon="hub"
              title="Mesh Messenger"
              body="Connect with your group via Bluetooth and Wi-Fi Direct when cell towers are congested or down."
            />
            <FeatureCard
              icon="qr_code_2"
              title="QR Family Card"
              body="Generate unique ID cards for elders and children. Volunteers can scan them to reunite families instantly."
            />
            <FeatureCard
              icon="emergency"
              iconClass="text-[var(--color-vermillion)]"
              title="Emergency Response"
              body="One-tap SOS that broadcasts your location to nearby volunteers and authorities even in offline mode."
            />
          </div>
        </div>
      </section>

      <section className="py-16 px-4">
        <div className="max-w-3xl mx-auto bg-white border border-[var(--color-border-subtle)] rounded-2xl p-10 text-center shadow-card">
          <h3 className="font-serif text-3xl">Ready for the 2027 Mahakumbh?</h3>
          <p className="mt-2 text-[var(--color-on-surface-variant)]">Ensure your family's safety today.</p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link
              href="/register"
              className="bg-[var(--color-saffron)] hover:bg-[#A34800] text-white font-medium rounded-lg px-6 py-3"
            >
              Create Account
            </Link>
            <a
              href="tel:112"
              className="border-2 border-[var(--color-saffron)] text-[var(--color-saffron)] rounded-lg px-6 py-3 font-medium"
            >
              Contact Authorities
            </a>
          </div>
        </div>
      </section>

      <footer className="bg-[var(--color-nav-bg)] text-[#F7F3EE] py-14 px-4 mt-8">
        <div className="max-w-6xl mx-auto grid md:grid-cols-4 gap-10">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2">
              <Icon name="local_florist" filled className="text-[var(--color-saffron-light)]" />
              <span className="font-bold">KumbhConnect</span>
            </div>
            <p className="text-sm text-white/60 mt-3 max-w-sm">
              Built for the pilgrim. Designed to work where networks fail. A quiet companion through the holy crowd.
            </p>
          </div>
          <div>
            <div className="text-xs uppercase tracking-wider text-white/50 mb-3">Platform</div>
            <ul className="space-y-2 text-sm">
              <li><a href="#features" className="hover:text-white">Features</a></li>
              <li><Link href="/chat" className="hover:text-white">Mesh Network</Link></li>
              <li><Link href="/qr" className="hover:text-white">Family Tracking</Link></li>
            </ul>
          </div>
          <div>
            <div className="text-xs uppercase tracking-wider text-white/50 mb-3">Support</div>
            <ul className="space-y-2 text-sm">
              <li><Link href="/admin" className="hover:text-white">Volunteer Login</Link></li>
              <li><Link href="/admin" className="hover:text-white">Admin Portal</Link></li>
              <li><a href="tel:112" className="hover:text-white">Emergency Hotline</a></li>
            </ul>
          </div>
        </div>
        <div className="max-w-6xl mx-auto mt-10 pt-6 border-t border-white/10 text-xs text-white/50 flex flex-wrap justify-between gap-3">
          <span>© 2027 KumbhConnect</span>
          <div className="flex gap-5">
            <a href="#" className="hover:text-white">Privacy Policy</a>
            <a href="#" className="hover:text-white">Terms</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
