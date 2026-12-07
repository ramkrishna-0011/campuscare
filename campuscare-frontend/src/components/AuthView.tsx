"use client";

import React, { useState } from "react";
import {
  GraduationCap,
  BookOpen,
  ShieldCheck,
  Lock,
  Mail,
  User,
  Phone,
  Hash,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Building2,
} from "lucide-react";
import { campusApi } from "@/lib/api";
import type { Department, Role, UserSummary } from "@/types/campuscare";

interface AuthViewProps {
  departments: Department[];
  onAuthenticated: (token: string, user: UserSummary) => void;
}

const DEMO_ACCOUNTS: {
  role: Role;
  label: string;
  sublabel: string;
  email: string;
  password: string;
  badgeClass: string;
}[] = [
  {
    role: "STUDENT",
    label: "Ramkrishna (Student)",
    sublabel: "0111CA251026 • MCA",
    email: "ramkrishna@titbhopal.edu",
    password: "student123",
    badgeClass: "bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100",
  },
  {
    role: "FACULTY",
    label: "Prof. Rohit Khare (Faculty / HOD)",
    sublabel: "FAC-MCA-01 • MCA Dept",
    email: "rohit.khare@titbhopal.edu",
    password: "faculty123",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100",
  },
  {
    role: "ADMIN",
    label: "Dr. Admin Coordinator (Admin)",
    sublabel: "ADM-TIT-001 • Central Desk",
    email: "admin@titbhopal.edu",
    password: "admin123",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100",
  },
];

