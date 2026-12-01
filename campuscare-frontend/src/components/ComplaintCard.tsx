"use client";

import React from "react";
import {
  AlertCircle,
  Lightbulb,
  MapPin,
  ThumbsUp,
  UserCheck,
  Image as ImageIcon,
  Clock,
  Star,
} from "lucide-react";
import type { ComplaintResponseDto, ComplaintStatus, Priority } from "@/types/campuscare";

interface ComplaintCardProps {
  complaint: ComplaintResponseDto;
  onSelect: (c: ComplaintResponseDto) => void;
  onUpvote: (id: number) => void;
}

const STATUS_BADGE: Record<ComplaintStatus, string> = {
  SUBMITTED: "bg-slate-100 text-slate-700 border-slate-200",
  ASSIGNED: "bg-blue-50 text-blue-700 border-blue-200",
  IN_PROGRESS: "bg-amber-50 text-amber-800 border-amber-200",
  RESOLVED: "bg-emerald-50 text-emerald-700 border-emerald-200",
  REJECTED: "bg-rose-50 text-rose-700 border-rose-200",
};

const PRIORITY_BADGE: Record<Priority, string> = {
  LOW: "bg-slate-100 text-slate-600",
  MEDIUM: "bg-indigo-50 text-indigo-700",
  HIGH: "bg-orange-100 text-orange-800",
  URGENT: "bg-rose-600 text-white",
};

export default function ComplaintCard({ complaint, onSelect, onUpvote }: ComplaintCardProps) {
  return (
    <div
      onClick={() => onSelect(complaint)}
      className="bg-white rounded-2xl border border-slate-200 hover:border-indigo-300 hover:shadow-md transition-all p-5 cursor-pointer flex flex-col justify-between space-y-4"
    >
      <div className="space-y-3">
        {/* Top Row */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center space-x-2">
            <span className="font-mono text-[11px] font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-lg border border-indigo-100">
              {complaint.trackingCode}
            </span>
            <span
              className={`inline-flex items-center space-x-1 text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase ${
                complaint.mode === "SUGGESTION"
                  ? "bg-amber-100 text-amber-800"
                  : "bg-rose-100 text-rose-800"
              }`}
            >
              {complaint.mode === "SUGGESTION" ? (
                <Lightbulb className="w-3 h-3" />
              ) : (
                <AlertCircle className="w-3 h-3" />
              )}
              <span>{complaint.mode}</span>
            </span>
          </div>

          <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border ${STATUS_BADGE[complaint.status]}`}>
            {complaint.status.replace("_", " ")}
          </span>
        </div>

        {/* Title & Desc */}
        <div>
          <h3 className="font-bold text-slate-900 text-sm sm:text-base line-clamp-2 leading-snug">
            {complaint.title}
          </h3>
          <p className="text-xs text-slate-500 mt-1.5 line-clamp-2 leading-relaxed">
            {complaint.description}
          </p>
        </div>

        {/* Tags */}
        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
          <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-semibold">
            {complaint.categoryName}
          </span>
          <span className={`px-2 py-0.5 rounded-md font-bold ${PRIORITY_BADGE[complaint.priority]}`}>
            {complaint.priority}
          </span>
          {complaint.photoDataUrl && (
            <span className="px-2 py-0.5 rounded-md bg-violet-50 text-violet-700 font-semibold inline-flex items-center space-x-1">
              <ImageIcon className="w-3 h-3" />
              <span>Photo</span>
            </span>
          )}
          {complaint.feedback && (
            <span className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 font-bold inline-flex items-center space-x-1">
              <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
              <span>{complaint.feedback.rating}/5</span>
            </span>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
        <div className="space-y-0.5 truncate pr-2">
          <p className="flex items-center space-x-1 truncate">
            <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
            <span className="truncate">{complaint.location}</span>
          </p>
          <p className="flex items-center space-x-1 truncate">
            <UserCheck className="w-3 h-3 text-emerald-600 shrink-0" />
            <span className="truncate">
              {complaint.assignedToName ? `Assigned: ${complaint.assignedToName}` : complaint.submittedByName}
            </span>
          </p>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onUpvote(complaint.id);
          }}
          className={`px-2.5 py-1.5 rounded-xl font-bold border flex items-center space-x-1 shrink-0 transition-all ${
            complaint.upvotedByCurrentUser
              ? "bg-indigo-600 text-white border-indigo-600"
              : "bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200"
          }`}
        >
          <ThumbsUp className="w-3.5 h-3.5" />
          <span>{complaint.upvoteCount}</span>
        </button>
      </div>
    </div>
  );
}
