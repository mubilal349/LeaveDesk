import { SignIn, Show, UserButton, useAuth, useUser } from "@clerk/react";

import { useState } from "react";

import {
  CalendarDays,
  Check,
  Clock3,
  Copy,
  Fingerprint,
  ShieldCheck,
  Users,
} from "lucide-react";

function Brand({ light = false }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-600/20">
        <CalendarDays size={23} />
      </div>

      <div>
        <h1
          className={`text-xl font-bold tracking-tight ${
            light ? "text-white" : "text-slate-900"
          }`}
        >
          LeaveDesk
        </h1>

        <p className={`text-xs ${light ? "text-slate-400" : "text-slate-500"}`}>
          Employee Leave Management
        </p>
      </div>
    </div>
  );
}

function SignInPage() {
  return (
    <main className="grid min-h-screen bg-slate-50 lg:grid-cols-2">
      {/* Left section */}
      <section className="relative hidden flex-col justify-between overflow-hidden bg-slate-950 p-12 text-white lg:flex">
        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-indigo-600/20 blur-3xl" />
        <div className="absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-blue-500/20 blur-3xl" />

        <Brand light />

        <div className="relative z-10 max-w-lg">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-indigo-200">
            <ShieldCheck size={16} />
            Secure employee workspace
          </div>

          <h2 className="text-5xl font-bold leading-tight tracking-tight">
            Manage leave.
            <br />
            <span className="text-indigo-400">Work better.</span>
          </h2>

          <p className="mt-6 max-w-md text-lg leading-8 text-slate-400">
            A centralized workspace for employee leave requests, approvals,
            leave balances, and team coordination.
          </p>

          <div className="mt-12 space-y-6">
            {[
              {
                icon: CalendarDays,
                title: "Leave management",
                description: "Submit and track employee leave requests.",
              },
              {
                icon: Users,
                title: "Team coordination",
                description: "Keep managers and employees connected.",
              },
              {
                icon: Clock3,
                title: "Approval workflow",
                description: "Manage leave approvals efficiently.",
              },
            ].map((feature) => {
              const Icon = feature.icon;

              return (
                <div key={feature.title} className="flex items-center gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-indigo-400">
                    <Icon size={21} />
                  </div>

                  <div>
                    <h3 className="font-semibold text-white">
                      {feature.title}
                    </h3>
                    <p className="mt-1 text-sm text-slate-400">
                      {feature.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <p className="relative z-10 text-sm text-slate-500">
          © 2026 LeaveDesk. All rights reserved.
        </p>
      </section>

      {/* Right section */}
      <section className="flex min-h-screen items-center justify-center px-5 py-12 sm:px-10">
        <div className="w-full max-w-md">
          <div className="mb-10 lg:hidden">
            <Brand />
          </div>

          <div className="mb-8">
            <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-indigo-600">
              Welcome back
            </p>

            <h2 className="text-3xl font-bold tracking-tight text-slate-900">
              Sign in to LeaveDesk
            </h2>

            <p className="mt-3 leading-6 text-slate-500">
              Access your workspace and manage your employee account.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-xl shadow-slate-200/50 sm:p-6">
            <SignIn
              appearance={{
                elements: {
                  rootBox: "w-full",
                  card: "w-full shadow-none border-0",
                  headerTitle: "text-slate-900",
                  headerSubtitle: "text-slate-500",
                  formButtonPrimary:
                    "bg-indigo-600 hover:bg-indigo-700 text-sm normal-case shadow-none",
                  formFieldInput:
                    "rounded-lg border-slate-200 focus:ring-indigo-500",
                  footerActionLink: "text-indigo-600 hover:text-indigo-700",
                  identityPreviewEditButton: "text-indigo-600",
                },
              }}
            />
          </div>

          <div className="mt-8 flex items-center justify-center gap-2 text-sm text-slate-400">
            <ShieldCheck size={16} />
            Protected authentication powered by Clerk
          </div>
        </div>
      </section>
    </main>
  );
}

function AuthenticatedDashboard() {
  const { getToken } = useAuth();
  const { user } = useUser();

  const [token, setToken] = useState("");
  const [message, setMessage] = useState("");
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);

  const generateToken = async () => {
    try {
      setLoading(true);
      setMessage("");
      setCopied(false);

      const sessionToken = await getToken();

      if (!sessionToken) {
        throw new Error("Unable to retrieve your session token.");
      }

      setToken(sessionToken);
      setMessage("Your session token is ready.");
    } catch (error) {
      setMessage(error.message || "Unable to generate token.");
    } finally {
      setLoading(false);
    }
  };

  const copyToken = async () => {
    try {
      await navigator.clipboard.writeText(token);
      setCopied(true);
    } catch {
      setMessage("Unable to copy token. Please copy it manually.");
    }
  };

  return (
    <main className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
          <Brand />

          <div className="flex items-center gap-4">
            <span className="hidden text-sm text-slate-500 sm:block">
              Administrator workspace
            </span>
            <UserButton />
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:py-14">
        <div className="mb-10">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Authenticated successfully
          </div>

          <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Welcome back, {user?.firstName || "Employee"}!
          </h2>

          <p className="mt-3 text-slate-500">
            Your LeaveDesk authentication workspace is ready.
          </p>
        </div>

        {/* User card */}
        <div className="mb-8 grid gap-5 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:col-span-2">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                <Fingerprint size={28} />
              </div>

              <div>
                <h3 className="font-semibold text-slate-900">
                  Account information
                </h3>
                <p className="text-sm text-slate-500">
                  Your current Clerk account
                </p>
              </div>
            </div>

            <div className="mt-7 grid gap-5 sm:grid-cols-2">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                  Full name
                </p>
                <p className="mt-2 font-medium text-slate-800">
                  {user?.fullName || "Not available"}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                  Email address
                </p>
                <p className="mt-2 break-all font-medium text-slate-800">
                  {user?.primaryEmailAddress?.emailAddress || "Not available"}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-indigo-600 p-6 text-white shadow-lg shadow-indigo-600/20">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
              <ShieldCheck size={23} />
            </div>

            <p className="mt-5 text-sm text-indigo-100">
              Authentication status
            </p>

            <h3 className="mt-1 text-2xl font-bold">Verified</h3>

            <p className="mt-3 text-sm leading-6 text-indigo-100">
              Your Clerk session is active and ready for API testing.
            </p>
          </div>
        </div>

        {/* Token section */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                  <Fingerprint size={22} />
                </div>

                <div>
                  <h3 className="font-semibold text-slate-900">
                    API session token
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Generate a token to test protected backend endpoints.
                  </p>
                </div>
              </div>
            </div>

            <button
              onClick={generateToken}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Fingerprint size={17} />
              {loading ? "Generating..." : "Generate token"}
            </button>
          </div>

          {message && (
            <div className="mt-6 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
              {message}
            </div>
          )}

          {token && (
            <div className="mt-7">
              <div className="mb-3 flex items-center justify-between">
                <label className="text-sm font-semibold text-slate-700">
                  Session token
                </label>

                <span className="text-xs font-medium text-emerald-600">
                  Generated
                </span>
              </div>

              <textarea
                value={token}
                readOnly
                rows={7}
                className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-xs leading-6 text-slate-600 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
              />

              <button
                onClick={copyToken}
                className="mt-4 inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                {copied ? <Check size={16} /> : <Copy size={16} />}
                {copied ? "Copied" : "Copy token"}
              </button>

              <p className="mt-4 text-sm leading-6 text-amber-700">
                Keep this token private. Never share it or commit it to Git. Use
                it locally in Thunder Client for API testing.
              </p>
            </div>
          )}
        </section>

        <p className="mt-8 text-center text-xs text-slate-400">
          LeaveDesk · Employee Leave Management · Development environment
        </p>
      </div>
    </main>
  );
}

export default function App() {
  return (
    <>
      <Show when="signed-out">
        <SignInPage />
      </Show>

      <Show when="signed-in">
        <AuthenticatedDashboard />
      </Show>
    </>
  );
}
