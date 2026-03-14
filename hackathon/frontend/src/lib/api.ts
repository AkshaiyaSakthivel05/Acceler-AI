import axios from "axios";

const BASE_URL = "http://localhost:8000/api";

export const api = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
});

// Types
export interface Startup {
  id: number;
  name: string;
  description: string;
  stage: string;
  industry: string;
  funding_goal: number;
  ai_score: number | null;
  ai_analysis: any | null;
  pitch_deck_url: string | null;
  created_at: string;
}

export interface Investor {
  id: number;
  name: string;
  firm: string;
  investment_range: string;
  industries: string;
  total_invested: number;
  created_at: string;
}

export interface Deal {
  id: number;
  startup_id: number;
  investor_id: number;
  amount: number;
  status: string;
  created_at: string;
  startup: { id: number; name: string; industry: string } | null;
}

export interface Event {
  id: number;
  title: string;
  date: string;
  attendee_count: number;
}

export interface DashboardStats {
  total_startups: number;
  total_investors: number;
  total_deals: number;
  total_invested: number;
  deals_by_status: {
    pipeline: number;
    due_diligence: number;
    meeting_scheduled: number;
    closed: number;
  };
  recent_events: Event[];
}

export interface AnalysisResult {
  success: boolean;
  analysis_id: number;
  score: number;
  strengths: string[];
  weaknesses: string[];
  suggestions: Record<string, string>;
  summary: string;
}

// API calls
export const dashboardApi = {
  getStats: () => api.get<DashboardStats>("/dashboard/stats").then((r) => r.data),
};

export interface StartupCreate {
  email: string;
  name: string;
  description: string;
  stage: string;
  industry: string;
  funding_goal: number;
}

export interface InvestorCreate {
  email: string;
  name: string;
  firm: string;
  investment_range: string;
  industries: string;
}

export interface DealCreate {
  startup_id: number;
  investor_id: number;
  amount: number;
}

export interface EventCreate {
  title: string;
  date: string;
  attendee_count: number;
}

export const startupsApi = {
  getAll: (params?: { industry?: string; stage?: string; min_score?: number }) =>
    api.get<Startup[]>("/startups", { params }).then((r) => r.data),
  getById: (id: number) => api.get<Startup>(`/startups/${id}`).then((r) => r.data),
  create: (data: StartupCreate) => api.post<Startup>("/startups", data).then((r) => r.data),
};

export const investorsApi = {
  getAll: () => api.get<Investor[]>("/investors").then((r) => r.data),
  create: (data: InvestorCreate) => api.post<Investor>("/investors", data).then((r) => r.data),
};

export const dealsApi = {
  getAll: () => api.get<Deal[]>("/deals").then((r) => r.data),
  create: (data: DealCreate) => api.post<Deal>("/deals", data).then((r) => r.data),
};

export const eventsApi = {
  getAll: () => api.get<Event[]>("/events").then((r) => r.data),
  create: (data: EventCreate) => api.post<Event>("/events", data).then((r) => r.data),
};

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface ChatResponse {
  reply:   string;
  model:   string;
  sources: string[];
}

export interface SimilarStartup {
  startup_id:   number;
  startup_name: string;
  score:        number;
  relevance:    number;
  summary:      string;
}

export const aiApi = {
  analyzePitch: (file: File, startupId: number, model: string) => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("startup_id", startupId.toString());
    formData.append("model", model);
    return api
      .post<AnalysisResult>("/ai/analyze-pitch", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      })
      .then((r) => r.data);
  },
  getAnalysis: (startupId: number) =>
    api.get(`/ai/analysis/${startupId}`).then((r) => r.data),
  chat: (message: string, history: ChatMessage[], model?: string, mode?: string) =>
    api.post<ChatResponse>("/ai/chat", { message, history, model, mode }).then((r) => r.data),
  similar: (startupId: number) =>
    api.get<SimilarStartup[]>(`/ai/similar/${startupId}`).then((r) => r.data),
};
