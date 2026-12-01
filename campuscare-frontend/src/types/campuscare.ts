export type Role = "STUDENT" | "FACULTY" | "ADMIN";

export type ComplaintMode = "COMPLAINT" | "SUGGESTION";

export type ComplaintStatus = "SUBMITTED" | "ASSIGNED" | "IN_PROGRESS" | "RESOLVED" | "REJECTED";

export type Priority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";

export interface Department {
  id: number;
  name: string;
  code: string;
  description?: string;
}

export interface ComplaintCategory {
  id: number;
  name: string;
  slug: string;
  description?: string;
  defaultSlaHours: number;
  active: boolean;
  defaultDepartment?: Department | null;
}

export interface UserSummary {
  id: number;
  fullName: string;
  email: string;
  role: Role;
  rollOrEmployeeId?: string;
  designation?: string;
  phone?: string;
  departmentId?: number;
  departmentName?: string;
  active: boolean;
}

export interface StatusHistoryDto {
  id: number;
  previousStatus: ComplaintStatus | null;
  newStatus: ComplaintStatus;
  remarks: string;
  changedByName: string;
  changedByRole: Role;
  changedAt: string;
}

export interface FeedbackDto {
  id: number;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface ComplaintResponseDto {
  id: number;
  trackingCode: string;
  mode: ComplaintMode;
  title: string;
  description: string;
  priority: Priority;
  status: ComplaintStatus;
  location: string;
  anonymous: boolean;
  photoDataUrl?: string | null;
  resolutionSummary?: string | null;
  categoryId: number;
  categoryName: string;
  categorySlug: string;
  departmentId?: number | null;
  departmentName?: string | null;
  submittedById?: number | null;
  submittedByName: string;
  submittedByRollNo?: string | null;
  submittedByRole: Role;
  assignedToId?: number | null;
  assignedToName?: string | null;
  assignedToDesignation?: string | null;
  upvoteCount: number;
  upvotedByCurrentUser: boolean;
  slaDueAt: string;
  createdAt: string;
  updatedAt: string;
  history: StatusHistoryDto[];
  feedback?: FeedbackDto | null;
}

export interface RecurringCategoryReport {
  categoryName: string;
  totalCount: number;
  pendingCount: number;
  resolvedCount: number;
}

export interface AnalyticsDto {
  totalTickets: number;
  totalComplaints: number;
  totalSuggestions: number;
  submittedCount: number;
  assignedCount: number;
  inProgressCount: number;
  resolvedCount: number;
  rejectedCount: number;
  resolutionRate: number;
  averageRating: number;
  totalFeedbacks: number;
  byDepartment: Record<string, number>;
  byPriority: Record<string, number>;
  recurringProblems: RecurringCategoryReport[];
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}
