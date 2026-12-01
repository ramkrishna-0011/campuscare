"use client";

import React, { useState } from "react";
import {
  X,
  AlertCircle,
  Lightbulb,
  Upload,
  Trash2,
  MapPin,
  Shield,
  Send,
} from "lucide-react";
import { campusApi } from "@/lib/api";
import type {
  ComplaintCategory,
  ComplaintMode,
  ComplaintResponseDto,
  Department,
  Priority,
} from "@/types/campuscare";

interface ComplaintModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: ComplaintMode;
  categories: ComplaintCategory[];
  departments: Department[];
  onCreated: (created: ComplaintResponseDto) => void;
}

export default function ComplaintModal({
  isOpen,
  onClose,
  initialMode = "COMPLAINT",
  categories,
  departments,
  onCreated,
}: ComplaintModalProps) {
  const [mode, setMode] = useState<ComplaintMode>(initialMode);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState<string>(categories[0]?.id ? String(categories[0].id) : "");
  const [departmentId, setDepartmentId] = useState<string>("");
  const [priority, setPriority] = useState<Priority>("MEDIUM");
  const [location, setLocation] = useState("");
  const [anonymous, setAnonymous] = useState(false);
  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  React.useEffect(() => {
    setMode(initialMode);
    if (!categoryId && categories.length > 0) {
      setCategoryId(String(categories[0].id));
    }
  }, [initialMode, isOpen, categories, categoryId]);

  if (!isOpen) return null;

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      setError("Image size must be under 4 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setPhotoDataUrl(typeof reader.result === "string" ? reader.result : null);
      setError(null);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryId) {
      setError("Please select a category.");
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      const created = await campusApi.createComplaint({
        mode,
        title,
        description,
        categoryId: Number(categoryId),
        departmentId: departmentId ? Number(departmentId) : undefined,
        priority,
        location,
        anonymous,
        photoDataUrl,
      });
      setTitle("");
      setDescription("");
      setLocation("");
      setPhotoDataUrl(null);
      setAnonymous(false);
      onCreated(created);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to submit");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-xl w-full shadow-2xl border border-slate-100 overflow-hidden my-6">
        {/* Header */}
        <div
          className={`p-6 text-white flex items-start justify-between ${
            mode === "COMPLAINT"
              ? "bg-gradient-to-r from-indigo-700 to-blue-800"
              : "bg-gradient-to-r from-amber-600 to-orange-600"
          }`}
        >
          <div>
            <h2 className="text-xl font-extrabold flex items-center space-x-2">
              {mode === "COMPLAINT" ? <AlertCircle className="w-5 h-5" /> : <Lightbulb className="w-5 h-5" />}
              <span>{mode === "COMPLAINT" ? "Register Campus Complaint" : "Submit Campus Suggestion"}</span>
            </h2>
            <p className="text-xs text-white/80 mt-1">
              Stored securely in PostgreSQL with a unique tracking ID.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-white/15 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          {/* 2-Mode Toggle */}
          <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-slate-100">
            <button
              type="button"
              onClick={() => setMode("COMPLAINT")}
              className={`py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center space-x-1.5 transition-all ${
                mode === "COMPLAINT"
                  ? "bg-white text-indigo-700 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <AlertCircle className="w-4 h-4 text-rose-500" />
              <span>Mode 1: Complaint</span>
            </button>
            <button
              type="button"
              onClick={() => setMode("SUGGESTION")}
              className={`py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center space-x-1.5 transition-all ${
                mode === "SUGGESTION"
                  ? "bg-white text-amber-700 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Lightbulb className="w-4 h-4 text-amber-500" />
              <span>Mode 2: Suggestion</span>
            </button>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {mode === "COMPLAINT" ? "Issue Title" : "Suggestion Title"} *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                mode === "COMPLAINT"
                  ? "e.g., Water cooler not working in MCA Block 2nd Floor"
                  : "e.g., Install QR code complaint posters near classrooms"
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Category *</label>
              <select
                required
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Urgency / Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="URGENT">Urgent (Safety / Critical)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Location / Room / Block</label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g., MCA Lab 2 / Room 204"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Target Department (Optional)</label>
              <select
                value={departmentId}
                onChange={(e) => setDepartmentId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
              >
                <option value="">Auto-route by Category</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Detailed Description *</label>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the exact problem or suggestion clearly..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>

          {/* Optional Photo Upload */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Optional Photo Evidence (JPG / PNG)
            </label>
            {photoDataUrl ? (
              <div className="relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-50">
                <img src={photoDataUrl} alt="Uploaded preview" className="max-h-48 w-full object-contain" />
                <button
                  type="button"
                  onClick={() => setPhotoDataUrl(null)}
                  className="absolute top-2 right-2 p-1.5 rounded-xl bg-rose-600 text-white hover:bg-rose-700 shadow"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <label className="flex items-center justify-center space-x-2 p-4 rounded-2xl border-2 border-dashed border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/40 cursor-pointer transition-all text-xs font-semibold text-slate-600">
                <Upload className="w-4 h-4 text-indigo-600" />
                <span>Click to attach a photo (max 4 MB)</span>
                <input type="file" accept="image/*" onChange={handlePhotoChange} className="hidden" />
              </label>
            )}
          </div>

          {/* Anonymous Privacy Toggle */}
          <label className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 border border-slate-200 cursor-pointer">
            <div className="flex items-center space-x-2.5">
              <Shield className="w-4 h-4 text-indigo-600" />
              <div>
                <p className="text-xs font-bold text-slate-800">Submit Anonymously</p>
                <p className="text-[11px] text-slate-500">Hides your name &amp; roll number from public feed</p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={anonymous}
              onChange={(e) => setAnonymous(e.target.checked)}
              className="w-4 h-4 accent-indigo-600"
            />
          </label>

          <div className="pt-2 flex items-center justify-end space-x-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className={`px-5 py-2.5 rounded-xl text-xs font-bold text-white shadow-md flex items-center space-x-1.5 ${
                mode === "COMPLAINT"
                  ? "bg-indigo-600 hover:bg-indigo-700"
                  : "bg-amber-600 hover:bg-amber-700"
              }`}
            >
              <Send className="w-3.5 h-3.5" />
              <span>{submitting ? "Submitting..." : "Submit Now"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
