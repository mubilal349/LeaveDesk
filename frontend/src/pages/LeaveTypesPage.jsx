import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Check,
  ChevronDown,
  Clock3,
  Edit3,
  FileText,
  Loader2,
  Plus,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";

import { useEmployee } from "../context/AuthContext";
import { leaveTypeService } from "../services/leaveTypeService";
import Button from "../components/common/Button";
import Input from "../components/common/Input";
import Modal from "../components/common/Modal";
import StatusBadge from "../components/common/StatusBadge";

const emptyForm = {
  name: "",
  code: "",
  description: "",
  defaultDays: "20",
  requiresAttachment: false,
};

export default function LeaveTypesPage() {
  const { api, employee } = useEmployee();
  const isAdmin = employee?.role === "ADMIN";

  const [leaveTypes, setLeaveTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ACTIVE");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingLeaveType, setEditingLeaveType] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState("");

  const loadLeaveTypes = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const includeInactive = isAdmin && statusFilter !== "ACTIVE";

      const response = await leaveTypeService.getAll(api, includeInactive);

      setLeaveTypes(response?.data?.leaveTypes || []);
    } catch (err) {
      setError(err.message || "Unable to load leave types.");
    } finally {
      setLoading(false);
    }
  }, [api, isAdmin, statusFilter]);

  useEffect(() => {
    loadLeaveTypes();
  }, [loadLeaveTypes]);

  const filteredLeaveTypes = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return leaveTypes.filter((item) => {
      const matchesSearch =
        !normalizedSearch ||
        item.name?.toLowerCase().includes(normalizedSearch) ||
        item.code?.toLowerCase().includes(normalizedSearch) ||
        item.description?.toLowerCase().includes(normalizedSearch);

      const matchesStatus =
        !isAdmin ||
        statusFilter === "ALL" ||
        (statusFilter === "ACTIVE" && item.isActive) ||
        (statusFilter === "INACTIVE" && !item.isActive);

      return matchesSearch && matchesStatus;
    });
  }, [leaveTypes, search, statusFilter, isAdmin]);

  const activeCount = leaveTypes.filter((item) => item.isActive).length;
  const inactiveCount = leaveTypes.length - activeCount;

  const openCreateModal = () => {
    setEditingLeaveType(null);
    setForm(emptyForm);
    setFormError("");
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingLeaveType(item);
    setForm({
      name: item.name || "",
      code: item.code || "",
      description: item.description || "",
      defaultDays: String(item.defaultDays ?? ""),
      requiresAttachment: Boolean(item.requiresAttachment),
    });
    setFormError("");
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;
    setModalOpen(false);
    setEditingLeaveType(null);
    setForm(emptyForm);
    setFormError("");
  };

  const updateForm = (field, value) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");
    setSuccess("");

    const name = form.name.trim();
    const code = form.code.trim().toUpperCase();
    const defaultDays = Number(form.defaultDays);

    if (!name || !code) {
      setFormError("Please enter a leave type name and code.");
      return;
    }

    if (!Number.isFinite(defaultDays) || defaultDays < 0) {
      setFormError("Please enter a valid number of leave days.");
      return;
    }

    const payload = {
      name,
      code,
      description: form.description.trim() || null,
      defaultDays,
      requiresAttachment: form.requiresAttachment,
    };

    setSaving(true);

    try {
      if (editingLeaveType) {
        await leaveTypeService.update(api, editingLeaveType.id, payload);
        setSuccess("Leave type updated successfully.");
      } else {
        await leaveTypeService.create(api, payload);
        setSuccess("Leave type created successfully.");
      }

      setModalOpen(false);
      setEditingLeaveType(null);
      setForm(emptyForm);

      await loadLeaveTypes();
    } catch (err) {
      setFormError(err.message || "Unable to save this leave type.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (item) => {
    const nextStatus = !item.isActive;
    const action = nextStatus ? "activate" : "deactivate";

    if (!window.confirm(`Are you sure you want to ${action} "${item.name}"?`)) {
      return;
    }

    setError("");
    setSuccess("");

    try {
      await leaveTypeService.toggleStatus(api, item.id, nextStatus);

      setSuccess(
        `${item.name} has been ${nextStatus ? "activated" : "deactivated"}.`,
      );

      await loadLeaveTypes();
    } catch (err) {
      setError(err.message || "Unable to update leave type status.");
    }
  };

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700">
              <CalendarDays size={20} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">Leave Types</h1>
              <p className="text-sm text-slate-500">
                Organization leave policies and allowances
              </p>
            </div>
          </div>
        </div>

        {isAdmin && (
          <Button onClick={openCreateModal} icon={Plus}>
            Add Leave Type
          </Button>
        )}
      </div>

      {success && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          <Check size={17} />
          {success}
          <button
            type="button"
            onClick={() => setSuccess("")}
            className="ml-auto rounded-md p-1 hover:bg-emerald-100"
            aria-label="Dismiss success message"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {error && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>{error}</span>
          <button
            type="button"
            onClick={loadLeaveTypes}
            className="shrink-0 font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">
              {isAdmin ? "Total Leave Types" : "Available Leave Types"}
            </p>
            <div className="rounded-xl bg-indigo-50 p-2.5 text-indigo-600">
              <FileText size={19} />
            </div>
          </div>
          <p className="mt-3 text-3xl font-bold text-slate-900">
            {loading ? "—" : leaveTypes.length}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {isAdmin ? "Configured policies" : "Active policies"}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">Active Types</p>
            <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-600">
              <Check size={19} />
            </div>
          </div>
          <p className="mt-3 text-3xl font-bold text-slate-900">
            {loading ? "—" : activeCount}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Currently available policies
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">Inactive Types</p>
            <div className="rounded-xl bg-slate-100 p-2.5 text-slate-500">
              <Clock3 size={19} />
            </div>
          </div>
          <p className="mt-3 text-3xl font-bold text-slate-900">
            {loading ? "—" : isAdmin ? inactiveCount : "—"}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {isAdmin ? "Disabled policies" : "Admin visibility only"}
          </p>
        </div>
      </div>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-bold text-slate-900">Organization Policies</h2>
            <p className="mt-1 text-xs text-slate-500">
              Review and manage available leave categories
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative min-w-0 sm:w-64">
              <Search
                size={17}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search leave types..."
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
              />
            </div>

            {isAdmin && (
              <div className="relative">
                <select
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value)}
                  className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-2.5 pl-4 pr-10 text-sm font-medium text-slate-700 outline-none focus:border-indigo-500 sm:w-40"
                >
                  <option value="ACTIVE">Active</option>
                  <option value="INACTIVE">Inactive</option>
                  <option value="ALL">All statuses</option>
                </select>
                <ChevronDown
                  size={16}
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
              </div>
            )}
          </div>
        </div>

        {loading ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3">
            <Loader2 size={27} className="animate-spin text-indigo-600" />
            <p className="text-sm text-slate-500">Loading leave types...</p>
          </div>
        ) : filteredLeaveTypes.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
            <div className="mb-4 rounded-2xl bg-slate-100 p-4 text-slate-400">
              <CalendarDays size={28} />
            </div>
            <h3 className="font-semibold text-slate-800">
              {search ? "No matching leave types" : "No leave types found"}
            </h3>
            <p className="mt-1 max-w-sm text-sm text-slate-500">
              {search
                ? "Try another search term."
                : isAdmin
                  ? "Create your first leave type to configure your organization's leave policies."
                  : "There are currently no available leave policies."}
            </p>

            {isAdmin && !search && statusFilter !== "INACTIVE" && (
              <Button
                className="mt-4"
                size="sm"
                icon={Plus}
                onClick={openCreateModal}
              >
                Create Leave Type
              </Button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left">
              <thead className="bg-slate-50">
                <tr className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-6 py-4">Leave Type</th>
                  <th className="px-6 py-4">Code</th>
                  <th className="px-6 py-4">Default Days</th>
                  <th className="px-6 py-4">Attachment</th>
                  <th className="px-6 py-4">Status</th>
                  {isAdmin && <th className="px-6 py-4 text-right">Actions</th>}
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredLeaveTypes.map((item) => (
                  <tr key={item.id} className="transition hover:bg-slate-50/70">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                          <CalendarDays size={18} />
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-800">
                            {item.name}
                          </p>
                          <p className="mt-0.5 max-w-xs truncate text-xs text-slate-400">
                            {item.description || "No description provided"}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-xs font-semibold text-slate-600">
                        {item.code}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <span className="font-semibold text-slate-800">
                        {Number(item.defaultDays)}
                      </span>
                      <span className="ml-1 text-xs text-slate-400">days</span>
                    </td>

                    <td className="px-6 py-4">
                      {item.requiresAttachment ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700">
                          <ShieldCheck size={15} />
                          Required
                        </span>
                      ) : (
                        <span className="text-xs text-slate-400">
                          Not required
                        </span>
                      )}
                    </td>

                    <td className="px-6 py-4">
                      <StatusBadge
                        status={item.isActive ? "ACTIVE" : "INACTIVE"}
                      />
                    </td>

                    {isAdmin && (
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal(item)}
                            title="Edit leave type"
                            aria-label={`Edit ${item.name}`}
                            className="rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
                          >
                            <Edit3 size={16} />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleToggleStatus(item)}
                            title={item.isActive ? "Deactivate" : "Activate"}
                            aria-label={`${item.isActive ? "Deactivate" : "Activate"} ${item.name}`}
                            className={`rounded-lg border p-2 transition ${
                              item.isActive
                                ? "border-slate-200 text-slate-500 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                                : "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                            }`}
                          >
                            {item.isActive ? (
                              <X size={16} />
                            ) : (
                              <Check size={16} />
                            )}
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && filteredLeaveTypes.length > 0 && (
          <div className="flex flex-col gap-2 border-t border-slate-100 px-6 py-4 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
            <span>
              Showing {filteredLeaveTypes.length} of {leaveTypes.length} leave
              types
            </span>
            {isAdmin && (
              <span>Only administrators can modify leave policies.</span>
            )}
          </div>
        )}
      </section>

      <Modal
        open={modalOpen}
        onClose={closeModal}
        title={editingLeaveType ? "Edit Leave Type" : "Create Leave Type"}
        description={
          editingLeaveType
            ? "Update this organization's leave policy."
            : "Add a new leave category to your organization."
        }
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          {formError && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {formError}
            </div>
          )}

          <div className="grid gap-5 sm:grid-cols-2">
            <Input
              label="Leave Type Name"
              placeholder="e.g. Annual Leave"
              value={form.name}
              onChange={(event) => updateForm("name", event.target.value)}
              required
            />

            <Input
              label="Leave Code"
              placeholder="e.g. ANNUAL"
              value={form.code}
              onChange={(event) => updateForm("code", event.target.value)}
              required
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-700">
              Description
            </label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(event) =>
                updateForm("description", event.target.value)
              }
              placeholder="Describe when employees can use this leave..."
              className="w-full resize-y rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
            />
          </div>

          <Input
            label="Default Leave Days"
            type="number"
            min="0"
            step="0.5"
            placeholder="20"
            value={form.defaultDays}
            onChange={(event) => updateForm("defaultDays", event.target.value)}
            required
          />

          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-4 transition hover:bg-slate-50">
            <input
              type="checkbox"
              checked={form.requiresAttachment}
              onChange={(event) =>
                updateForm("requiresAttachment", event.target.checked)
              }
              className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-indigo-600"
            />
            <span>
              <span className="block text-sm font-semibold text-slate-800">
                Require supporting attachment
              </span>
              <span className="mt-1 block text-xs text-slate-500">
                Employees must provide a document when requesting this leave.
              </span>
            </span>
          </label>

          <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-100 pt-5 sm:flex-row">
            <Button variant="secondary" onClick={closeModal} disabled={saving}>
              Cancel
            </Button>

            <Button type="submit" loading={saving}>
              {editingLeaveType ? "Save Changes" : "Create Leave Type"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
