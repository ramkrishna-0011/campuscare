"use client";

import React, { useEffect, useState, useCallback } from "react";
import {
  GraduationCap,
  BookOpen,
  ShieldCheck,
  LogOut,
  CheckCircle2,
  Database,
  RefreshCw,
  Bell,
  KeyRound,
  X,
} from "lucide-react";
import {
  campusApi,
  clearSession,
  getStoredToken,
  getStoredUser,
  saveSession,
} from "@/lib/api";
import AuthView from "@/components/AuthView";
import StudentPanel from "@/components/StudentPanel";
import FacultyPanel from "@/components/FacultyPanel";
import AdminPanel from "@/components/AdminPanel";
import ComplaintModal from "@/components/ComplaintModal";
import ComplaintDetailModal from "@/components/ComplaintDetailModal";
import TrackModal from "@/components/TrackModal";
import SosModal from "@/components/SosModal";
import type {
  AnalyticsDto,
  ComplaintCategory,
  ComplaintMode,
  ComplaintResponseDto,
  Department,
  UserSummary,
} from "@/types/campuscare";

export default function HomePage() {
  const [user, setUser] = useState<UserSummary | null>(null);
  const [initializing, setInitializing] = useState(true);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [categories, setCategories] = useState<ComplaintCategory[]>([]);
  const [feedTickets, setFeedTickets] = useState<ComplaintResponseDto[]>([]);
  const [assignedTickets, setAssignedTickets] = useState<ComplaintResponseDto[]>([]);
  const [adminUsers, setAdminUsers] = useState<UserSummary[]>([]);
  const [adminStaff, setAdminStaff] = useState<UserSummary[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsDto | null>(null);

  const [submitModalOpen, setSubmitModalOpen] = useState(false);
  const [submitMode, setSubmitMode] = useState<ComplaintMode>("COMPLAINT");
  const [trackOpen, setTrackOpen] = useState(false);
  const [sosOpen, setSosOpen] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState<ComplaintResponseDto | null>(null);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [pwForm, setPwForm] = useState({ current: "", next: "", msg: "" });
  const [toast, setToast] = useState<string | null>(null);
  const [backendError, setBackendError] = useState<string | null>(null);

  const showToast = (message: string) => {
    setToast(message);
    setTimeout(() => setToast(null), 3500);
  };

  const loadMetadata = useCallback(async () => {
    try {
      const meta = await campusApi.publicMeta();
      setDepartments(meta.departments);
      setCategories(meta.categories);
      setBackendError(null);
    } catch {
      setBackendError("Spring Boot backend (port 8080) or PostgreSQL is not reachable yet.");
    }
  }, []);

  const loadWorkspaceData = useCallback(async (activeUser: UserSummary) => {
    try {
      const feed = await campusApi.getFeed();
      setFeedTickets(feed);

      if (activeUser.role === "FACULTY") {
        const assigned = await campusApi.getFacultyAssigned();
        setAssignedTickets(assigned);
      }

      if (activeUser.role === "ADMIN") {
        const [allC, usersList, staffList, cats, depts, stats] = await Promise.all([
          campusApi.adminAllComplaints(),
          campusApi.adminUsers(),
          campusApi.adminStaff(),
          campusApi.adminCategories(),
          campusApi.adminDepartments(),
          campusApi.adminAnalytics(),
        ]);
        setFeedTickets(allC);
        setAdminUsers(usersList);
        setAdminStaff(staffList);
        setCategories(cats);
        setDepartments(depts);
        setAnalytics(stats);
      }
      setBackendError(null);
    } catch (err) {
      setBackendError(err instanceof Error ? err.message : "Failed to load data");
    }
  }, []);

  useEffect(() => {
    const boot = async () => {
      await loadMetadata();
      const token = getStoredToken();
      const cached = getStoredUser();
      if (token && cached) {
        try {
          const freshUser = await campusApi.me();
          setUser(freshUser);
          await loadWorkspaceData(freshUser);
        } catch {
          clearSession();
          setUser(null);
        }
      }
      setInitializing(false);
    };
    boot();
  }, [loadMetadata, loadWorkspaceData]);

  const handleAuthenticated = async (token: string, loggedUser: UserSummary) => {
    saveSession(token, loggedUser);
    setUser(loggedUser);
    await loadMetadata();
    await loadWorkspaceData(loggedUser);
    showToast(`Welcome, ${loggedUser.fullName} (${loggedUser.role})`);
  };

  const handleLogout = () => {
    clearSession();
    setUser(null);
    setSelectedComplaint(null);
  };

  const handleUpvote = async (id: number) => {
    try {
      const updated = await campusApi.toggleUpvote(id);
      setFeedTickets((prev) => prev.map((t) => (t.id === id ? updated : t)));
      setAssignedTickets((prev) => prev.map((t) => (t.id === id ? updated : t)));
      if (selectedComplaint?.id === id) setSelectedComplaint(updated);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not update vote");
    }
  };

  if (initializing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center space-y-2">
          <RefreshCw className="w-8 h-8 text-indigo-600 animate-spin mx-auto" />
          <p className="text-sm font-bold text-slate-700">Connecting to CampusCare Spring Boot API...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <>
        {backendError && (
          <div className="bg-amber-500 text-slate-950 text-xs font-bold text-center py-2 px-4">
            {backendError}
          </div>
        )}
        <AuthView departments={departments} onAuthenticated={handleAuthenticated} />
      </>
    );
  }

  const roleBadge =
    user.role === "STUDENT"
      ? { label: "STUDENT PANEL", icon: GraduationCap, bg: "bg-indigo-600" }
      : user.role === "FACULTY"
      ? { label: "FACULTY PANEL", icon: BookOpen, bg: "bg-emerald-700" }
      : { label: "ADMIN PANEL", icon: ShieldCheck, bg: "bg-amber-600" };
  const RoleIcon = roleBadge.icon;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* Toast */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-xl text-xs font-bold flex items-center space-x-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toast}</span>
        </div>
      )}

      {/* Top Navigation */}
      <header className="no-print sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className={`h-10 w-10 rounded-xl ${roleBadge.bg} text-white flex items-center justify-center shadow`}>
              <RoleIcon className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-extrabold text-lg text-slate-900">CampusCare</span>
                <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded text-white ${roleBadge.bg}`}>
                  {roleBadge.label}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 hidden sm:block">
                T.I.T. Bhopal • Next.js + Spring Boot + PostgreSQL
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <div className="hidden md:flex items-center space-x-1.5 px-2.5 py-1 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold">
              <Database className="w-3.5 h-3.5 text-emerald-600" />
              <span>PostgreSQL Connected</span>
            </div>

            <button
              type="button"
              onClick={() => setNotificationsOpen(true)}
              className="relative p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
              title="Recent Updates & Notifications"
            >
              <Bell className="w-4 h-4" />
              {feedTickets.length > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setPwForm({ current: "", next: "", msg: "" });
                setProfileOpen(true);
              }}
              className="text-right hidden sm:block px-2.5 py-1 rounded-xl hover:bg-slate-100 transition-colors"
              title="Profile & Change Password"
            >
              <p className="text-xs font-bold text-slate-900">{user.fullName}</p>
              <p className="text-[10px] text-slate-500">{user.email}</p>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-rose-50 hover:text-rose-700 text-slate-700 text-xs font-bold flex items-center space-x-1.5 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Switch / Logout</span>
            </button>
          </div>
        </div>
      </header>

      {backendError && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 text-xs font-semibold text-center py-2 px-4">
          {backendError}
        </div>
      )}

      {/* Main Role-Based Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {user.role === "STUDENT" && (
          <StudentPanel
            user={user}
            tickets={feedTickets}
            categories={categories}
            onOpenSubmit={(mode) => {
              setSubmitMode(mode);
              setSubmitModalOpen(true);
            }}
            onOpenTrack={() => setTrackOpen(true)}
            onOpenSos={() => setSosOpen(true)}
            onSelectTicket={(t) => setSelectedComplaint(t)}
            onUpvote={handleUpvote}
          />
        )}

        {user.role === "FACULTY" && (
          <FacultyPanel
            user={user}
            assignedTickets={assignedTickets}
            allFeedTickets={feedTickets}
            onSelectTicket={(t) => setSelectedComplaint(t)}
            onUpvote={handleUpvote}
            onOpenSubmit={(mode) => {
              setSubmitMode(mode);
              setSubmitModalOpen(true);
            }}
          />
        )}

        {user.role === "ADMIN" && (
          <AdminPanel
            user={user}
            complaints={feedTickets}
            users={adminUsers}
            categories={categories}
            departments={departments}
            analytics={analytics}
            onSelectTicket={(t) => setSelectedComplaint(t)}
            onUpvote={handleUpvote}
            onRefreshAll={() => loadWorkspaceData(user)}
          />
        )}
      </main>

      <footer className="no-print bg-white border-t border-slate-200 py-4 text-center text-[11px] text-slate-500">
        CampusCare • Technocrats Institute of Technology (Department of Computer Applications, MCA 2026-27) • RGPV Bhopal
      </footer>

      {/* Modals */}
      <ComplaintModal
        isOpen={submitModalOpen}
        onClose={() => setSubmitModalOpen(false)}
        initialMode={submitMode}
        categories={categories}
        departments={departments}
        onCreated={async (created) => {
          await loadWorkspaceData(user);
          showToast(`Saved! Tracking ID: ${created.trackingCode}`);
        }}
      />

      <ComplaintDetailModal
        complaint={selectedComplaint}
        currentUser={user}
        staffList={adminStaff}
        onClose={() => setSelectedComplaint(null)}
        onUpdated={async (updated) => {
          setSelectedComplaint(updated);
          await loadWorkspaceData(user);
          showToast(`Updated ${updated.trackingCode}`);
        }}
        onDeleted={async () => {
          setSelectedComplaint(null);
          await loadWorkspaceData(user);
          showToast("Ticket deleted from PostgreSQL");
        }}
      />

      {/* Notifications Modal */}
      {notificationsOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-100 overflow-hidden">
            <div className="p-5 bg-slate-900 text-white flex items-center justify-between">
              <h3 className="text-sm font-extrabold flex items-center space-x-2">
                <Bell className="w-4 h-4 text-amber-400" />
                <span>Recent CampusCare Activity</span>
              </h3>
              <button onClick={() => setNotificationsOpen(false)} className="p-1 rounded-lg hover:bg-slate-800">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 max-h-96 overflow-y-auto space-y-2.5">
              {(user.role === "FACULTY" ? assignedTickets : feedTickets)
                .flatMap((t) =>
                  t.history.slice(-1).map((h) => ({
                    ticket: t,
                    history: h,
                  }))
                )
                .slice(0, 10)
                .map(({ ticket, history }) => (
                  <button
                    key={`${ticket.id}-${history.id}`}
                    type="button"
                    onClick={() => {
                      setNotificationsOpen(false);
                      setSelectedComplaint(ticket);
                    }}
                    className="w-full text-left p-3 rounded-2xl bg-slate-50 hover:bg-indigo-50 border border-slate-200 transition-colors"
                  >
                    <div className="flex items-center justify-between text-[11px] font-bold">
                      <span className="font-mono text-indigo-700">{ticket.trackingCode}</span>
                      <span className="px-2 py-0.5 rounded bg-slate-200 text-slate-700">{history.newStatus}</span>
                    </div>
                    <p className="text-xs font-bold text-slate-900 mt-1 line-clamp-1">{ticket.title}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">{history.remarks}</p>
                  </button>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* Profile & Change Password Modal */}
      {profileOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-100 overflow-hidden">
            <div className="p-5 bg-indigo-700 text-white flex items-center justify-between">
              <h3 className="text-sm font-extrabold flex items-center space-x-2">
                <KeyRound className="w-4 h-4" />
                <span>My Profile &amp; Security</span>
              </h3>
              <button onClick={() => setProfileOpen(false)} className="p-1 rounded-lg hover:bg-indigo-600">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-1">
                <p><strong>Name:</strong> {user.fullName}</p>
                <p><strong>Role:</strong> {user.role}</p>
                <p><strong>ID:</strong> {user.rollOrEmployeeId || "—"}</p>
                <p><strong>Department:</strong> {user.departmentName || "—"}</p>
                <p><strong>Email:</strong> {user.email}</p>
              </div>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  try {
                    await campusApi.changePassword(pwForm.current, pwForm.next);
                    setPwForm({ current: "", next: "", msg: "Password updated successfully!" });
                  } catch (err) {
                    setPwForm((prev) => ({
                      ...prev,
                      msg: err instanceof Error ? err.message : "Failed to change password",
                    }));
                  }
                }}
                className="space-y-2.5"
              >
                <p className="text-xs font-extrabold text-slate-800">Change Password</p>
                <input
                  type="password"
                  required
                  value={pwForm.current}
                  onChange={(e) => setPwForm({ ...pwForm, current: e.target.value })}
                  placeholder="Current Password"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs outline-none"
                />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={pwForm.next}
                  onChange={(e) => setPwForm({ ...pwForm, next: e.target.value })}
                  placeholder="New Password (min 6 chars)"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs outline-none"
                />
                {pwForm.msg && (
                  <p className="text-[11px] font-bold text-indigo-700">{pwForm.msg}</p>
                )}
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold"
                >
                  Update Password
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      <TrackModal
        isOpen={trackOpen}
        onClose={() => setTrackOpen(false)}
        onFound={(found) => setSelectedComplaint(found)}
        myTrackingCodes={feedTickets
          .filter((t) => t.submittedById === user.id && t.mode === "COMPLAINT")
          .map((t) => t.trackingCode)}
      />

      <SosModal
        isOpen={sosOpen}
        onClose={() => setSosOpen(false)}
        onQuickReport={() => {
          setSubmitMode("COMPLAINT");
          setSubmitModalOpen(true);
        }}
      />
    </div>
  );
}
