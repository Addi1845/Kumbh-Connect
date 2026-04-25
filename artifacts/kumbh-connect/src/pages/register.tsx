import { useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";
import { Header } from "@/components/Header";
import { Icon } from "@/components/Icon";
import { useSendOtp, useVerifyOtp } from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth";

const ZONES = ["Zone A", "Zone B", "Zone C", "Zone D", "Zone E", "Zone F"];

export default function RegisterPage() {
  const { login } = useAuth();
  const [, navigate] = useLocation();
  const [step, setStep] = useState<1 | 2>(1);
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState<string[]>(Array(6).fill(""));
  const [name, setName] = useState("");
  const [zone, setZone] = useState(ZONES[2]);
  const [demoOtp, setDemoOtp] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const inputs = useRef<Array<HTMLInputElement | null>>([]);
  const sendOtp = useSendOtp();
  const verifyOtp = useVerifyOtp();

  useEffect(() => {
    if (step === 2) inputs.current[0]?.focus();
  }, [step]);

  async function handleSendOtp(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!/^\d{10}$/.test(phone)) {
      setError("Enter a valid 10-digit number");
      return;
    }
    try {
      const res = await sendOtp.mutateAsync({ data: { phone } });
      setDemoOtp((res as any)?.otp ?? null);
      setStep(2);
    } catch (err: any) {
      setError(err?.message || "Failed to send OTP");
    }
  }

  function handleOtpChange(idx: number, val: string) {
    const v = val.replace(/\D/g, "");
    if (v.length > 1) {
      const arr = v.slice(0, 6).split("");
      const next = [...otp];
      for (let i = 0; i < 6; i++) next[i] = arr[i] || "";
      setOtp(next);
      const focusIdx = Math.min(arr.length, 5);
      inputs.current[focusIdx]?.focus();
      return;
    }
    const next = [...otp];
    next[idx] = v;
    setOtp(next);
    if (v && idx < 5) inputs.current[idx + 1]?.focus();
  }

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const code = otp.join("");
    if (code.length !== 6) {
      setError("Enter the 6-digit code");
      return;
    }
    if (!name.trim()) {
      setError("Enter your name");
      return;
    }
    try {
      const res = (await verifyOtp.mutateAsync({
        data: { phone, otp: code, name: name.trim(), zone },
      })) as any;
      login(res.token, res.user);
      navigate("/dashboard");
    } catch (err: any) {
      setError(err?.message || "Invalid OTP");
    }
  }

  const canVerify = otp.every((d) => d) && name.trim().length > 0 && !verifyOtp.isPending;

  return (
    <div className="min-h-screen">
      <Header />
      <main className="pt-24 pb-16 px-4 flex justify-center">
        <div className="w-full max-w-[420px] bg-white rounded-2xl border border-[var(--color-border-subtle)] shadow-card p-8">
          <h2 className="font-serif text-3xl text-[var(--color-on-surface)]">Create Account</h2>
          <p className="mt-1 text-sm text-[var(--color-on-surface-variant)]">
            Join the Kumbh Mela safety network
          </p>

          <div className="mt-6 flex items-center gap-2">
            <span
              className="h-1.5 flex-1 rounded-full"
              style={{ background: step >= 1 ? "var(--color-saffron)" : "var(--color-border-subtle)" }}
            />
            <span
              className="h-1.5 flex-1 rounded-full"
              style={{ background: step >= 2 ? "var(--color-saffron)" : "var(--color-border-subtle)" }}
            />
          </div>
          <div className="mt-2 text-[11px] tracking-[0.14em] uppercase font-semibold text-[var(--color-on-surface-variant)]">
            Step {step} of 2
          </div>

          {error ? (
            <div className="mt-4 px-3 py-2 rounded-lg text-sm bg-[var(--color-error-container)] text-[var(--color-error)]">
              {error}
            </div>
          ) : null}

          {step === 1 && (
            <form onSubmit={handleSendOtp} className="mt-6 space-y-5">
              <div>
                <label className="text-[11px] tracking-[0.14em] uppercase font-semibold text-[var(--color-on-surface-variant)]">
                  Mobile number
                </label>
                <div className="mt-2 flex gap-2">
                  <div className="flex items-center px-3 rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-surface-container-low)] text-sm font-medium">
                    +91
                  </div>
                  <input
                    inputMode="numeric"
                    maxLength={10}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                    placeholder="9876543210"
                    className="flex-1 rounded-lg border border-[var(--color-border-subtle)] bg-white px-3 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-saffron)]/40"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={sendOtp.isPending}
                className="w-full rounded-lg bg-[var(--color-saffron)] hover:bg-[#A34800] disabled:opacity-50 text-white font-medium py-3"
              >
                {sendOtp.isPending ? "Sending..." : "Send OTP"}
              </button>
              <div className="text-center text-[11px] tracking-[0.14em] uppercase text-[var(--color-on-surface-variant)]">
                Then complete profile
              </div>
            </form>
          )}

          {step === 2 && (
            <form onSubmit={handleVerify} className="mt-6 space-y-5">
              {demoOtp && (
                <div className="px-3 py-2 rounded-lg bg-[var(--color-surface-container)] text-sm text-[var(--color-on-surface)] flex items-center gap-2">
                  <Icon name="lock_clock" style={{ fontSize: 18 }} />
                  Demo OTP: <span className="font-mono font-semibold">{demoOtp}</span>
                </div>
              )}
              <div>
                <label className="text-[11px] tracking-[0.14em] uppercase font-semibold text-[var(--color-on-surface-variant)]">
                  6-digit verification code
                </label>
                <div className="mt-2 flex gap-2 justify-between">
                  {otp.map((d, i) => (
                    <input
                      key={i}
                      ref={(el) => { inputs.current[i] = el; }}
                      inputMode="numeric"
                      maxLength={1}
                      value={d}
                      onChange={(e) => handleOtpChange(i, e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Backspace" && !d && i > 0) inputs.current[i - 1]?.focus();
                      }}
                      onPaste={(e) => {
                        const txt = e.clipboardData.getData("text");
                        if (/^\d{6}$/.test(txt)) {
                          e.preventDefault();
                          setOtp(txt.split(""));
                          inputs.current[5]?.focus();
                        }
                      }}
                      className="w-12 h-12 text-center text-lg font-semibold rounded-lg border border-[var(--color-border-subtle)] bg-white focus:outline-none focus:ring-2 focus:ring-[var(--color-saffron)]/40"
                    />
                  ))}
                </div>
              </div>
              <div>
                <label className="text-[11px] tracking-[0.14em] uppercase font-semibold text-[var(--color-on-surface-variant)]">
                  Full name
                </label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Mamta Sharma"
                  className="mt-2 w-full rounded-lg border border-[var(--color-border-subtle)] bg-white px-3 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-saffron)]/40"
                />
              </div>
              <div>
                <label className="text-[11px] tracking-[0.14em] uppercase font-semibold text-[var(--color-on-surface-variant)]">
                  Assigned zone
                </label>
                <select
                  value={zone}
                  onChange={(e) => setZone(e.target.value)}
                  className="mt-2 w-full rounded-lg border border-[var(--color-border-subtle)] bg-white px-3 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-saffron)]/40"
                >
                  {ZONES.map((z) => (
                    <option key={z} value={z}>{z}</option>
                  ))}
                </select>
              </div>
              <button
                type="submit"
                disabled={!canVerify}
                className="w-full rounded-lg bg-[var(--color-saffron)] hover:bg-[#A34800] disabled:bg-[var(--color-surface-container-highest)] disabled:text-[var(--color-on-surface-variant)] text-white font-medium py-3"
              >
                {verifyOtp.isPending ? "Verifying..." : "Verify & Continue"}
              </button>
              <button
                type="button"
                onClick={() => setStep(1)}
                className="w-full text-sm text-[var(--color-on-surface-variant)]"
              >
                Use a different phone number
              </button>
            </form>
          )}

          <p className="mt-7 text-xs text-[var(--color-on-surface-variant)] text-center">
            By registering, you agree to the{" "}
            <a className="text-[var(--color-saffron)] underline" href="#">Safety Protocols</a> and{" "}
            <a className="text-[var(--color-saffron)] underline" href="#">Privacy Terms</a>.
          </p>
        </div>
      </main>
    </div>
  );
}
