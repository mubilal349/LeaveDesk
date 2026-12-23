import { SignIn, Show, UserButton, useAuth, useUser } from "@clerk/react";
import { useEffect, useState } from "react";
import {
  CalendarDays,
  Check,
  Copy,
  Eye,
  EyeOff,
  Fingerprint,
  Moon,
  ShieldCheck,
  Sun,
} from "lucide-react";

const css = `
@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@500;700;800&display=swap');
.ld-display{font-family:'Bricolage Grotesque',system-ui,sans-serif;letter-spacing:-.02em}
@keyframes ld-rise{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:none}}
@keyframes ld-drift{50%{transform:translate(60px,40px) scale(1.2)}}
@keyframes ld-float{50%{transform:translateY(-10px)}}
@keyframes ld-pop{50%{transform:scale(1.18)}}
.ld-rise{animation:ld-rise .7s cubic-bezier(.2,.8,.2,1) both}
.ld-drift{animation:ld-drift 12s ease-in-out infinite}
.ld-float{animation:ld-float 6s ease-in-out infinite}
.ld-pop{animation:ld-pop .35s ease}
.ld-spot{position:relative;overflow:hidden}
.ld-spot::after{content:"";position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .3s;
background:radial-gradient(320px circle at var(--x) var(--y),rgba(129,140,248,.18),transparent 70%)}
.ld-spot:hover::after{opacity:1}
html{color-scheme:light}
.ld-dark{color-scheme:dark}
.ld-dark main{background:#0b1020}
.ld-dark main .bg-white,.ld-dark header{background:#151b30}
.ld-dark .border-slate-200{border-color:#2b3352}
.ld-dark .text-slate-900,.ld-dark .text-slate-800,.ld-dark button.border{color:#f1f5f9}
.ld-dark .text-slate-500,.ld-dark .text-slate-400{color:#a5b0cc}
.ld-dark .text-amber-700{color:#fcd34d}
.ld-dark .bg-slate-100{background:#2b3352}
.ld-dark button.border:hover{background:#232b47}
.ld-dark .bg-red-50{background:#3b1520;color:#fca5a5}
main,header,section{transition:background-color .3s}
@media (prefers-reduced-motion:reduce){.ld-rise,.ld-drift,.ld-float,.ld-pop{animation:none}}
`;

// Spotlight that follows the mouse
const spot = (e) => {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--x", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--y", `${e.clientY - r.top}px`);
};

const delay = (s) => ({ animationDelay: `${s}s` });

function Brand({ light = false }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-white transition hover:-rotate-12 hover:scale-110">
        <CalendarDays size={23} />
      </div>
      <span
        className={`ld-display text-xl font-bold ${light ? "text-white" : "text-slate-900"}`}
      >
        LeaveDesk
      </span>
    </div>
  );
}

function ThemeToggle({ dark, onToggle }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-slate-500 transition hover:rotate-12 hover:scale-110"
    >
      <span key={String(dark)} className="ld-pop">
        {dark ? <Sun size={18} /> : <Moon size={18} />}
      </span>
    </button>
  );
}

// Make Clerk's widgets match the theme
const clerkColors = (dark) =>
  dark
    ? {
        colorBackground: "#151b30",
        colorForeground: "#f1f5f9",
        colorMutedForeground: "#a5b0cc",
        colorInput: "#0b1020",
        colorInputForeground: "#f1f5f9",
        colorNeutral: "#ffffff",
        colorPrimary: "#6366f1",
      }
    : { colorPrimary: "#4f46e5" };

// Interactive demo: tap days to plan a break
function LeavePlanner() {
  const [days, setDays] = useState([10, 11, 12]);
  const toggle = (d) =>
    setDays((p) => (p.includes(d) ? p.filter((x) => x !== d) : [...p, d]));

  return (
    <div className="ld-float max-w-sm rounded-3xl border border-white/10 bg-white/10 p-5 backdrop-blur-xl">
      <p className="mb-4 text-sm text-indigo-200">
        Try it: tap the days you’d take off
      </p>
      <div className="grid grid-cols-7 gap-1.5">
        {Array.from({ length: 28 }, (_, i) => i + 1).map((d) => {
          const on = days.includes(d);
          const weekend = d % 7 === 6 || d % 7 === 0;
          return (
            <button
              key={d}
              type="button"
              disabled={weekend}
              aria-pressed={on}
              onClick={() => toggle(d)}
              className={`aspect-square rounded-lg text-sm transition hover:scale-110 disabled:text-white/25 disabled:hover:scale-100 ${
                on
                  ? "ld-pop bg-amber-400 font-bold text-slate-900"
                  : "text-white hover:bg-white/15"
              }`}
            >
              {d}
            </button>
          );
        })}
      </div>
      <p className="mt-4 text-sm text-white" aria-live="polite">
        <span
          key={days.length}
          className="ld-pop ld-display mr-2 inline-block text-3xl font-bold text-amber-300"
        >
          {days.length}
        </span>
        {days.length === 1 ? "day" : "days"} selected
      </p>
    </div>
  );
}

