"use client";

import React, { useState, useMemo } from "react";
import {
  BookOpen,
  CheckCircle2,
  Clock,
  Lightbulb,
  PlusCircle,
  Search,
  Wrench,
} from "lucide-react";
import ComplaintCard from "./ComplaintCard";
import type { ComplaintMode, ComplaintResponseDto, UserSummary } from "@/types/campuscare";

interface FacultyPanelProps {
  user: UserSummary;
  assignedTickets: ComplaintResponseDto[];
  allFeedTickets: ComplaintResponseDto[];
  onSelectTicket: (t: ComplaintResponseDto) => void;
  onUpvote: (id: number) => void;
  onOpenSubmit: (mode: ComplaintMode) => void;
}

export default function FacultyPanel({
  user,
  assignedTickets,
  allFeedTickets,
  onSelectTicket,
  onUpvote,
  onOpenSubmit,
}: FacultyPanelProps) {
  const [tab, setTab] = useState<"active" | "history" | "suggestions">("active");
  const [search, setSearch] = useState("");

  const activeAssigned = useMemo(
    () =>
      assignedTickets.filter(
        (t) =>
          t.status !== "RESOLVED" &&
          t.status !== "REJECTED" &&
          (t.title.toLowerCase().includes(search.toLowerCase()) ||
            t.trackingCode.toLowerCase().includes(search.toLowerCase()))
      ),
    [assignedTickets, search]
  );

  const handledHistory = useMemo(
    () =>
      assignedTickets.filter(
        (t) =>
          (t.status === "RESOLVED" || t.status === "REJECTED") &&
          (t.title.toLowerCase().includes(search.toLowerCase()) ||
            t.trackingCode.toLowerCase().includes(search.toLowerCase()))
      ),
    [assignedTickets, search]
  );

  const suggestions = useMemo(
    () =>
      allFeedTickets.filter(
        (t) =>
          t.mode === "SUGGESTION" &&
          (t.title.toLowerCase().includes(search.toLowerCase()) ||
            t.trackingCode.toLowerCase().includes(search.toLowerCase()))
      ),
    [allFeedTickets, search]
  );

  const displayed =
    tab === "active" ? activeAssigned : tab === "history" ? handledHistory : suggestions;

  return (
    <div className="space-y-6">
      {/* Faculty Hero Banner */}
      <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-lg">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-200 text-xs font-semibold">
              <BookOpen className="w-3.5 h-3.5" />
              <span>{user.designation || "Faculty / Staff"} • {user.departmentName || "Department Desk"}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold">
              Faculty &amp; Staff Resolution Panel
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100/90 max-w-2xl">
              Review complaints assigned to you or your department, update work progress, record official resolution remarks, and review handled history.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onOpenSubmit("COMPLAINT")}
            className="px-4 py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 text-xs font-extrabold shadow flex items-center space-x-1.5 self-start"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Report Lab / Dept Issue</span>
          </button>
        </div>

        <div className="grid grid-cols-3 gap-3 mt-6 pt-5 border-t border-white/15">
          <div className="bg-white/10 rounded-2xl p-3">
            <p className="text-[11px] text-emerald-200 font-semibold">Active Assigned</p>
            <p className="text-xl font-extrabold mt-0.5">{activeAssigned.length}</p>
          </div>
          <div className="bg-white/10 rounded-2xl p-3">
            <p className="text-[11px] text-emerald-200 font-semibold">Handled &amp; Resolved</p>
            <p className="text-xl font-extrabold mt-0.5">{handledHistory.length}</p>
          </div>
          <div className="bg-white/10 rounded-2xl p-3">
            <p className="text-[11px] text-emerald-200 font-semibold">Campus Suggestions</p>
            <p className="text-xl font-extrabold mt-0.5">{suggestions.length}</p>
          </div>
        </div>
      </div>

      {/* Tabs + Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-slate-200">
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setTab("active")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center space-x-1.5 ${
              tab === "active" ? "bg-emerald-700 text-white" : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <Wrench className="w-3.5 h-3.5" />
            <span>Assigned Queue ({activeAssigned.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setTab("history")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center space-x-1.5 ${
              tab === "history" ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Handled History ({handledHistory.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setTab("suggestions")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center space-x-1.5 ${
              tab === "suggestions" ? "bg-amber-500 text-slate-950" : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <Lightbulb className="w-3.5 h-3.5" />
            <span>Student Suggestions ({suggestions.length})</span>
          </button>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by ID or title..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs outline-none focus:ring-2 focus:ring-emerald-600"
          />
        </div>
      </div>

      {/* Cards Grid */}
      {displayed.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center">
          <Clock className="w-10 h-10 text-slate-300 mx-auto mb-2" />
          <p className="text-sm font-bold text-slate-700">No items in this view</p>
          <p className="text-xs text-slate-500 mt-1">
            Click any card to update complaint status, remarks, and final resolution summary.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {displayed.map((t) => (
            <ComplaintCard key={t.id} complaint={t} onSelect={onSelectTicket} onUpvote={onUpvote} />
          ))}
        </div>
      )}
    </div>
  );
}
