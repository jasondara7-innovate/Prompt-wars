import type {
  DiscoveryAnswers,
  MilestoneStatus,
  ProjectStatus,
  SkillStatus,
  StudentProfile,
  WorkspacePayload,
} from '../../shared/types';

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

let inMemorySessionToken: string | null = null;

export function setInMemorySessionToken(token: string | null): void {
  inMemorySessionToken = token;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'X-Requested-With': 'CareerCompass',
    ...(inMemorySessionToken ? { Authorization: `Bearer ${inMemorySessionToken}` } : {}),
    ...(options.headers as Record<string, string> | undefined),
  };

  const res = await fetch(path, {
    ...options,
    headers,
    credentials: 'include',
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(data.error || `Request failed (${res.status})`, res.status);
  }
  return data as T;
}

interface AuthResponse {
  token?: string;
  workspace: WorkspacePayload;
}

async function authRequest(path: string, payload?: unknown): Promise<{ workspace: WorkspacePayload }> {
  const res = await request<AuthResponse>(
    path,
    payload !== undefined ? { method: 'POST', body: JSON.stringify(payload) } : { method: 'GET' }
  );
  if (res.token) {
    setInMemorySessionToken(res.token);
  }
  return { workspace: res.workspace };
}

export const api = {
  getMe: () => authRequest('/api/auth/me'),

  signup: (payload: { name: string; email: string; password: string }) =>
    authRequest('/api/auth/signup', payload),

  login: (payload: { email: string; password: string }) =>
    authRequest('/api/auth/login', payload),

  loginDemo: () => authRequest('/api/auth/demo', {}),

  logout: async () => {
    try {
      return await request<{ ok: boolean }>('/api/auth/logout', {
        method: 'POST',
        body: JSON.stringify({}),
      });
    } finally {
      setInMemorySessionToken(null);
    }
  },

  resetDemo: () =>
    request<{ workspace: WorkspacePayload }>('/api/demo/reset', {
      method: 'POST',
      body: JSON.stringify({}),
    }),

  updateProfile: (profile: Partial<StudentProfile>) =>
    request<{ workspace: WorkspacePayload }>('/api/profile', {
      method: 'PUT',
      body: JSON.stringify(profile),
    }),

  runDiscovery: (answers: DiscoveryAnswers) =>
    request<{ workspace: WorkspacePayload }>('/api/ai/discover', {
      method: 'POST',
      body: JSON.stringify(answers),
    }),

  selectCareer: (careerTitle: string) =>
    request<{ workspace: WorkspacePayload }>('/api/ai/select-career', {
      method: 'POST',
      body: JSON.stringify({ careerTitle }),
    }),

  regenerateRoadmap: () =>
    request<{ workspace: WorkspacePayload }>('/api/ai/roadmap/regenerate', {
      method: 'POST',
      body: JSON.stringify({}),
    }),

  updateMilestoneStatus: (id: string, status: MilestoneStatus) =>
    request<{ workspace: WorkspacePayload }>(`/api/milestones/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),

  addSkill: (name: string, category: string) =>
    request<{ workspace: WorkspacePayload }>('/api/skills', {
      method: 'POST',
      body: JSON.stringify({ name, category }),
    }),

  updateSkill: (id: string, payload: { progressPct?: number; status?: SkillStatus }) =>
    request<{ workspace: WorkspacePayload }>(`/api/skills/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  toggleCourse: (id: string, completed: boolean) =>
    request<{ workspace: WorkspacePayload }>(`/api/courses/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify({ completed }),
    }),

  generateProjects: () =>
    request<{ workspace: WorkspacePayload }>('/api/ai/projects/generate', {
      method: 'POST',
      body: JSON.stringify({}),
    }),

  updateProject: (id: string, payload: { status?: ProjectStatus; repoUrl?: string }) =>
    request<{ workspace: WorkspacePayload }>(`/api/projects/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  bookmarkOpportunity: (opportunityId: string, status: 'saved' | 'applied' = 'saved', notes = '') =>
    request<{ workspace: WorkspacePayload }>('/api/bookmarks', {
      method: 'POST',
      body: JSON.stringify({ opportunityId, status, notes }),
    }),

  removeBookmark: (opportunityId: string) =>
    request<{ workspace: WorkspacePayload }>(`/api/bookmarks/${encodeURIComponent(opportunityId)}`, {
      method: 'DELETE',
    }),

  generateWeeklyPlan: () =>
    request<{ workspace: WorkspacePayload }>('/api/ai/weekly-plan', {
      method: 'POST',
      body: JSON.stringify({}),
    }),

  toggleWeeklyTask: (planId: string, taskId: string, completed: boolean) =>
    request<{ workspace: WorkspacePayload }>(
      `/api/weekly-plans/${encodeURIComponent(planId)}/tasks/${encodeURIComponent(taskId)}`,
      {
        method: 'PATCH',
        body: JSON.stringify({ completed }),
      }
    ),

  sendAgentMessage: (message: string) =>
    request<{ workspace: WorkspacePayload }>('/api/ai/agent/chat', {
      method: 'POST',
      body: JSON.stringify({ message }),
    }),

  clearAgentHistory: () =>
    request<{ workspace: WorkspacePayload }>('/api/ai/agent/history', {
      method: 'DELETE',
    }),
};