function SignInPage({ dark, onToggle }) {
  return (
    <main className="grid min-h-screen bg-slate-50 lg:grid-cols-2">
      <section className="relative hidden flex-col justify-between gap-8 overflow-hidden bg-indigo-950 p-12 lg:flex">
        <div className="ld-drift absolute -right-24 -top-24 h-96 w-96 rounded-full bg-fuchsia-500/30 blur-3xl" />
        <div
          className="ld-drift absolute -bottom-24 -left-24 h-96 w-96 rounded-full bg-sky-500/30 blur-3xl"
          style={delay(-6)}
        />
        <div className="relative">
          <Brand light />
        </div>
        <div className="relative">
          <h2 className="ld-display ld-rise text-6xl font-extrabold leading-none text-white">
            Plan the break.
            <br />
            Skip the paperwork.
          </h2>
          <p
            className="ld-rise mb-8 mt-5 max-w-md text-lg text-indigo-200"
            style={delay(0.15)}
          >
            Leave requests, approvals, balances and team coordination in one
            place.
          </p>
          <div className="ld-rise" style={delay(0.3)}>
            <LeavePlanner />
          </div>
        </div>
        <p className="relative text-sm text-indigo-300">
          © 2026 LeaveDesk. All rights reserved.
        </p>
      </section>

      <section className="flex min-h-screen items-center justify-center px-5 py-12">
        <div className="ld-rise w-full max-w-md" style={delay(0.2)}>
          <div className="mb-4 flex justify-end">
            <ThemeToggle dark={dark} onToggle={onToggle} />
          </div>
          <div className="mb-8 lg:hidden">
            <Brand />
          </div>
          <h2 className="ld-display text-4xl font-bold text-slate-900">
            Welcome back
          </h2>
          <p className="mb-6 mt-2 text-slate-500">
            Sign in to manage your leave.
          </p>
          <div className="flex justify-center">
            <SignIn
              appearance={{
                variables: clerkColors(dark),
                elements: {
                  formButtonPrimary:
                    "bg-indigo-600 hover:bg-indigo-700 normal-case transition hover:-translate-y-0.5",
                  formFieldInput: "rounded-lg border-slate-200",
                  footerActionLink: "text-indigo-600 hover:text-indigo-700",
                },
              }}
            />
          </div>
          <p className="mt-6 flex items-center justify-center gap-2 text-sm text-slate-400">
            <ShieldCheck size={16} /> Protected authentication powered by Clerk
          </p>
        </div>
      </section>
    </main>
  );
}

