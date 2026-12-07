import type {
  AnalyticsDto,
  ApiResponse,
  ComplaintCategory,
  ComplaintMode,
  ComplaintResponseDto,
  ComplaintStatus,
  Department,
  Priority,
  Role,
  UserSummary,
} from "@/types/campuscare";

const TOKEN_KEY = "campuscare_jwt";
const USER_KEY = "campuscare_user";

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function getStoredUser(): UserSummary | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as UserSummary) : null;
  } catch {
    return null;
  }
}

export function saveSession(token: string, user: UserSummary): void {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearSession(): void {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

const API_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL || "").replace(/\/$/, "");

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    cache: "no-store",
  });

  const json = (await res.json().catch(() => ({
    success: false,
    message: `HTTP ${res.status}`,
  }))) as ApiResponse<T>;

  if (!res.ok || !json.success) {
    throw new Error(json.message || `Request failed (${res.status})`);
  }
  return json.data;
}

export const campusApi = {
  health: () => request<{ service: string; status: string; timestamp: string }>("/api/health"),

  publicMeta: () =>
    request<{ departments: Department[]; categories: ComplaintCategory[] }>("/api/meta/public"),

  login: (email: string, password: string) =>
    request<{ token: string; user: UserSummary }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),

  registerStudent: (payload: {
    fullName: string;
    email: string;
    password: string;
    rollOrEmployeeId?: string;
    departmentId?: number;
    phone?: string;
  }) =>
    request<{ token: string; user: UserSummary }>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  me: () => request<UserSummary>("/api/auth/me"),

  changePassword: (currentPassword: string, newPassword: string) =>
    request<void>("/api/auth/change-password", {
      method: "POST",
      body: JSON.stringify({ currentPassword, newPassword }),
    }),

  getFeed: (params?: {
    mode?: ComplaintMode;
    categoryId?: number;
    status?: ComplaintStatus;
    priority?: Priority;
    search?: string;
  }) => {
    const qs = new URLSearchParams();
    if (params?.mode) qs.set("mode", params.mode);
    if (params?.categoryId) qs.set("categoryId", String(params.categoryId));
    if (params?.status) qs.set("status", params.status);
    if (params?.priority) qs.set("priority", params.priority);
    if (params?.search) qs.set("search", params.search);
    const query = qs.toString();
    return request<ComplaintResponseDto[]>(`/api/complaints/feed${query ? `?${query}` : ""}`);
  },

  getMyComplaints: (mode?: ComplaintMode) =>
    request<ComplaintResponseDto[]>(`/api/complaints/my${mode ? `?mode=${mode}` : ""}`),

  trackByCode: (trackingCode: string) =>
    request<ComplaintResponseDto>(`/api/complaints/track/${encodeURIComponent(trackingCode.trim())}`),

  createComplaint: (payload: {
    mode: ComplaintMode;
    title: string;
    description: string;
    categoryId: number;
    departmentId?: number;
    priority: Priority;
    location: string;
    anonymous: boolean;
    photoDataUrl?: string | null;
  }) =>
    request<ComplaintResponseDto>("/api/complaints", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  toggleUpvote: (id: number) =>
    request<ComplaintResponseDto>(`/api/complaints/${id}/upvote`, { method: "POST" }),

  submitFeedback: (id: number, rating: number, comment: string) =>
    request<ComplaintResponseDto>(`/api/complaints/${id}/feedback`, {
      method: "POST",
      body: JSON.stringify({ rating, comment }),
    }),

  // Faculty endpoints
  getFacultyAssigned: () => request<ComplaintResponseDto[]>("/api/faculty/assigned"),

  facultyUpdateStatus: (
    id: number,
    payload: { status: ComplaintStatus; remarks?: string; resolutionSummary?: string }
  ) =>
    request<ComplaintResponseDto>(`/api/faculty/complaints/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),

  // Admin endpoints
  adminAllComplaints: () => request<ComplaintResponseDto[]>("/api/admin/complaints"),

  adminAssignComplaint: (
    id: number,
    payload: { assignedToUserId: number; departmentId?: number; remarks?: string }
  ) =>
    request<ComplaintResponseDto>(`/api/admin/complaints/${id}/assign`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  adminUpdateStatus: (
    id: number,
    payload: { status: ComplaintStatus; remarks?: string; resolutionSummary?: string }
  ) =>
    request<ComplaintResponseDto>(`/api/admin/complaints/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),

  adminUsers: () => request<UserSummary[]>("/api/admin/users"),
  adminStaff: () => request<UserSummary[]>("/api/admin/staff"),

  adminCreateUser: (payload: {
    fullName: string;
    email: string;
    password: string;
    role: Role;
    rollOrEmployeeId?: string;
    designation?: string;
    phone?: string;
    departmentId?: number;
  }) =>
    request<UserSummary>("/api/admin/users", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  adminToggleUser: (id: number) =>
    request<UserSummary>(`/api/admin/users/${id}/toggle`, { method: "PATCH" }),

  adminUpdateUserRole: (id: number, role: Role) =>
    request<UserSummary>(`/api/admin/users/${id}?role=${role}`, { method: "PATCH" }),

  adminDeleteUser: (id: number) =>
    request<void>(`/api/admin/users/${id}`, { method: "DELETE" }),

  adminDeleteComplaint: (id: number) =>
    request<void>(`/api/admin/complaints/${id}`, { method: "DELETE" }),

  adminCategories: () => request<ComplaintCategory[]>("/api/admin/categories"),

  adminToggleCategory: (id: number) =>
    request<ComplaintCategory>(`/api/admin/categories/${id}/toggle`, { method: "PATCH" }),

  adminCreateCategory: (payload: {
    name: string;
    description?: string;
    defaultSlaHours: number;
    defaultDepartmentId?: number;
  }) =>
    request<ComplaintCategory>("/api/admin/categories", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  adminDepartments: () => request<Department[]>("/api/admin/departments"),

  adminCreateDepartment: (payload: { name: string; code: string; description?: string }) =>
    request<Department>("/api/admin/departments", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  adminAnalytics: () => request<AnalyticsDto>("/api/admin/analytics"),
};
