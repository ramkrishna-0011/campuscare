"use client";

import React, { useState } from "react";
import {
  ShieldCheck,
  Layers,
  BarChart3,
  Users,
  Tags,
  Download,
  UserPlus,
  FolderPlus,
  Search,
  Star,
  Trash2,
} from "lucide-react";
import { campusApi } from "@/lib/api";
import ComplaintCard from "./ComplaintCard";
import type {
  AnalyticsDto,
  ComplaintCategory,
  ComplaintMode,
  ComplaintResponseDto,
  ComplaintStatus,
  Department,
  Role,
  UserSummary,
} from "@/types/campuscare";

interface AdminPanelProps {
  user: UserSummary;
  complaints: ComplaintResponseDto[];
  users: UserSummary[];
  categories: ComplaintCategory[];
  departments: Department[];
  analytics: AnalyticsDto | null;
  onSelectTicket: (t: ComplaintResponseDto) => void;
  onUpvote: (id: number) => void;
  onRefreshAll: () => Promise<void>;
}

export default function AdminPanel({
  user,
  complaints,
  users,
  categories,
  departments,
  analytics,
  onSelectTicket,
  onUpvote,
  onRefreshAll,
}: AdminPanelProps) {
  const [tab, setTab] = useState<"queue" | "analytics" | "users" | "categories">("queue");
  const [modeFilter, setModeFilter] = useState<"ALL" | ComplaintMode>("ALL");
  const [statusFilter, setStatusFilter] = useState<"ALL" | ComplaintStatus>("ALL");
  const [search, setSearch] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [userRoleFilter, setUserRoleFilter] = useState<"ALL" | Role>("ALL");
  const [userSearch, setUserSearch] = useState("");

  // New user form
  const [newUser, setNewUser] = useState({
    fullName: "",
    email: "",
    password: "",
    role: "FACULTY" as Role,
    rollOrEmployeeId: "",
    designation: "",
    phone: "",
    departmentId: "",
  });

  // New category form
  const [newCat, setNewCat] = useState({
    name: "",
    description: "",
    defaultSlaHours: 48,
    defaultDepartmentId: "",
  });

  // New department form
  const [newDept, setNewDept] = useState({ name: "", code: "", description: "" });

  const filteredComplaints = complaints.filter((c) => {
    if (modeFilter !== "ALL" && c.mode !== modeFilter) return false;
    if (statusFilter !== "ALL" && c.status !== statusFilter) return false;
    const q = search.trim().toLowerCase();
    if (
      q &&
      !c.title.toLowerCase().includes(q) &&
      !c.trackingCode.toLowerCase().includes(q) &&
      !c.submittedByName.toLowerCase().includes(q)
    ) {
      return false;
    }
    return true;
  });

  const exportCsv = () => {
    const headers = ["Tracking ID", "Mode", "Category", "Priority", "Status", "Title", "Submitter", "Assigned To", "Department", "Created"];
    const rows = complaints.map((c) => [
      c.trackingCode,
      c.mode,
      c.categoryName,
      c.priority,
      c.status,
      `"${c.title.replace(/"/g, '""')}"`,
      `"${c.submittedByName.replace(/"/g, '""')}"`,
      `"${(c.assignedToName || "Unassigned").replace(/"/g, '""')}"`,
      `"${(c.departmentName || "").replace(/"/g, '""')}"`,
      new Date(c.createdAt).toLocaleDateString(),
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `campuscare-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    const emailOk = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(newUser.email.trim());
    if (!emailOk) {
      setMsg("Error: Valid email address required (e.g., user@titbhopal.edu).");
      return;
    }
    if (newUser.role === "STUDENT" && !/^[0-9]{4}[A-Za-z]{2}[0-9]{6}$/.test(newUser.rollOrEmployeeId.trim())) {
      setMsg("Error: Invalid Student Enrollment Number (Expected 12-char format e.g., 0111CA251026).");
      return;
    }
    if (newUser.phone.trim() && !/^(?:\+91[- ]?)?[6-9][0-9]{9}$/.test(newUser.phone.trim())) {
      setMsg("Error: Invalid Phone Number (Expected 10-digit Indian mobile number).");
      return;
    }
    setBusy(true);
    try {
      await campusApi.adminCreateUser({
        ...newUser,
        rollOrEmployeeId: newUser.rollOrEmployeeId.trim().toUpperCase(),
        phone: newUser.phone.trim() || undefined,
        departmentId: newUser.departmentId ? Number(newUser.departmentId) : undefined,
      });
      setNewUser({ fullName: "", email: "", password: "", role: "FACULTY", rollOrEmployeeId: "", designation: "", phone: "", departmentId: "" });
      setMsg("New user created and saved to PostgreSQL!");
      await onRefreshAll();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Failed to create user");
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteUser = async (id: number, name: string) => {
    if (!window.confirm(`Delete account for "${name}"? Assigned tasks will be safely unassigned.`)) {
      return;
    }
    setBusy(true);
    setMsg(null);
    try {
      await campusApi.adminDeleteUser(id);
      setMsg(`Deleted user "${name}" successfully.`);
      await onRefreshAll();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Failed to delete user");
    } finally {
      setBusy(false);
    }
  };

  const handleToggleUser = async (id: number) => {
    setBusy(true);
    try {
      await campusApi.adminToggleUser(id);
      await onRefreshAll();
    } finally {
      setBusy(false);
    }
  };

  const handleChangeUserRole = async (id: number, role: Role) => {
    setBusy(true);
    setMsg(null);
    try {
      await campusApi.adminUpdateUserRole(id, role);
      setMsg("User role updated!");
      await onRefreshAll();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Failed to update role");
    } finally {
      setBusy(false);
    }
  };

  const handleToggleCategory = async (id: number) => {
    setBusy(true);
    try {
      await campusApi.adminToggleCategory(id);
      await onRefreshAll();
    } finally {
      setBusy(false);
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      await campusApi.adminCreateCategory({
        name: newCat.name,
        description: newCat.description,
        defaultSlaHours: Number(newCat.defaultSlaHours),
        defaultDepartmentId: newCat.defaultDepartmentId ? Number(newCat.defaultDepartmentId) : undefined,
      });
      setNewCat({ name: "", description: "", defaultSlaHours: 48, defaultDepartmentId: "" });
      setMsg("Category added!");
      await onRefreshAll();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Failed to create category");
    } finally {
      setBusy(false);
    }
  };

  const handleCreateDept = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      await campusApi.adminCreateDepartment(newDept);
      setNewDept({ name: "", code: "", description: "" });
      setMsg("Department created!");
      await onRefreshAll();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Failed to create department");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Admin Hero */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-lg">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/30 text-amber-200 text-xs font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Central Administration Console • {user.fullName}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold">
              CampusCare Governance, Assignment &amp; Reports
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
              Assign complaints to faculty/staff, manage users and categories in PostgreSQL, and monitor recurring campus issues.
            </p>
          </div>

          <button
            type="button"
            onClick={exportCsv}
            className="px-4 py-2.5 rounded-xl bg-white text-slate-900 hover:bg-slate-100 text-xs font-extrabold shadow flex items-center space-x-1.5 self-start"
          >
            <Download className="w-4 h-4 text-indigo-600" />
            <span>Export CSV Report</span>
          </button>
        </div>

        {/* Analytics Quick Bar */}
        {analytics && (
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mt-6 pt-5 border-t border-white/10">
            <div className="bg-white/10 rounded-2xl p-3">
              <p className="text-[11px] text-slate-300">Total Records</p>
              <p className="text-xl font-extrabold">{analytics.totalTickets}</p>
            </div>
            <div className="bg-white/10 rounded-2xl p-3">
              <p className="text-[11px] text-amber-300">Pending / Active</p>
              <p className="text-xl font-extrabold">
                {analytics.submittedCount + analytics.assignedCount + analytics.inProgressCount}
              </p>
            </div>
            <div className="bg-white/10 rounded-2xl p-3">
              <p className="text-[11px] text-emerald-300">Resolved</p>
              <p className="text-xl font-extrabold">{analytics.resolvedCount}</p>
            </div>
            <div className="bg-white/10 rounded-2xl p-3">
              <p className="text-[11px] text-indigo-300">Resolution Rate</p>
              <p className="text-xl font-extrabold">{analytics.resolutionRate}%</p>
            </div>
            <div className="bg-white/10 rounded-2xl p-3">
              <p className="text-[11px] text-amber-200">Avg Student Rating</p>
              <p className="text-xl font-extrabold flex items-center space-x-1">
                <span>{analytics.averageRating || "—"}</span>
                <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Admin Sub-Tabs */}
      <div className="flex flex-wrap gap-2 bg-white p-2.5 rounded-2xl border border-slate-200">
        {[
          { id: "queue", label: "Complaints & Assignment", icon: Layers },
          { id: "analytics", label: "Dashboard & Recurring Reports", icon: BarChart3 },
          { id: "users", label: `Manage Users (${users.length})`, icon: Users },
          { id: "categories", label: `Categories & Depts (${categories.length})`, icon: Tags },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setTab(item.id as typeof tab);
                setMsg(null);
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center space-x-1.5 transition-all ${
                tab === item.id ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {msg && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
          {msg}
        </div>
      )}

      {/* TAB 1: QUEUE & ASSIGNMENT */}
      {tab === "queue" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div className="sm:col-span-2 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search ID, title, or student name..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm outline-none"
              />
            </div>
            <select
              value={modeFilter}
              onChange={(e) => setModeFilter(e.target.value as "ALL" | ComplaintMode)}
              className="px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-bold outline-none"
            >
              <option value="ALL">Complaints + Suggestions</option>
              <option value="COMPLAINT">Mode 1: Complaints Only</option>
              <option value="SUGGESTION">Mode 2: Suggestions Only</option>
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as "ALL" | ComplaintStatus)}
              className="px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-bold outline-none"
            >
              <option value="ALL">All Statuses</option>
              <option value="SUBMITTED">Submitted (Unassigned)</option>
              <option value="ASSIGNED">Assigned</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="RESOLVED">Resolved</option>
              <option value="REJECTED">Rejected</option>
            </select>
          </div>

          <p className="text-xs text-slate-500 font-medium">
            Click any card to assign it to a Faculty/Staff member or update status.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredComplaints.map((c) => (
              <ComplaintCard key={c.id} complaint={c} onSelect={onSelectTicket} onUpvote={onUpvote} />
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: ANALYTICS & RECURRING PROBLEM REPORTS */}
      {tab === "analytics" && analytics && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-3xl border border-slate-200 p-6">
            <h3 className="text-sm font-extrabold text-slate-900 mb-4">
              Reports on Recurring Problems (By Category)
            </h3>
            <div className="space-y-3">
              {analytics.recurringProblems.map((r) => (
                <div key={r.categoryName} className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-800 mb-1.5">
                    <span>{r.categoryName}</span>
                    <span>{r.totalCount} total</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                    <div
                      className="h-full bg-indigo-600 rounded-full"
                      style={{
                        width: `${analytics.totalTickets > 0 ? Math.round((r.totalCount * 100) / analytics.totalTickets) : 0}%`,
                      }}
                    />
                  </div>
                  <div className="flex justify-between text-[11px] text-slate-500 mt-1">
                    <span>Pending/Active: {r.pendingCount}</span>
                    <span className="text-emerald-700 font-semibold">Resolved: {r.resolvedCount}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-6">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 mb-3">Workload by Department</h3>
              <div className="space-y-2">
                {Object.entries(analytics.byDepartment).map(([dept, count]) => (
                  <div key={dept} className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                    <span className="font-semibold text-slate-700">{dept}</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-800 font-bold">{count}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-extrabold text-slate-900 mb-3">Priority Distribution</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {Object.entries(analytics.byPriority).map(([prio, count]) => (
                  <div key={prio} className="p-3 rounded-2xl bg-slate-50 border border-slate-200 text-center">
                    <p className="text-[10px] font-bold text-slate-500">{prio}</p>
                    <p className="text-lg font-extrabold text-slate-900">{count}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: MANAGE USERS */}
      {tab === "users" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={handleCreateUser} className="lg:col-span-4 bg-white rounded-3xl border border-slate-200 p-5 space-y-3 self-start">
            <h3 className="text-sm font-extrabold text-slate-900 flex items-center space-x-1.5">
              <UserPlus className="w-4 h-4 text-indigo-600" />
              <span>Add Student / Faculty / Admin</span>
            </h3>
            <input
              type="text"
              required
              value={newUser.fullName}
              onChange={(e) => setNewUser({ ...newUser, fullName: e.target.value })}
              placeholder="Full Name"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs outline-none"
            />
            <input
              type="email"
              required
              value={newUser.email}
              onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
              placeholder="Email Address"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs outline-none"
            />
            <input
              type="password"
              required
              value={newUser.password}
              onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
              placeholder="Initial Password"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs outline-none"
            />
            <select
              value={newUser.role}
              onChange={(e) => setNewUser({ ...newUser, role: e.target.value as Role })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold bg-white outline-none"
            >
              <option value="FACULTY">FACULTY</option>
              <option value="STUDENT">STUDENT</option>
              <option value="ADMIN">ADMIN</option>
            </select>
            <input
              type="text"
              value={newUser.rollOrEmployeeId}
              onChange={(e) => setNewUser({ ...newUser, rollOrEmployeeId: e.target.value })}
              placeholder="Roll No. or Employee ID"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs outline-none"
            />
            <input
              type="text"
              value={newUser.designation}
              onChange={(e) => setNewUser({ ...newUser, designation: e.target.value })}
              placeholder="Designation (e.g., Lab In-Charge)"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs outline-none"
            />
            <input
              type="tel"
              value={newUser.phone}
              onChange={(e) => setNewUser({ ...newUser, phone: e.target.value })}
              placeholder="Phone Number (e.g., 9876543210)"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs outline-none"
            />
            <select
              value={newUser.departmentId}
              onChange={(e) => setNewUser({ ...newUser, departmentId: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white outline-none"
            >
              <option value="">Select Department</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
            <button
              type="submit"
              disabled={busy}
              className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold"
            >
              Create Account
            </button>
          </form>

          <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-200 p-5 overflow-x-auto space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h3 className="text-sm font-extrabold text-slate-900">
                Faculty, Students &amp; Admin Accounts (`users` table)
              </h3>
              <div className="flex flex-wrap items-center gap-1.5">
                {(["ALL", "FACULTY", "STUDENT", "ADMIN"] as const).map((rf) => (
                  <button
                    key={rf}
                    type="button"
                    onClick={() => setUserRoleFilter(rf)}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border ${
                      userRoleFilter === rf
                        ? "bg-slate-900 text-white border-slate-900"
                        : "bg-slate-50 text-slate-600 border-slate-200"
                    }`}
                  >
                    {rf}
                  </button>
                ))}
              </div>
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Search faculty or student by name, email, or ID..."
                className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-200 text-xs outline-none"
              />
            </div>

            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2 pr-3">Name &amp; Email</th>
                  <th className="py-2 pr-3">Role</th>
                  <th className="py-2 pr-3">Department</th>
                  <th className="py-2 pr-3">Status</th>
                  <th className="py-2">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users
                  .filter((u) => userRoleFilter === "ALL" || u.role === userRoleFilter)
                  .filter((u) => {
                    const q = userSearch.trim().toLowerCase();
                    if (!q) return true;
                    return (
                      u.fullName.toLowerCase().includes(q) ||
                      u.email.toLowerCase().includes(q) ||
                      (u.rollOrEmployeeId || "").toLowerCase().includes(q)
                    );
                  })
                  .map((u) => (
                  <tr key={u.id}>
                    <td className="py-2.5 pr-3">
                      <p className="font-bold text-slate-900">{u.fullName}</p>
                      <p className="text-[11px] text-slate-500">{u.email} • {u.rollOrEmployeeId || "—"}</p>
                    </td>
                    <td className="py-2.5 pr-3">
                      <select
                        disabled={busy || u.id === user.id}
                        value={u.role}
                        onChange={(e) => handleChangeUserRole(u.id, e.target.value as Role)}
                        className="px-2 py-1 rounded-lg bg-slate-100 border border-slate-200 font-bold text-[10px] outline-none disabled:opacity-60"
                      >
                        <option value="STUDENT">STUDENT</option>
                        <option value="FACULTY">FACULTY</option>
                        <option value="ADMIN">ADMIN</option>
                      </select>
                    </td>
                    <td className="py-2.5 pr-3 text-slate-600">{u.departmentName || "—"}</td>
                    <td className="py-2.5 pr-3">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${u.active ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}`}>
                        {u.active ? "Active" : "Disabled"}
                      </span>
                    </td>
                    <td className="py-2.5 flex items-center space-x-2">
                      <button
                        type="button"
                        disabled={busy || u.id === user.id}
                        onClick={() => handleToggleUser(u.id)}
                        className="text-[11px] font-bold text-indigo-600 hover:underline disabled:opacity-40"
                      >
                        {u.active ? "Disable" : "Enable"}
                      </button>
                      <button
                        type="button"
                        disabled={busy || u.id === user.id}
                        onClick={() => handleDeleteUser(u.id, u.fullName)}
                        title="Delete User / Faculty"
                        className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 disabled:opacity-30 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: MANAGE CATEGORIES & DEPARTMENTS */}
      {tab === "categories" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-3xl border border-slate-200 p-5 space-y-4">
            <h3 className="text-sm font-extrabold text-slate-900 flex items-center space-x-1.5">
              <Tags className="w-4 h-4 text-indigo-600" />
              <span>Complaint Categories (`complaint_categories`)</span>
            </h3>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {categories.map((c) => (
                <div key={c.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs gap-2">
                  <div>
                    <p className={`font-bold ${c.active ? "text-slate-900" : "text-slate-400 line-through"}`}>{c.name}</p>
                    <p className="text-[11px] text-slate-500">{c.description}</p>
                  </div>
                  <div className="flex items-center space-x-2 shrink-0">
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-indigo-50 text-indigo-700">
                      SLA: {c.defaultSlaHours}h
                    </span>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleToggleCategory(c.id)}
                      className={`text-[10px] font-bold px-2 py-1 rounded-lg border ${
                        c.active
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : "bg-slate-200 text-slate-600 border-slate-300"
                      }`}
                    >
                      {c.active ? "Active" : "Paused"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <form onSubmit={handleCreateCategory} className="pt-3 border-t border-slate-100 space-y-2.5">
              <p className="text-xs font-bold text-slate-700">Add New Category</p>
              <input
                type="text"
                required
                value={newCat.name}
                onChange={(e) => setNewCat({ ...newCat, name: e.target.value })}
                placeholder="Category Name (e.g., Library Books)"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs outline-none"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  min={1}
                  value={newCat.defaultSlaHours}
                  onChange={(e) => setNewCat({ ...newCat, defaultSlaHours: Number(e.target.value) })}
                  placeholder="SLA Hours"
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs outline-none"
                />
                <select
                  value={newCat.defaultDepartmentId}
                  onChange={(e) => setNewCat({ ...newCat, defaultDepartmentId: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white outline-none"
                >
                  <option value="">Default Dept</option>
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.code} - {d.name}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="submit"
                disabled={busy}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold"
              >
                Add Category
              </button>
            </form>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 p-5 space-y-4">
            <h3 className="text-sm font-extrabold text-slate-900 flex items-center space-x-1.5">
              <FolderPlus className="w-4 h-4 text-emerald-600" />
              <span>College Departments (`departments`)</span>
            </h3>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {departments.map((d) => (
                <div key={d.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-bold text-slate-900">{d.name}</p>
                    <p className="text-[11px] text-slate-500">{d.description}</p>
                  </div>
                  <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-slate-200 text-slate-800">
                    {d.code}
                  </span>
                </div>
              ))}
            </div>
            <form onSubmit={handleCreateDept} className="pt-3 border-t border-slate-100 space-y-2.5">
              <p className="text-xs font-bold text-slate-700">Add New Department</p>
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="text"
                  required
                  value={newDept.name}
                  onChange={(e) => setNewDept({ ...newDept, name: e.target.value })}
                  placeholder="Department Name"
                  className="col-span-2 px-3 py-2 rounded-xl border border-slate-200 text-xs outline-none"
                />
                <input
                  type="text"
                  required
                  value={newDept.code}
                  onChange={(e) => setNewDept({ ...newDept, code: e.target.value })}
                  placeholder="Code (e.g., MECH)"
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={busy}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
              >
                Add Department
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