function AuthenticatedDashboard({ dark, onToggle }) {
  const { getToken } = useAuth();
  const { user } = useUser();
  const [token, setToken] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);
  const [show, setShow] = useState(false);
  const [expiry, setExpiry] = useState(0);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    if (!expiry) return;
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, [expiry]);

  const left = Math.max(0, Math.ceil((expiry - now) / 1000));

  const generateToken = async () => {
    try {
      setLoading(true);
      setError("");
      setCopied(false);
      const t = await getToken({ skipCache: true });
      if (!t) throw new Error("Unable to retrieve your session token.");
      // Read the expiry time from the JWT payload
      const payload = JSON.parse(
        atob(t.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")),
      );
      setNow(Date.now());
      setExpiry(payload.exp * 1000);
      setToken(t);
    } catch (e) {
      setError(e.message || "Unable to generate token.");
    } finally {
      setLoading(false);
    }
  };

  const copyToken = async () => {
    try {
      await navigator.clipboard.writeText(token);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setShow(true);
      setError("Unable to copy token. Please copy it manually.");
    }
  };

  const card =
    "ld-spot ld-rise rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8";

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4">
          <Brand />
          <div className="flex items-center gap-4">
            <span className="hidden text-sm text-slate-500 sm:block">
              Administrator workspace
            </span>
            <ThemeToggle dark={dark} onToggle={onToggle} />
            <UserButton appearance={{ variables: clerkColors(dark) }} />
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-5xl space-y-6 px-5 py-10">
        <section className="ld-rise relative overflow-hidden rounded-3xl bg-indigo-950 p-8 text-white sm:p-12">
          <div className="ld-drift absolute -right-16 -top-24 h-72 w-72 rounded-full bg-fuchsia-500/40 blur-3xl" />
          <h2 className="ld-display relative text-4xl font-extrabold sm:text-5xl">
            Welcome back, {user?.firstName || "Employee"}
          </h2>
          <p className="relative mt-3 flex items-center gap-2 text-indigo-200">
            <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-emerald-400" />
            You’re signed in and your session is active.
          </p>
        </section>

        <section className={card} style={delay(0.1)} onMouseMove={spot}>
          <h3 className="ld-display text-xl font-bold text-slate-900">
            Your account
          </h3>
          <dl className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-sm text-slate-400">Full name</dt>
              <dd className="font-medium text-slate-800">
                {user?.fullName || "Not available"}
              </dd>
            </div>
            <div>
              <dt className="text-sm text-slate-400">Email address</dt>
              <dd className="break-all font-medium text-slate-800">
                {user?.primaryEmailAddress?.emailAddress || "Not available"}
              </dd>
            </div>
          </dl>
        </section>

        <section className={card} style={delay(0.2)} onMouseMove={spot}>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="ld-display text-xl font-bold text-slate-900">
                API session token
              </h3>
              <p className="text-sm text-slate-500">
                For testing protected backend endpoints.
              </p>
            </div>
            <button
              onClick={generateToken}
              disabled={loading}
              className="relative z-10 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-indigo-600/30 active:scale-95 disabled:opacity-60"
            >
              <Fingerprint
                size={18}
                className={loading ? "animate-pulse" : ""}
              />
              {loading ? "Generating..." : "Generate token"}
            </button>
          </div>

          {error && (
            <p
              role="alert"
              className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-700"
            >
              {error}
            </p>
          )}

          {token && (
            <div key={token} className="ld-rise relative z-10 mt-6">
              <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full transition-all duration-300 ${left > 15 ? "bg-emerald-500" : "bg-amber-500"}`}
                  style={{ width: `${Math.min(100, (left / 60) * 100)}%` }}
                />
              </div>
              <p className="mt-2 text-sm text-slate-500">
                {left
                  ? `Expires in ${left}s`
                  : "Expired. Generate a new token."}
              </p>
              <p className="mt-4 max-h-40 overflow-auto break-all rounded-xl bg-slate-900 p-4 font-mono text-xs leading-6 text-emerald-300">
                {show ? token : "•".repeat(96)}
              </p>
              <div className="mt-4 flex gap-3">
                <button
                  onClick={copyToken}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold transition hover:bg-slate-50 active:scale-95"
                >
                  {copied ? (
                    <Check size={16} className="ld-pop text-emerald-600" />
                  ) : (
                    <Copy size={16} />
                  )}
                  {copied ? "Copied" : "Copy token"}
                </button>
                <button
                  onClick={() => setShow(!show)}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold transition hover:bg-slate-50 active:scale-95"
                >
                  {show ? <EyeOff size={16} /> : <Eye size={16} />}
                  {show ? "Hide token" : "Show token"}
                </button>
              </div>
              <p className="mt-4 text-sm text-amber-700">
                Keep this token private. Never share it or commit it to Git.
              </p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

// Saved choice first, otherwise the device setting
const initialDark = () => {
  try {
    const saved = localStorage.getItem("ld-theme");
    if (saved) return saved === "dark";
  } catch {}
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
};

export default function App() {
  const [dark, setDark] = useState(initialDark);
  const toggle = () => {
    setDark(!dark);
    try {
      localStorage.setItem("ld-theme", dark ? "light" : "dark");
    } catch {}
  };

  return (
    <div className={dark ? "ld-dark" : ""}>
      <style>{css}</style>
      <Show when="signed-out">
        <SignInPage dark={dark} onToggle={toggle} />
      </Show>
      <Show when="signed-in">
        <AuthenticatedDashboard dark={dark} onToggle={toggle} />
      </Show>
    </div>
  );
}
