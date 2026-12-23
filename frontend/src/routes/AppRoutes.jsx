import { Navigate, Route, Routes } from "react-router-dom";
import { AlertCircle, CalendarDays, Loader2 } from "lucide-react";

import { useEmployee } from "../context/AuthContext";
import AppLayout from "../components/layout/AppLayout";
import DashboardPage from "../pages/DashboardPage";
import LeaveTypesPage from "../pages/LeaveTypesPage";
import LeaveBalancesPage from "../pages/LeaveBalancesPage";

function LoadingScreen() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50">
      <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-lg">
        <CalendarDays size={27} />
      </div>

      <Loader2 size={25} className="animate-spin text-indigo-600" />

      <p className="mt-4 text-sm font-medium text-slate-600">
        Preparing your LeaveDesk workspace...
      </p>
    </div>
  );
}

function ProfileError({ message }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-5">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
          <AlertCircle size={27} />
        </div>

        <h1 className="mt-5 text-xl font-bold text-slate-900">
          Unable to load your profile
        </h1>

        <p className="mt-2 text-sm leading-6 text-slate-500">
          {message || "Your employee profile could not be loaded."}
        </p>

        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-6 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
        >
          Try again
        </button>
      </div>
    </div>
  );
}

export default function AppRoutes() {
  const { employee, loading, error } = useEmployee();

  if (loading) {
    return <LoadingScreen />;
  }

  if (error || !employee) {
    return <ProfileError message={error} />;
  }

  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />

        <Route path="/dashboard" element={<DashboardPage />} />

        <Route path="/leave-balances" element={<LeaveBalancesPage />} />

        <Route path="/leave-types" element={<LeaveTypesPage />} />

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Route>
    </Routes>
  );
}
