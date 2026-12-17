// src/services/api.ts
// Real REST API client for LabVerse Auth, Classrooms, Materials, Progress & Admin Access Logs

export type UserRole = 'student' | 'teacher' | 'admin';

export interface AuthUser {
  id: string;
  username: string;
  fullName: string;
  email: string;
  role: UserRole;
  grade: string;
  createdAt: string;
  lastActiveAt: string;
  stats: {
    completedExperiments: string[];
    totalQuestionsAnswered: number;
    correctAnswersCount: number;
    labRunsCount: number;
    xp: number;
    stageStars: Record<string, number>;
  };
}

export interface PublicStats {
  totalUsers: number;
  totalTeachers: number;
  totalStudents: number;
  totalClasses: number;
  totalLabRuns: number;
  totalQuizAttempts: number;
}

export interface AccessLogEntry {
  id: string;
  timestamp: string;
  userId: string;
  username: string;
  fullName: string;
  role: string;
  action: string;
  detail: string;
  page: string;
  ip: string;
  userAgent: string;
}

export type BugReportCategory = 'graphics_3d' | 'chemistry' | 'ui_ux' | 'performance' | 'suggestion' | 'other';
export type BugReportSeverity = 'low' | 'medium' | 'high';
export type BugReportStatus = 'open' | 'in_progress' | 'resolved';

export interface BugReportEntry {
  id: string;
  ticketCode: string;
  createdAt: string;
  updatedAt?: string;
  userId: string;
  username: string;
  fullName: string;
  contact: string;
  category: BugReportCategory;
  severity: BugReportSeverity;
  title: string;
  description: string;
  page: string;
  context: string;
  status: BugReportStatus;
  userAgent: string;
}

export interface ClassroomStudent {
  id: string;
  username: string;
  fullName: string;
  grade: string;
  lastActiveAt: string;
  completedLabsCount: number;
  labRunsCount: number;
  submissionsCount: number;
  averageScore: number | null;
}

export interface ClassMaterial {
  id: string;
  classId: string;
  authorId: string;
  authorName: string;
  title: string;
  type: 'document' | 'experiment' | 'video' | 'exercise';
  content: string;
  linkUrl?: string;
  createdAt: string;
}

export interface AssignmentSubmission {
  id: string;
  assignmentId: string;
  classId: string;
  studentId: string;
  studentName: string;
  studentUsername: string;
  answerText: string;
  score: number | null;
  teacherFeedback: string;
  submittedAt: string;
  gradedAt?: string;
}

export interface ClassAssignment {
  id: string;
  classId: string;
  teacherId: string;
  title: string;
  description: string;
  dueDate?: string;
  createdAt: string;
  submissions: AssignmentSubmission[];
}

export interface ClassroomItem {
  id: string;
  name: string;
  grade: string;
  description: string;
  inviteCode: string;
  teacherId: string;
  teacherName: string;
  studentIds: string[];
  createdAt: string;
  students: ClassroomStudent[];
  materials: ClassMaterial[];
  assignments: ClassAssignment[];
}

const TOKEN_KEY = 'labverse_auth_token';

export function getStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token: string | null) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // ignore
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  let res: Response;
  try {
    res = await fetch(path, { ...options, headers });
  } catch {
    throw new Error('Không thể kết nối máy chủ API. Hãy đảm bảo backend đang chạy (npm run server).');
  }

  const text = await res.text();
  let data: any = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    throw new Error('Phản hồi từ máy chủ không hợp lệ.');
  }

  if (!res.ok) {
    throw new Error(data.error || `Lỗi máy chủ (${res.status})`);
  }
  return data as T;
}

