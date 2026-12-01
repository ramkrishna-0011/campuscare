"use client";

import React from "react";
import { X, ShieldAlert, PhoneCall, AlertTriangle } from "lucide-react";

interface SosModalProps {
  isOpen: boolean;
  onClose: () => void;
  onQuickReport: () => void;
}

export default function SosModal({ isOpen, onClose, onQuickReport }: SosModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border border-rose-100">
        <div className="bg-gradient-to-r from-rose-600 to-red-700 text-white p-5 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <ShieldAlert className="w-6 h-6" />
            <div>
              <h3 className="font-extrabold text-base">24x7 Student Safety &amp; Anti-Ragging</h3>
              <p className="text-[11px] text-rose-100">Confidential Immediate Escalation</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-xl hover:bg-white/15">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-3">
          <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-rose-900">National Anti-Ragging Helpline</p>
              <p className="text-[11px] text-rose-700">24x7 UGC Toll-Free Support</p>
            </div>
            <a
              href="tel:18001805522"
              className="px-3 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-bold flex items-center space-x-1"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              <span>1800-180-5522</span>
            </a>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-900">T.I.T. Bhopal Security Control Room</p>
              <p className="text-[11px] text-slate-500">Campus Gate &amp; Hostel Emergency</p>
            </div>
            <a
              href="tel:+917552751679"
              className="px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-bold flex items-center space-x-1"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              <span>Call Security</span>
            </a>
          </div>

          <button
            type="button"
            onClick={() => {
              onClose();
              onQuickReport();
            }}
            className="w-full py-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center justify-center space-x-1.5"
          >
            <AlertTriangle className="w-4 h-4" />
            <span>Submit Confidential Safety Report</span>
          </button>
        </div>
      </div>
    </div>
  );
}