export default function AuthView({ departments, onAuthenticated }: AuthViewProps) {
  const [tab, setTab] = useState<"login" | "register">("login");
  const [selectedRoleHint, setSelectedRoleHint] = useState<Role>("STUDENT");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [rollNo, setRollNo] = useState("");
  const [phone, setPhone] = useState("");
  const [departmentId, setDepartmentId] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{
    rollNo?: string;
    phone?: string;
    email?: string;
    password?: string;
  }>({});

  const EMAIL_REGEX = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
  const ENROLLMENT_REGEX = /^[0-9]{4}[A-Za-z]{2}[0-9]{6}$/;
  const PHONE_REGEX = /^(?:\+91[- ]?)?[6-9][0-9]{9}$/;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!EMAIL_REGEX.test(email.trim())) {
      setError("Please enter a valid email address (e.g., ramkrishna@titbhopal.edu).");
      return;
    }
    setLoading(true);
    try {
      const res = await campusApi.login(email.trim(), password);
      onAuthenticated(res.token, res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const errs: typeof fieldErrors = {};

    if (!fullName.trim()) {
      setError("Full name is required.");
      return;
    }
    if (!ENROLLMENT_REGEX.test(rollNo.trim())) {
      errs.rollNo = "Galat Enrollment Number! 12-character T.I.T./RGPV format dalein (e.g., 0111CA251026).";
    }
    if (!PHONE_REGEX.test(phone.trim())) {
      errs.phone = "Galat Phone Number! 10-digit valid mobile number dalein (e.g., 9876543210).";
    }
    if (!EMAIL_REGEX.test(email.trim())) {
      errs.email = "Galat Email Address! Sahi email dalein (e.g., name@titbhopal.edu).";
    }
    if (password.length < 6) {
      errs.password = "Password kam se kam 6 characters ka hona chahiye.";
    }

    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) {
      setError("Please fix the highlighted Enrollment Number, Phone Number, or Email errors below.");
      return;
    }

    setLoading(true);
    try {
      const res = await campusApi.registerStudent({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
        rollOrEmployeeId: rollNo.trim().toUpperCase(),
        phone: phone.trim(),
        departmentId: departmentId ? Number(departmentId) : undefined,
      });
      onAuthenticated(res.token, res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const quickDemoLogin = async (demoEmail: string, demoPassword: string) => {
    setError(null);
    setLoading(true);
    try {
      const res = await campusApi.login(demoEmail, demoPassword);
      onAuthenticated(res.token, res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Demo login failed. Ensure Spring Boot & PostgreSQL are running.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 flex flex-col justify-center py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Institutional Info Column */}
        <div className="lg:col-span-6 text-white space-y-6">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-200 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>Technocrats Institute of Technology (MCA) • RGPV Bhopal</span>
          </div>

          <div>
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white">
              Campus<span className="text-indigo-400">Care</span>
            </h1>
            <p className="mt-3 text-slate-300 text-sm sm:text-base leading-relaxed">
              Digital Campus Grievance Redressal &amp; Suggestion Portal. Submit issues or campus improvement ideas, track live resolution progress, and collaborate across <strong>Student</strong>, <strong>Faculty</strong>, and <strong>Admin</strong> panels.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10">
              <GraduationCap className="w-5 h-5 text-indigo-300 mb-1.5" />
              <p className="text-xs font-bold text-white">Student Panel</p>
              <p className="text-[11px] text-slate-400 mt-0.5">Submit with photo, track by ID &amp; rate resolution</p>
            </div>
            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10">
              <BookOpen className="w-5 h-5 text-emerald-300 mb-1.5" />
              <p className="text-xs font-bold text-white">Faculty Panel</p>
              <p className="text-[11px] text-slate-400 mt-0.5">Handle assigned tasks, update remarks &amp; status</p>
            </div>
            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10">
              <ShieldCheck className="w-5 h-5 text-amber-300 mb-1.5" />
              <p className="text-xs font-bold text-white">Admin Panel</p>
              <p className="text-[11px] text-slate-400 mt-0.5">Assign staff, manage users, categories &amp; reports</p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-300">
              1-Click Role Demo Access (BCrypt + JWT Verified)
            </p>
            <div className="grid grid-cols-1 gap-2">
              {DEMO_ACCOUNTS.map((d) => (
                <button
                  key={d.email}
                  type="button"
                  disabled={loading}
                  onClick={() => quickDemoLogin(d.email, d.password)}
                  className={`w-full text-left px-3.5 py-2.5 rounded-xl border transition-all flex items-center justify-between ${d.badgeClass}`}
                >
                  <div>
                    <p className="text-xs font-bold">{d.label}</p>
                    <p className="text-[11px] opacity-80">{d.sublabel} • {d.email}</p>
                  </div>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>Next.js + TypeScript</span>
            <span>•</span>
            <span>Java 17 + Spring Boot + Spring Security</span>
            <span>•</span>
            <span>PostgreSQL + JPA/Hibernate</span>
          </div>
        </div>

        {/* Right Auth Card */}
        <div className="lg:col-span-6 bg-white rounded-3xl shadow-2xl border border-slate-100 p-6 sm:p-8">
          {/* Login / Student Register Switch */}
          <div className="flex rounded-2xl bg-slate-100 p-1 mb-6">
            <button
              type="button"
              onClick={() => {
                setTab("login");
                setError(null);
              }}
              className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all ${
                tab === "login" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"
              }`}
            >
              Sign In (All Roles)
            </button>
            <button
              type="button"
              onClick={() => {
                setTab("register");
                setError(null);
              }}
              className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all ${
                tab === "register" ? "bg-white text-indigo-700 shadow-sm" : "text-slate-500 hover:text-slate-700"
              }`}
            >
              Student Registration
            </button>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
              {error}
            </div>
          )}

          {tab === "login" ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                  Select Portal Mode
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(["STUDENT", "FACULTY", "ADMIN"] as Role[]).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setSelectedRoleHint(r)}
                      className={`py-2 px-2 rounded-xl text-xs font-bold border transition-all ${
                        selectedRoleHint === r
                          ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                          : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Campus Email</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={
                      selectedRoleHint === "STUDENT"
                        ? "ramkrishna@titbhopal.edu"
                        : selectedRoleHint === "FACULTY"
                        ? "rohit.khare@titbhopal.edu"
                        : "admin@titbhopal.edu"
                    }
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-bold shadow-md transition-all flex items-center justify-center space-x-2"
              >
                <span>{loading ? "Authenticating..." : "Sign In to CampusCare"}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} noValidate className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g., Rahul Sharma"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Enrollment / Roll No. *</label>
                  <div className="relative">
                    <Hash className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type="text"
                      required
                      value={rollNo}
                      onChange={(e) => {
                        setRollNo(e.target.value.toUpperCase());
                        setFieldErrors((prev) => ({ ...prev, rollNo: undefined }));
                      }}
                      placeholder="0111CA251026"
                      className={`w-full pl-10 pr-3 py-2.5 rounded-xl border text-sm uppercase outline-none focus:ring-2 ${
                        fieldErrors.rollNo
                          ? "border-rose-400 bg-rose-50/40 focus:ring-rose-500"
                          : "border-slate-200 focus:ring-indigo-500"
                      }`}
                    />
                  </div>
                  {fieldErrors.rollNo && (
                    <p className="text-[11px] font-semibold text-rose-600 mt-1">{fieldErrors.rollNo}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number *</label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        setFieldErrors((prev) => ({ ...prev, phone: undefined }));
                      }}
                      placeholder="9876543210"
                      className={`w-full pl-10 pr-3 py-2.5 rounded-xl border text-sm outline-none focus:ring-2 ${
                        fieldErrors.phone
                          ? "border-rose-400 bg-rose-50/40 focus:ring-rose-500"
                          : "border-slate-200 focus:ring-indigo-500"
                      }`}
                    />
                  </div>
                  {fieldErrors.phone && (
                    <p className="text-[11px] font-semibold text-rose-600 mt-1">{fieldErrors.phone}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">T.I.T. Bhopal Department</label>
                <div className="relative">
                  <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <select
                    value={departmentId}
                    onChange={(e) => setDepartmentId(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
                  >
                    <option value="">Select T.I.T. Department</option>
                    {departments.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name} ({d.code})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">College / Personal Email *</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setFieldErrors((prev) => ({ ...prev, email: undefined }));
                    }}
                    placeholder="student@titbhopal.edu"
                    className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm outline-none focus:ring-2 ${
                      fieldErrors.email
                        ? "border-rose-400 bg-rose-50/40 focus:ring-rose-500"
                        : "border-slate-200 focus:ring-indigo-500"
                    }`}
                  />
                </div>
                {fieldErrors.email && (
                  <p className="text-[11px] font-semibold text-rose-600 mt-1">{fieldErrors.email}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Create Password *</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setFieldErrors((prev) => ({ ...prev, password: undefined }));
                    }}
                    placeholder="Minimum 6 characters"
                    className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm outline-none focus:ring-2 ${
                      fieldErrors.password
                        ? "border-rose-400 bg-rose-50/40 focus:ring-rose-500"
                        : "border-slate-200 focus:ring-indigo-500"
                    }`}
                  />
                </div>
                {fieldErrors.password && (
                  <p className="text-[11px] font-semibold text-rose-600 mt-1">{fieldErrors.password}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-bold shadow-md transition-all"
              >
                {loading ? "Creating Account..." : "Register & Open Student Portal"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
