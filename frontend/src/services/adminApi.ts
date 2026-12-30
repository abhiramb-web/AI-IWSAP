import { api } from "./api";

// ----------------------------------------
// ADMIN DASHBOARD
// ----------------------------------------

export interface AdminDashboardData {
  users: {
    total: number;
    active: number;
    inactive: number;
  };

  assessments: {
    total: number;
    completed: number;
    partial: number;
    failed: number;
  };

  security: {
    average_score: number | null;
    scored_assessments: number;
  };

  status_distribution: Record<string, number>;

  risk_distribution: Record<string, number>;

  daily_activity: {
    date: string;
    count: number;
  }[];

  recent_activity: AdminAssessment[];
}


// ----------------------------------------
// ADMIN USERS
// ----------------------------------------

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  role: "user" | "admin";
  is_active: boolean;
  created_at: string;
}

export interface AdminUserStatistics {
  total: number;
  active: number;
  inactive: number;
  administrators: number;
}


// ----------------------------------------
// ADMIN ASSESSMENTS
// ----------------------------------------

export interface AdminAssessment {
  scan_id: number;
  target_url: string;
  status: string;
  score_status: string | null;
  security_score: number | null;
  risk_level: string | null;
  total_findings: number;
  modules_completed: number;
  modules_failed: number;
  created_at: string;
  performed_by_name: string;
  performed_by_email: string | null;
}


// ----------------------------------------
// COMMON PAGINATION
// ----------------------------------------

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  limit: number;
  offset: number;
}


// ----------------------------------------
// USER MANAGEMENT RESPONSE
// ----------------------------------------

export interface AdminUsersResponse
  extends PaginatedResponse<AdminUser> {
  statistics: AdminUserStatistics;
}

export interface UpdateUserStatusResponse {
  message: string;
  user: AdminUser;
}


// ----------------------------------------
// GET ADMIN DASHBOARD
// ----------------------------------------

export async function getAdminDashboard() {
  return api.get<AdminDashboardData>("/admin/dashboard");
}


// ----------------------------------------
// GET ADMIN USERS
// ----------------------------------------

export async function getAdminUsers(
  search = "",
  limit = 20,
  offset = 0,
  role = "",
  status = ""
) {
  const params = new URLSearchParams({
    limit: String(limit),
    offset: String(offset),
  });

  if (search.trim()) {
    params.set("search", search.trim());
  }

  if (role) {
    params.set("role", role);
  }

  if (status) {
    params.set("status", status);
  }

  return api.get<AdminUsersResponse>(
    `/admin/users?${params.toString()}`
  );
}


// ----------------------------------------
// ACTIVATE / DEACTIVATE USER
// ----------------------------------------

export async function updateAdminUserStatus(
  userId: number,
  isActive: boolean
) {
  return api.put<UpdateUserStatusResponse>(
    `/admin/users/${userId}/status`,
    {
      is_active: isActive,
    }
  );
}


// ----------------------------------------
// GET ADMIN ASSESSMENTS
// ----------------------------------------

export async function getAdminAssessments(
  limit = 20,
  offset = 0,
  search = "",
  risk = "",
  status = ""
) {
  const params = new URLSearchParams({
    limit: String(limit),
    offset: String(offset),
  });

  if (search.trim()) params.set("search", search.trim());
  if (risk) params.set("risk", risk);
  if (status) params.set("status", status);

  return api.get<PaginatedResponse<AdminAssessment>>(
    `/admin/assessments?${params.toString()}`
  );
}