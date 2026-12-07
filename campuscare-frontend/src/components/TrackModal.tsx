"use client";

import React, { useState } from "react";
import { X, Search, ArrowRight } from "lucide-react";
import { campusApi } from "@/lib/api";
import type { ComplaintResponseDto } from "@/types/campuscare";

interface TrackModalProps {
  isOpen: boolean;
  onClose: () => void;
  onFound: (complaint: ComplaintResponseDto) => void;
  myTrackingCodes?: string[];
}

export default function TrackModal({
  isOpen,
  onClose,
  onFound,
  myTrackingCodes = [],
}: TrackModalProps) {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const result = await campusApi.trackByCode(code);
      onFound(result);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Tracking ID not found");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-extrabold text-slate-900 flex items-center space-x-2">
            <Search className="w-5 h-5 text-indigo-600" />
            <span>Track My Complaint by ID</span>
          </h3>
          <button onClick={onClose} className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-500">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleTrack} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5">
              Enter Your Complaint Tracking ID (e.g., CC-2026-1001)
            </label>
            <input
              type="text"
              required
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="CC-2026-XXXX"
              className="w-full px-4 py-3 rounded-xl border border-slate-200 font-mono text-sm uppercase focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>

          {myTrackingCodes.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-[11px] font-bold text-slate-500">Your Recent Complaint IDs:</p>
              <div className="flex flex-wrap gap-1.5">
                {myTrackingCodes.slice(0, 4).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCode(c)}
                    className="px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-mono text-[11px] font-bold border border-indigo-200"
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          )}

          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
              {error}
            </div>
          )}

          <div className="flex items-center justify-end pt-1">
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center space-x-1.5"
            >
              <span>{loading ? "Searching..." : "Track Status"}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
