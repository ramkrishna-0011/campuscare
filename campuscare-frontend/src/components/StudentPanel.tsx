"use client";

import React, { useState, useMemo } from "react";
import {
  AlertCircle,
  Lightbulb,
  PlusCircle,
  Search,
  ShieldAlert,
  FileText,
  CheckCircle2,
  Clock,
} from "lucide-react";
import ComplaintCard from "./ComplaintCard";
import type {
  ComplaintCategory,
  ComplaintMode,
  ComplaintResponseDto,
  ComplaintStatus,
  UserSummary,
} from "@/types/campuscare";

interface StudentPanelProps {
  user: UserSummary;
  tickets: ComplaintResponseDto[];
  categories: ComplaintCategory[];
  onOpenSubmit: (mode: ComplaintMode) => void;
  onOpenTrack: () => void;
  onOpenSos: () => void;
  onSelectTicket: (t: ComplaintResponseDto) => void;
  onUpvote: (id: number) => void;
}

export default function StudentPanel({
  user,
  tickets,
  categories,
  onOpenSubmit,
  onOpenTrack,
  onOpenSos,
  onSelectTicket,
  onUpvote,
}: StudentPanelProps) {
  const [modeTab, setModeTab] = useState<ComplaintMode>("COMPLAINT");
  const [scopeTab, setScopeTab] = useState<"all" | "mine">("all");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tickets.filter((t) => {
      if (t.mode !== modeTab) return false;
      if (modeTab === "COMPLAINT" && t.submittedById !== user.id) return false;
      if (modeTab === "SUGGESTION" && scopeTab === "mine" && t.submittedById !== user.id) return false;
      if (categoryFilter !== "all" && String(t.categoryId) !== categoryFilter) return false;
      if (statusFilter !== "all" && t.status !== statusFilter) return false;
      if (
        q &&
        !t.title.toLowerCase().includes(q) &&
        !t.description.toLowerCase().includes(q) &&
        !t.trackingCode.toLowerCase().includes(q) &&
        !t.location.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [tickets, modeTab, scopeTab, categoryFilter, statusFilter, search, user.id]);

  const myComplaintsCount = tickets.filter((t) => t.submittedById === user.id && t.mode === "COMPLAINT").length;
  const myPendingCount = tickets.filter(
    (t) => t.submittedById === user.id && t.mode === "COMPLAINT" && t.status !== "RESOLVED" && t.status !== "REJECTED"
  ).length;
  const myResolvedCount = tickets.filter((t) => t.submittedById === user.id && t.mode === "COMPLAINT" && t.status === "RESOLVED").length;

  return (
    <div className="space-y-6">
      {/* Student Hero Banner */}
      <div className="bg-gradient-to-r from-indigo-700 via-blue-800 to-indigo-900 rounded-3xl p-6 sm:p-8 text-white shadow-lg">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-white/15 text-xs font-semibold">
              <span>Welcome, {user.fullName}</span>
              {user.rollOrEmployeeId && <span>• {user.rollOrEmployeeId}</span>}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Student Grievance &amp; Campus Suggestions Desk
            </h1>
            <p className="text-xs sm:text-sm text-indigo-100 leading-relaxed">
              Report classroom, lab, Wi-Fi, electricity, water, or hostel problems with photo proof, track resolution stages with your unique ID, or propose ideas to improve campus life.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => onOpenSubmit("COMPLAINT")}
              className="px-4 py-2.5 rounded-xl bg-white text-indigo-800 hover:bg-indigo-50 text-xs font-extrabold shadow flex items-center space-x-1.5"
            >
              <PlusCircle className="w-4 h-4" />
              <span>File Complaint</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenSubmit("SUGGESTION")}
              className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold shadow flex items-center space-x-1.5"
            >
              <Lightbulb className="w-4 h-4" />
              <span>Share Suggestion</span>
            </button>
            <button
              type="button"
              onClick={onOpenTrack}
              className="px-4 py-2.5 rounded-xl bg-indigo-600/60 hover:bg-indigo-600 border border-white/25 text-white text-xs font-bold flex items-center space-x-1.5"
            >
              <Search className="w-4 h-4" />
              <span>Track ID</span>
            </button>
            <button
              type="button"
              onClick={onOpenSos}
              className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center space-x-1.5"
            >
              <ShieldAlert className="w-4 h-4" />
              <span>SOS Helpline</span>
            </button>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-5 border-t border-white/15">
          <div className="bg-white/10 rounded-2xl p-3">
            <p className="text-[11px] text-indigo-200 font-semibold">My Complaints</p>
            <p className="text-xl font-extrabold mt-0.5">{myComplaintsCount}</p>
          </div>
          <div className="bg-white/10 rounded-2xl p-3">
            <p className="text-[11px] text-indigo-200 font-semibold">In Progress / Pending</p>
            <p className="text-xl font-extrabold mt-0.5">{myPendingCount}</p>
          </div>
          <div className="bg-white/10 rounded-2xl p-3">
            <p className="text-[11px] text-indigo-200 font-semibold">My Resolved</p>
            <p className="text-xl font-extrabold mt-0.5 flex items-center space-x-1.5">
              <span>{myResolvedCount}</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-300" />
            </p>
          </div>
          <div className="bg-white/10 rounded-2xl p-3">
            <p className="text-[11px] text-indigo-200 font-semibold">Campus Suggestions</p>
            <p className="text-xl font-extrabold mt-0.5">
              {tickets.filter((t) => t.mode === "SUGGESTION").length}
            </p>
          </div>
        </div>
      </div>

      {/* 2-Mode Switcher + Privacy Indicator */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-slate-200 shadow-xs">
        <div className="flex items-center space-x-2">
          <button
            type="button"
            onClick={() => setModeTab("COMPLAINT")}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold flex items-center space-x-1.5 transition-all ${
              modeTab === "COMPLAINT"
                ? "bg-indigo-600 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <AlertCircle className="w-4 h-4" />
            <span>Mode 1: My Complaints ({myComplaintsCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setModeTab("SUGGESTION")}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold flex items-center space-x-1.5 transition-all ${
              modeTab === "SUGGESTION"
                ? "bg-amber-500 text-slate-950 shadow-sm"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <Lightbulb className="w-4 h-4" />
            <span>Mode 2: Suggestions ({tickets.filter((t) => t.mode === "SUGGESTION").length})</span>
          </button>
        </div>

        {modeTab === "COMPLAINT" ? (
          <div className="px-3 py-1.5 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-800 text-[11px] font-bold self-start md:self-auto">
            Private View: Sirf aapki apni complaints dikhai ja rahi hain
          </div>
        ) : (
          <div className="flex items-center space-x-1.5 bg-slate-100 p-1 rounded-xl self-start">
            <button
              type="button"
              onClick={() => setScopeTab("all")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                scopeTab === "all" ? "bg-white text-slate-900 shadow-xs" : "text-slate-600"
              }`}
            >
              All Suggestions
            </button>
            <button
              type="button"
              onClick={() => setScopeTab("mine")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                scopeTab === "mine" ? "bg-white text-indigo-700 shadow-xs" : "text-slate-600"
              }`}
            >
              My Suggestions
            </button>
          </div>
        )}
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
        <div className="sm:col-span-2 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Tracking ID, title, room, or keyword..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold outline-none"
        >
          <option value="all">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold outline-none"
        >
          <option value="all">All Statuses</option>
          <option value="SUBMITTED">Submitted</option>
          <option value="ASSIGNED">Assigned</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="RESOLVED">Resolved</option>
          <option value="REJECTED">Rejected</option>
        </select>
      </div>

      {/* Results Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-2">
          <FileText className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="text-sm font-bold text-slate-700">No matching {modeTab.toLowerCase()}s found</p>
          <p className="text-xs text-slate-500">Try clearing filters or submit a new entry above.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((t) => (
            <ComplaintCard
              key={t.id}
              complaint={t}
              onSelect={onSelectTicket}
              onUpvote={onUpvote}
            />
          ))}
        </div>
      )}
    </div>
  );
}