export const apiClient = {
  getPublicStats: () => request<PublicStats>('/api/stats/public'),

  register: (payload: {
    username: string;
    password: string;
    fullName: string;
    email?: string;
    role: 'student' | 'teacher';
    grade?: string;
  }) => request<{ token: string; user: AuthUser }>('/api/auth/register', { method: 'POST', body: JSON.stringify(payload) }),

  login: (payload: { username: string; password: string }) =>
    request<{ token: string; user: AuthUser }>('/api/auth/login', { method: 'POST', body: JSON.stringify(payload) }),

  oauthLogin: (payload: {
    provider: 'google' | 'facebook';
    email: string;
    fullName: string;
    credential?: string;
    role?: 'student' | 'teacher';
    grade?: string;
  }) => request<{ token: string; user: AuthUser }>('/api/auth/oauth', { method: 'POST', body: JSON.stringify(payload) }),

  logout: () => request<{ ok: boolean }>('/api/auth/logout', { method: 'POST' }),

  me: () => request<{ user: AuthUser }>('/api/auth/me'),

  updateProgress: (payload: {
    completedExperimentId?: string;
    incrementLabRuns?: boolean;
    questionsDelta?: number;
    correctDelta?: number;
    xpDelta?: number;
    stageId?: string;
    stars?: number;
  }) => request<{ user: AuthUser }>('/api/user/progress', { method: 'POST', body: JSON.stringify(payload) }),

  logEvent: (payload: { action: string; detail: string; page: string }) =>
    request<{ ok: boolean }>('/api/logs/event', { method: 'POST', body: JSON.stringify(payload) }),

  // Bug Reports
  submitBugReport: (payload: {
    category: BugReportCategory;
    severity: BugReportSeverity;
    title: string;
    description: string;
    contact?: string;
    page?: string;
    context?: string;
  }) => request<{ ok: boolean; report: BugReportEntry }>('/api/reports', { method: 'POST', body: JSON.stringify(payload) }),

  getAdminReports: () => request<{ reports: BugReportEntry[]; totalReports: number }>('/api/admin/reports'),

  updateBugReportStatus: (reportId: string, status: BugReportStatus) =>
    request<{ ok: boolean; report: BugReportEntry }>(`/api/admin/reports/${reportId}/status`, {
      method: 'POST',
      body: JSON.stringify({ status }),
    }),

  // Admin
  getAdminLogs: (params?: { action?: string; search?: string; limit?: number }) => {
    const q = new URLSearchParams();
    if (params?.action) q.set('action', params.action);
    if (params?.search) q.set('search', params.search);
    if (params?.limit) q.set('limit', String(params.limit));
    return request<{ logs: AccessLogEntry[]; totalLogs: number; serverTime: string }>(`/api/admin/logs?${q.toString()}`);
  },

  getAdminUsers: () => request<{ users: AuthUser[] }>('/api/admin/users'),

  // Classrooms
  getClasses: () => request<{ classes: ClassroomItem[] }>('/api/classes'),

  createClass: (payload: { name: string; grade: string; description?: string }) =>
    request<{ classItem: ClassroomItem }>('/api/classes', { method: 'POST', body: JSON.stringify(payload) }),

  joinClass: (inviteCode: string) =>
    request<{ classItem: ClassroomItem }>('/api/classes/join', { method: 'POST', body: JSON.stringify({ inviteCode }) }),

  addMaterial: (classId: string, payload: { title: string; type: string; content: string; linkUrl?: string }) =>
    request<{ material: ClassMaterial }>(`/api/classes/${classId}/materials`, { method: 'POST', body: JSON.stringify(payload) }),

  addAssignment: (classId: string, payload: { title: string; description: string; dueDate?: string }) =>
    request<{ assignment: ClassAssignment }>(`/api/classes/${classId}/assignments`, { method: 'POST', body: JSON.stringify(payload) }),

  submitAssignment: (assignmentId: string, answerText: string) =>
    request<{ submission: AssignmentSubmission }>(`/api/assignments/${assignmentId}/submit`, {
      method: 'POST',
      body: JSON.stringify({ answerText }),
    }),

  gradeSubmission: (submissionId: string, score: number, teacherFeedback: string) =>
    request<{ submission: AssignmentSubmission }>(`/api/submissions/${submissionId}/grade`, {
      method: 'POST',
      body: JSON.stringify({ score, teacherFeedback }),
    }),
};
