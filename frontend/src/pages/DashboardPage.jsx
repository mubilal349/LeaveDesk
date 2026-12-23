import { Link } from "react-router-dom";
import {
  ArrowRight,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Mail,
  ShieldCheck,
  UserRound,
  Users,
} from "lucide-react";

import { useEmployee } from "../context/AuthContext";
import StatusBadge from "../components/common/StatusBadge";

function InfoCard({ icon: Icon, label, value, description }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
          <Icon size={20} />
        </div>
        <div>
          <p className="text-xs font-medium text-slate-500">{label}</p>
          <p className="mt-1 font-bold text-slate-900">
            {value || "Not assigned"}
          </p>
        </div>
      </div>
      {description && (
        <p className="mt-4 text-xs text-slate-400">{description}</p>
      )}
    </div>
  );
}

export default function DashboardPage() {
  const { employee } = useEmployee();

  const firstName = employee?.firstName || "there";
  const fullName =
    [employee?.firstName, employee?.lastName].filter(Boolean).join(" ") ||
    "Employee";

  const role = employee?.role || "EMPLOYEE";
  const department =
    employee?.department?.name || employee?.departmentName || "Not assigned";

  const manager = employee?.manager
    ? [employee.manager.firstName, employee.manager.lastName]
        .filter(Boolean)
        .join(" ")
    : "Not assigned";

  const initials =
    [employee?.firstName?.[0], employee?.lastName?.[0]]
      .filter(Boolean)
      .join("")
      .toUpperCase() || "U";

  return (
    <div className="space-y-7">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-700 via-indigo-600 to-violet-600 p-7 text-white shadow-lg shadow-indigo-600/15 sm:p-9">
        <div className="pointer-events-none absolute -right-12 -top-24 h-72 w-72 rounded-full border-[35px] border-white/5" />
        <div className="pointer-events-none absolute -bottom-32 right-36 h-64 w-64 rounded-full bg-white/5" />

        <div className="relative z-10 max-w-2xl">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-indigo-50">
            <CalendarDays size={14} />
            LeaveDesk Workspace
          </div>

          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            Welcome back, {firstName}!
          </h1>

          <p className="mt-3 max-w-lg text-sm leading-6 text-indigo-100 sm:text-base">
            Manage your organization's leave policies and keep your employee
            information up to date from one place.
          </p>

          <Link
            to="/leave-types"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-indigo-700 shadow-sm transition hover:bg-indigo-50"
          >
            Explore Leave Types
            <ArrowRight size={17} />
          </Link>
        </div>

        <div className="relative z-10 mt-8 flex items-center gap-3 border-t border-white/15 pt-5 sm:absolute sm:bottom-9 sm:right-9 sm:mt-0 sm:border-0 sm:pt-0">
          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-white/15 text-lg font-bold">
            {initials}
          </div>
          <div>
            <p className="font-semibold">{fullName}</p>
            <p className="text-xs text-indigo-100">
              {role.charAt(0) + role.slice(1).toLowerCase()}
            </p>
          </div>
        </div>
      </section>

      <section>
        <div className="mb-4">
          <h2 className="text-lg font-bold text-slate-900">
            Your Profile Overview
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Information from your LeaveDesk employee profile.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <InfoCard
            icon={UserRound}
            label="Employee"
            value={fullName}
            description="Your registered employee name"
          />

          <InfoCard
            icon={ShieldCheck}
            label="Account Role"
            value={role.charAt(0) + role.slice(1).toLowerCase()}
            description="Your access level in LeaveDesk"
          />

          <InfoCard
            icon={Building2}
            label="Department"
            value={department}
            description="Your assigned organization department"
          />

          <InfoCard
            icon={Mail}
            label="Email Address"
            value={employee?.email || "Not available"}
            description="Your registered work email"
          />

          <InfoCard
            icon={Users}
            label="Reporting Manager"
            value={manager}
            description="Your assigned reporting manager"
          />

          <InfoCard
            icon={CheckCircle2}
            label="Employee Status"
            value={
              employee?.status
                ? employee.status.charAt(0) +
                  employee.status.slice(1).toLowerCase()
                : "Active"
            }
            description="Your current employee account status"
          />
        </div>
      </section>

      <section className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
              <CalendarDays size={21} />
            </div>
            <div>
              <h3 className="font-bold text-slate-900">Leave Policies</h3>
              <p className="text-xs text-slate-500">
                Review your organization's leave categories.
              </p>
            </div>
          </div>

          <p className="mt-4 text-sm leading-6 text-slate-500">
            Explore available leave types, default allowances, and supporting
            document requirements.
          </p>

          <Link
            to="/leave-types"
            className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 transition hover:text-indigo-800"
          >
            View leave policies
            <ArrowRight size={16} />
          </Link>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
              <Clock3 size={21} />
            </div>
            <div>
              <h3 className="font-bold text-slate-900">Account Information</h3>
              <p className="text-xs text-slate-500">
                Your current workspace access.
              </p>
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between rounded-xl bg-slate-50 p-4">
            <div>
              <p className="text-xs text-slate-500">Account status</p>
              <p className="mt-1 text-sm font-semibold text-slate-800">
                {employee?.status || "Active"}
              </p>
            </div>
            <StatusBadge status={employee?.status || "ACTIVE"} />
          </div>
        </div>
      </section>
    </div>
  );
}
