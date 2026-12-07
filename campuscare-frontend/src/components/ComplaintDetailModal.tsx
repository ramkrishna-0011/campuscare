"use client";

import React, { useState } from "react";
import {
  X,
  ThumbsUp,
  MapPin,
  Clock,
  CheckCircle2,
  UserCheck,
  Star,
  Printer,
  Send,
  History,
  Trash2,
} from "lucide-react";
import { campusApi } from "@/lib/api";
import type {
  ComplaintResponseDto,
  ComplaintStatus,
  Role,
  UserSummary,
} from "@/types/campuscare";

interface ComplaintDetailModalProps {
  complaint: ComplaintResponseDto | null;
  currentUser: UserSummary;
  staffList?: UserSummary[];
  onClose: () => void;
  onUpdated: (updated: ComplaintResponseDto) => void;
  onDeleted?: (deletedId: number) => void;
}

const STAGES: ComplaintStatus[] = ["SUBMITTED", "ASSIGNED", "IN_PROGRESS", "RESOLVED"];

export default function ComplaintDetailModal({
  complaint,
  currentUser,
  staffList = [],
  onClose,
  onUpdated,
  onDeleted,
}: ComplaintDetailModalProps) {
  const [statusChoice, setStatusChoice] = useState<ComplaintStatus>(complaint?.status || "IN_PROGRESS");
  const [remarks, setRemarks] = useState("");
  const [resolutionSummary, setResolutionSummary] = useState(complaint?.resolutionSummary || "");
  const [assignUserId, setAssignUserId] = useState<string>(complaint?.assignedToId ? String(complaint.assignedToId) : "");
  const [rating, setRating] = useState<number>(5);
  const [feedbackComment, setFeedbackComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  React.useEffect(() => {
    if (complaint) {
      setStatusChoice(complaint.status);
      setResolutionSummary(complaint.resolutionSummary || "");
      setAssignUserId(complaint.assignedToId ? String(complaint.assignedToId) : "");
      setRemarks("");
      setError(null);
    }
  }, [complaint]);

  if (!complaint) return null;

  const isStaffOrAdmin = currentUser.role === "ADMIN" || currentUser.role === "FACULTY";
  const canGiveFeedback =
    complaint.status === "RESOLVED" &&
    !complaint.feedback &&
    (currentUser.id === complaint.submittedById || currentUser.role === "STUDENT");

  const handleUpvote = async () => {
    setBusy(true);
    try {
      const updated = await campusApi.toggleUpvote(complaint.id);
      onUpdated(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upvote failed");
    } finally {
      setBusy(false);
    }
  };

  const handleAssign = async () => {
    if (!assignUserId) return;
    setBusy(true);
    setError(null);
    try {
      const updated = await campusApi.adminAssignComplaint(complaint.id, {
        assignedToUserId: Number(assignUserId),
        remarks: remarks || "Assigned via Admin Desk",
      });
      setRemarks("");
      onUpdated(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Assignment failed");
    } finally {
      setBusy(false);
    }
  };

  const handleStatusUpdate = async () => {
    setBusy(true);
    setError(null);
    try {
      const updated =
        currentUser.role === "ADMIN"
          ? await campusApi.adminUpdateStatus(complaint.id, {
              status: statusChoice,
              remarks,
              resolutionSummary,
            })
          : await campusApi.facultyUpdateStatus(complaint.id, {
              status: statusChoice,
              remarks,
              resolutionSummary,
            });
      setRemarks("");
      onUpdated(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Status update failed");
    } finally {
      setBusy(false);
    }
  };

  const handleFeedbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const updated = await campusApi.submitFeedback(complaint.id, rating, feedbackComment);
      onUpdated(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not submit feedback");
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteComplaint = async () => {
    if (!window.confirm(`Permanently delete ${complaint.trackingCode}?`)) return;
    setBusy(true);
    setError(null);
    try {
      await campusApi.adminDeleteComplaint(complaint.id);
      if (onDeleted) onDeleted(complaint.id);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete complaint");
    } finally {
      setBusy(false);
    }
  };

  const stageIndex = STAGES.indexOf(complaint.status);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-3xl w-full shadow-2xl border border-slate-100 overflow-hidden my-6">
        {/* Official Print-Only Institutional Header */}
        <div className="hidden print:block p-5 border-b-2 border-slate-900 text-center">
          <p className="text-sm font-extrabold uppercase tracking-wide">
            Technocrats Institute of Technology (RGPV Bhopal, M.P.)
          </p>
          <p className="text-xs font-bold text-slate-600">
            CampusCare Official Grievance &amp; Suggestion Acknowledgment Slip
          </p>
        </div>

        {/* Header */}
        <div className="bg-slate-900 text-white p-6 flex items-start justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-lg bg-indigo-500/20 text-indigo-300 border border-indigo-400/30">
                {complaint.trackingCode}
              </span>
              <span
                className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase ${
                  complaint.mode === "SUGGESTION"
                    ? "bg-amber-500/20 text-amber-300 border border-amber-400/30"
                    : "bg-rose-500/20 text-rose-300 border border-rose-400/30"
                }`}
              >
                {complaint.mode}
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
                {complaint.priority}
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-extrabold">{complaint.title}</h2>
          </div>

          <div className="flex items-center space-x-2">
            {currentUser.role === "ADMIN" && (
              <button
                type="button"
                disabled={busy}
                onClick={handleDeleteComplaint}
                className="no-print p-2 rounded-xl bg-rose-600/20 hover:bg-rose-600 text-rose-300 hover:text-white transition-colors"
                title="Admin: Delete Complaint"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={() => window.print()}
              className="no-print p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200"
              title="Print Official Receipt"
            >
              <Printer className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="no-print p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6 max-h-[78vh] overflow-y-auto">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
              {error}
            </div>
          )}

          {/* 4-Stage Progress Stepper */}
          {complaint.status !== "REJECTED" ? (
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <div className="grid grid-cols-4 gap-2">
                {STAGES.map((st, idx) => {
                  const done = idx <= stageIndex;
                  return (
                    <div key={st} className="text-center">
                      <div
                        className={`h-2 rounded-full mb-2 transition-all ${
                          done ? "bg-indigo-600" : "bg-slate-200"
                        }`}
                      />
                      <span
                        className={`text-[10px] font-extrabold uppercase ${
                          done ? "text-indigo-700" : "text-slate-400"
                        }`}
                      >
                        {st.replace("_", " ")}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold">
              Status: REJECTED / CLOSED BY AUTHORITY
            </div>
          )}

          {/* Details & Metadata */}
          <div className="space-y-3">
            <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
              {complaint.description}
            </p>

            {complaint.photoDataUrl && (
              <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-50 p-2">
                <p className="text-[11px] font-bold text-slate-500 mb-1.5">Attached Photo Evidence:</p>
                <img
                  src={complaint.photoDataUrl}
                  alt="Complaint evidence"
                  className="max-h-64 rounded-xl object-contain mx-auto"
                />
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-2">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                <p className="text-slate-500">
                  <strong>Submitted By:</strong> {complaint.submittedByName}{" "}
                  {complaint.submittedByRollNo ? `(${complaint.submittedByRollNo})` : ""}
                </p>
                <p className="text-slate-500 flex items-center space-x-1">
                  <MapPin className="w-3.5 h-3.5 text-indigo-500" />
                  <span>
                    <strong>Location:</strong> {complaint.location}
                  </span>
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                <p className="text-slate-500">
                  <strong>Category:</strong> {complaint.categoryName}
                </p>
                <p className="text-slate-500">
                  <strong>Department:</strong> {complaint.departmentName || "General"}
                </p>
                <p className="text-slate-500 flex items-center space-x-1">
                  <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span>
                    <strong>Assigned Staff:</strong> {complaint.assignedToName || "Awaiting Assignment"}
                  </span>
                </p>
              </div>
            </div>

            {complaint.resolutionSummary && (
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900">
                <p className="text-xs font-extrabold uppercase flex items-center space-x-1.5 mb-1">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Official Resolution Note</span>
                </p>
                <p className="text-xs leading-relaxed">{complaint.resolutionSummary}</p>
              </div>
            )}
          </div>

          {/* Upvote Action */}
          <div className="no-print flex items-center justify-between pt-2 border-t border-slate-100">
            <button
              type="button"
              disabled={busy}
              onClick={handleUpvote}
              className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all flex items-center space-x-1.5 ${
                complaint.upvotedByCurrentUser
                  ? "bg-indigo-600 text-white border-indigo-600"
                  : "bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200"
              }`}
            >
              <ThumbsUp className="w-3.5 h-3.5" />
              <span>Support / Endorse ({complaint.upvoteCount})</span>
            </button>

            <span className="text-[11px] text-slate-400 flex items-center space-x-1">
              <Clock className="w-3.5 h-3.5" />
              <span>Created {new Date(complaint.createdAt).toLocaleString()}</span>
            </span>
          </div>

          {/* Admin Assign Section */}
          {currentUser.role === "ADMIN" && staffList.length > 0 && (
            <div className="no-print p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-3">
              <h4 className="text-xs font-extrabold text-amber-900 uppercase tracking-wider">
                Admin: Assign Faculty / Department Lead
              </h4>
              <div className="flex flex-col sm:flex-row gap-2">
                <select
                  value={assignUserId}
                  onChange={(e) => setAssignUserId(e.target.value)}
                  className="flex-1 px-3 py-2 rounded-xl border border-amber-200 bg-white text-xs font-semibold outline-none"
                >
                  <option value="">Select Faculty / Staff Member...</option>
                  {staffList.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.fullName} — {s.designation || s.role} ({s.departmentName || "General"})
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={busy || !assignUserId}
                  onClick={handleAssign}
                  className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white text-xs font-bold"
                >
                  Assign Now
                </button>
              </div>
            </div>
          )}

          {/* Faculty / Admin Status Update Section */}
          {isStaffOrAdmin && (
            <div className="no-print p-4 rounded-2xl bg-indigo-50/60 border border-indigo-200 space-y-3">
              <h4 className="text-xs font-extrabold text-indigo-950 uppercase tracking-wider">
                {currentUser.role === "ADMIN" ? "Admin" : "Faculty / Staff"}: Update Progress &amp; Resolution
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">New Status</label>
                  <select
                    value={statusChoice}
                    onChange={(e) => setStatusChoice(e.target.value as ComplaintStatus)}
                    className="w-full px-3 py-2 rounded-xl border border-indigo-200 bg-white text-xs font-bold outline-none"
                  >
                    <option value="SUBMITTED">SUBMITTED</option>
                    <option value="ASSIGNED">ASSIGNED</option>
                    <option value="IN_PROGRESS">IN PROGRESS</option>
                    <option value="RESOLVED">RESOLVED</option>
                    <option value="REJECTED">REJECTED</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Status History Remark</label>
                  <input
                    type="text"
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    placeholder="e.g., Technician visited Lab 2..."
                    className="w-full px-3 py-2 rounded-xl border border-indigo-200 bg-white text-xs outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Final Resolution Summary (Displayed to Student)
                </label>
                <textarea
                  rows={2}
                  value={resolutionSummary}
                  onChange={(e) => setResolutionSummary(e.target.value)}
                  placeholder="Enter final action taken to resolve this complaint..."
                  className="w-full px-3 py-2 rounded-xl border border-indigo-200 bg-white text-xs outline-none"
                />
              </div>
              <button
                type="button"
                disabled={busy}
                onClick={handleStatusUpdate}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center space-x-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{busy ? "Saving..." : "Save Status & Update History"}</span>
              </button>
            </div>
          )}

          {/* Student Feedback Display or Submission */}
          {complaint.feedback ? (
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-extrabold text-amber-900">Student Resolution Rating</span>
                <div className="flex items-center space-x-0.5">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star
                      key={n}
                      className={`w-4 h-4 ${
                        n <= complaint.feedback!.rating ? "text-amber-500 fill-amber-500" : "text-slate-300"
                      }`}
                    />
                  ))}
                </div>
              </div>
              {complaint.feedback.comment && (
                <p className="text-xs text-amber-900/90 italic">&ldquo;{complaint.feedback.comment}&rdquo;</p>
              )}
            </div>
          ) : (
            canGiveFeedback && (
              <form onSubmit={handleFeedbackSubmit} className="no-print p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-3">
                <h4 className="text-xs font-extrabold text-emerald-900">
                  Issue Resolved! Rate Your Experience
                </h4>
                <div className="flex items-center space-x-1.5">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setRating(n)}
                      className="p-1"
                    >
                      <Star
                        className={`w-6 h-6 ${
                          n <= rating ? "text-amber-500 fill-amber-500" : "text-slate-300"
                        }`}
                      />
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={feedbackComment}
                  onChange={(e) => setFeedbackComment(e.target.value)}
                  placeholder="Write optional feedback on how well this was resolved..."
                  className="w-full px-3 py-2 rounded-xl border border-emerald-200 bg-white text-xs outline-none"
                />
                <button
                  type="submit"
                  disabled={busy}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                >
                  Submit Feedback
                </button>
              </form>
            )
          )}

          {/* Status History Audit Log (complaint_status_history table) */}
          <div>
            <h4 className="text-xs font-extrabold text-slate-700 uppercase tracking-wider flex items-center space-x-1.5 mb-3">
              <History className="w-4 h-4 text-indigo-600" />
              <span>Audit Timeline (complaint_status_history)</span>
            </h4>
            <div className="space-y-2.5 border-l-2 border-indigo-100 pl-4">
              {complaint.history.map((h) => (
                <div key={h.id} className="text-xs">
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-indigo-700">{h.newStatus}</span>
                    <span className="text-slate-400">•</span>
                    <span className="font-semibold text-slate-700">{h.changedByName}</span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-100 text-slate-500">
                      {h.changedByRole}
                    </span>
                  </div>
                  <p className="text-slate-600 mt-0.5">{h.remarks}</p>
                  <p className="text-[10px] text-slate-400">{new Date(h.changedAt).toLocaleString()}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
