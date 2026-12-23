import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  Users,
  Wallet,
  X,
} from "lucide-react";

import { useEmployee } from "../context/AuthContext";
import { leaveBalanceService } from "../services/leaveBalanceService";
import { leaveTypeService } from "../services/leaveTypeService";

const currentYear = new Date().getFullYear();

const getYears = () =>
  Array.from({ length: 5 }, (_, index) => currentYear - 2 + index);

const formatDays = (value) =>
  Number(value || 0).toLocaleString(undefined, {
    maximumFractionDigits: 2,
  });

function SummaryCard({ title, value, subtitle, icon: Icon, color }) {
  const colors = {
    indigo: "bg-indigo-50 text-indigo-600",
    emerald: "bg-emerald-50 text-emerald-600",
    amber: "bg-amber-50 text-amber-600",
    blue: "bg-blue-50 text-blue-600",
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <h3 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
            {value}
          </h3>
          <p className="mt-1 text-xs text-slate-400">{subtitle}</p>
        </div>

        <div className={`rounded-xl p-3 ${colors[color]}`}>
          <Icon size={21} />
        </div>
      </div>
    </div>
  );
}

function BalanceProgress({ total, remaining }) {
  const percentage =
    total > 0 ? Math.min(Math.max((remaining / total) * 100, 0), 100) : 0;

  return (
    <div className="min-w-[120px]">
      <div className="mb-2 flex justify-between text-xs">
        <span className="font-semibold text-slate-700">
          {formatDays(remaining)} left
        </span>
        <span className="text-slate-400">{Math.round(percentage)}%</span>
      </div>

      <div className="h-2 overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full transition-all ${
            percentage > 50
              ? "bg-emerald-500"
              : percentage > 20
                ? "bg-amber-500"
                : "bg-red-500"
          }`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

function AllocationModal({
  employees,
  leaveTypes,
  year,
  onClose,
  onSuccess,
  api,
}) {
  const [form, setForm] = useState({
    userId: "",
    leaveTypeId: "",
    entitledDays: "",
    carriedOverDays: "0",
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const selectedEmployee = employees.find(
    (employee) => employee.id === form.userId,
  );

  const selectedLeaveType = leaveTypes.find(
    (type) => type.id === form.leaveTypeId,
  );

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));

    if (name === "leaveTypeId") {
      const leaveType = leaveTypes.find((type) => type.id === value);

      if (leaveType) {
        setForm((current) => ({
          ...current,
          leaveTypeId: value,
          entitledDays: String(leaveType.defaultDays),
        }));
      }
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!form.userId || !form.leaveTypeId) {
      setError("Please select an employee and leave type.");
      return;
    }

    if (form.entitledDays === "" || form.carriedOverDays === "") {
      setError("Please enter all required leave day values.");
      return;
    }

    const entitledDays = Number(form.entitledDays);
    const carriedOverDays = Number(form.carriedOverDays);

    if (
      !Number.isFinite(entitledDays) ||
      !Number.isFinite(carriedOverDays) ||
      entitledDays < 0 ||
      carriedOverDays < 0 ||
      entitledDays > 999.99 ||
      carriedOverDays > 999.99 ||
      Math.round(entitledDays * 100) !== entitledDays * 100 ||
      Math.round(carriedOverDays * 100) !== carriedOverDays * 100
    ) {
      setError("Enter valid leave days with a maximum of two decimal places.");
      return;
    }

    try {
      setSaving(true);

      await onSuccess({
        userId: form.userId,
        leaveTypeId: form.leaveTypeId,
        year,
        entitledDays,
        carriedOverDays,
      });
    } catch (err) {
      setError(err.message || "Unable to allocate leave balance.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !saving) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="allocation-title"
        className="my-auto w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
          <div>
            <h2
              id="allocation-title"
              className="text-lg font-bold text-slate-900"
            >
              Allocate Leave Balance
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Assign leave entitlement for {year}.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          {error && (
            <div className="flex gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              <AlertCircle size={18} className="shrink-0" />
              {error}
            </div>
          )}

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Employee <span className="text-red-500">*</span>
            </label>

            <select
              name="userId"
              value={form.userId}
              onChange={handleChange}
              required
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            >
              <option value="">Select employee</option>
              {employees.map((employee) => (
                <option key={employee.id} value={employee.id}>
                  {employee.firstName} {employee.lastName} — {employee.email}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Leave Type <span className="text-red-500">*</span>
            </label>

            <select
              name="leaveTypeId"
              value={form.leaveTypeId}
              onChange={handleChange}
              required
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            >
              <option value="">Select leave type</option>
              {leaveTypes.map((type) => (
                <option key={type.id} value={type.id}>
                  {type.name} ({type.code})
                </option>
              ))}
            </select>
          </div>

          {selectedLeaveType && (
            <div className="rounded-xl bg-indigo-50 p-3 text-sm text-indigo-800">
              Default entitlement:{" "}
              <strong>{formatDays(selectedLeaveType.defaultDays)} days</strong>
            </div>
          )}

          {selectedEmployee && (
            <div className="rounded-xl bg-slate-50 p-3 text-sm text-slate-600">
              Allocating leave to{" "}
              <strong className="text-slate-900">
                {selectedEmployee.firstName} {selectedEmployee.lastName}
              </strong>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Entitled Days
              </label>
              <input
                type="number"
                name="entitledDays"
                min="0"
                max="999.99"
                step="0.01"
                value={form.entitledDays}
                onChange={handleChange}
                required
                placeholder="20"
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Carried Over Days
              </label>
              <input
                type="number"
                name="carriedOverDays"
                min="0"
                max="999.99"
                step="0.01"
                value={form.carriedOverDays}
                onChange={handleChange}
                required
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Total available allocation</span>
              <strong className="text-slate-900">
                {formatDays(
                  Number(form.entitledDays || 0) +
                    Number(form.carriedOverDays || 0),
                )}{" "}
                days
              </strong>
            </div>
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <Loader2 size={17} className="animate-spin" />
              ) : (
                <Plus size={17} />
              )}
              {saving ? "Saving..." : "Save Allocation"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function LeaveBalancesPage() {
  const { api, employee } = useEmployee();

  const isAdmin = employee?.role === "ADMIN";
  const isManager = employee?.role === "MANAGER";

  const [year, setYear] = useState(currentYear);
  const [balances, setBalances] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [leaveTypes, setLeaveTypes] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);

  const loadBalances = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response =
        isAdmin || isManager
          ? await leaveBalanceService.getAll(api, year)
          : await leaveBalanceService.getMyBalances(api, year);

      setBalances(response.data?.balances || []);
    } catch (err) {
      setError(err.message || "Unable to load leave balances.");
    } finally {
      setLoading(false);
    }
  }, [api, year, isAdmin, isManager]);

  const loadAllocationOptions = useCallback(async () => {
    console.log("Allocation options check:", {
      role: employee?.role,
      isAdmin,
    });

    if (!isAdmin) return;

    try {
      const [employeeResponse, leaveTypeResponse] = await Promise.all([
        api.get("/employees"),
        leaveTypeService.getAll(api, true),
      ]);

      console.log(
        "FULL LEAVE TYPE API RESPONSE:",
        JSON.stringify(leaveTypeResponse, null, 2),
      );

      const employeeList = employeeResponse.data?.employees || [];
      const leaveTypeList = leaveTypeResponse.data?.leaveTypes || [];

      console.log("EMPLOYEE COUNT:", employeeList.length);
      console.log("LEAVE TYPE COUNT:", leaveTypeList.length);
      console.log("EMPLOYEE DATA:", employeeList);
      console.log("LEAVE TYPE DATA:", leaveTypeList);

      console.log("Current employee role:", employee?.role);

      setEmployees(employeeList);
      setLeaveTypes(leaveTypeList);
    } catch (err) {
      console.error("Allocation options error:", err);
      setError(err.message || "Unable to load allocation options.");
    }
  }, [api, isAdmin, employee]);

  useEffect(() => {
    loadBalances();
  }, [loadBalances]);

  useEffect(() => {
    loadAllocationOptions();
  }, [loadAllocationOptions]);

  const filteredBalances = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (!term) return balances;

    return balances.filter((balance) => {
      const employeeName = balance.user
        ? `${balance.user.firstName} ${balance.user.lastName}`
        : `${employee?.firstName || ""} ${employee?.lastName || ""}`;

      return [
        employeeName,
        balance.user?.email,
        balance.leaveType?.name,
        balance.leaveType?.code,
        balance.user?.department?.name,
      ]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(term));
    });
  }, [balances, search, employee]);

  const summary = useMemo(
    () =>
      filteredBalances.reduce(
        (total, balance) => ({
          entitled: total.entitled + Number(balance.entitledDays || 0),
          carried: total.carried + Number(balance.carriedOverDays || 0),
          used: total.used + Number(balance.usedDays || 0),
          remaining: total.remaining + Number(balance.remainingDays || 0),
        }),
        { entitled: 0, carried: 0, used: 0, remaining: 0 },
      ),
    [filteredBalances],
  );

  const handleAllocation = async (payload) => {
    await leaveBalanceService.allocate(api, payload);
    setModalOpen(false);
    await loadBalances();
  };

  const hasAllocationOptions = employees.length > 0 && leaveTypes.length > 0;

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Wallet size={22} />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Leave Balances
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                {isAdmin
                  ? "Manage employee leave entitlements and balances."
                  : isManager
                    ? "Monitor leave balances across your accessible team."
                    : "Track your available and used leave days."}
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <CalendarDays
              size={17}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <select
              value={year}
              onChange={(event) => setYear(Number(event.target.value))}
              className="rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-8 text-sm font-semibold text-slate-700 outline-none focus:border-indigo-500"
            >
              {getYears().map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={loadBalances}
            disabled={loading}
            className="flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>

          {isAdmin && (
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              disabled={!hasAllocationOptions}
              title={
                hasAllocationOptions
                  ? "Allocate leave"
                  : "Employees and active leave types are required"
              }
              className="flex h-10 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Plus size={17} />
              Allocate Leave
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={19} className="mt-0.5 shrink-0" />
          <div className="flex-1">{error}</div>
          <button
            type="button"
            onClick={loadBalances}
            className="font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="Entitled Days"
          value={formatDays(summary.entitled)}
          subtitle="Allocated leave days"
          icon={CalendarDays}
          color="indigo"
        />

        <SummaryCard
          title="Carried Over"
          value={formatDays(summary.carried)}
          subtitle="Previous year balance"
          icon={Clock3}
          color="blue"
        />

        <SummaryCard
          title="Used Days"
          value={formatDays(summary.used)}
          subtitle="Approved leave consumed"
          icon={CheckCircle2}
          color="amber"
        />

        <SummaryCard
          title="Remaining Days"
          value={formatDays(summary.remaining)}
          subtitle="Available leave days"
          icon={Wallet}
          color="emerald"
        />
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-bold text-slate-900">
              {isAdmin || isManager ? "Employee Balances" : "My Leave Balances"}
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              {filteredBalances.length} balance records for {year}
            </p>
          </div>

          <div className="relative w-full sm:max-w-xs">
            <Search
              size={17}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search employee or leave type..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>
        </div>

        {loading ? (
          <div className="flex min-h-64 flex-col items-center justify-center">
            <Loader2 size={28} className="animate-spin text-indigo-600" />
            <p className="mt-3 text-sm text-slate-500">
              Loading leave balances...
            </p>
          </div>
        ) : filteredBalances.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
              {search ? <Search size={24} /> : <Users size={24} />}
            </div>

            <h3 className="mt-4 font-semibold text-slate-800">
              {search ? "No matching balances" : "No leave balances found"}
            </h3>

            <p className="mt-2 max-w-sm text-sm text-slate-500">
              {search
                ? "Try changing your search term."
                : isAdmin
                  ? `No balances have been allocated for ${year} yet. Use Allocate Leave to get started.`
                  : `No leave balances are available for you in ${year}. Please contact your administrator.`}
            </p>

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="mt-4 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
              >
                Clear search
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  {(isAdmin || isManager) && (
                    <th className="px-5 py-4">Employee</th>
                  )}
                  <th className="px-5 py-4">Leave Type</th>
                  <th className="px-5 py-4">Entitled</th>
                  <th className="px-5 py-4">Carried Over</th>
                  <th className="px-5 py-4">Used</th>
                  <th className="px-5 py-4">Remaining</th>
                  <th className="px-5 py-4">Usage</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredBalances.map((balance) => {
                  const total =
                    Number(balance.entitledDays || 0) +
                    Number(balance.carriedOverDays || 0);

                  const remaining = Number(balance.remainingDays || 0);

                  return (
                    <tr
                      key={balance.id}
                      className="transition hover:bg-slate-50"
                    >
                      {(isAdmin || isManager) && (
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-sm font-bold text-indigo-700">
                              {balance.user?.firstName?.charAt(0) || "U"}
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-slate-800">
                                {balance.user?.firstName}{" "}
                                {balance.user?.lastName}
                              </p>
                              <p className="mt-0.5 text-xs text-slate-400">
                                {balance.user?.department?.name ||
                                  balance.user?.email ||
                                  "Employee"}
                              </p>
                            </div>
                          </div>
                        </td>
                      )}

                      <td className="px-5 py-4">
                        <p className="text-sm font-semibold text-slate-800">
                          {balance.leaveType?.name || "Unknown"}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-400">
                          {balance.leaveType?.code || ""}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-sm font-medium text-slate-700">
                        {formatDays(balance.entitledDays)}
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-600">
                        {formatDays(balance.carriedOverDays)}
                      </td>

                      <td className="px-5 py-4 text-sm font-medium text-amber-600">
                        {formatDays(balance.usedDays)}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`text-sm font-bold ${
                            remaining > 0
                              ? "text-emerald-600"
                              : remaining === 0
                                ? "text-slate-500"
                                : "text-red-600"
                          }`}
                        >
                          {formatDays(remaining)}
                        </span>
                        <span className="ml-1 text-xs text-slate-400">
                          days
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <BalanceProgress total={total} remaining={remaining} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex flex-col justify-between gap-2 border-t border-slate-100 bg-slate-50/70 px-5 py-4 dark:border-slate-800 dark:bg-slate-800/40 sm:flex-row sm:items-center">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Showing {filteredBalances.length} of {balances.length} records
          </p>

          <p className="text-xs text-slate-400 dark:text-slate-500">
            Leave year: {year}
          </p>
        </div>
      </div>

      {isAdmin && modalOpen && (
        <AllocationModal
          employees={employees}
          leaveTypes={leaveTypes}
          year={year}
          api={api}
          onClose={() => setModalOpen(false)}
          onSuccess={handleAllocation}
        />
      )}
    </div>
  );
}
