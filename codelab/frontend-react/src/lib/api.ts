const BASE = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/+$/, "") || "http://localhost:8000";

function getAuthHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  const token = typeof window !== "undefined" ? localStorage.getItem("codelab_token") : null;
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  return headers;
}

export type TopicSummary = {
  slug: string;
  title: string;
  summary: string;
};

export type ExerciseSummary = {
  id: number;
  title: string;
  difficulty: string;
  solved: boolean;
};

export type TopicDetail = TopicSummary & {
  notes_md: string;
  exercises: ExerciseSummary[];
};

export type ExerciseDetail = ExerciseSummary & {
  prompt_md: string;
  starter_code: string;
  topic_slug: string;
  next_exercise_id: number | null;
};

export type TestResult = {
  passed: boolean;
  input: string;
  expected: string;
  actual: string;
  error: string;
};

export type RunResponse = {
  passed: boolean;
  results: TestResult[];
  xp_earned?: number;
  is_first_solve?: boolean;
};

export type CustomRunResponse = {
  stdout: string;
  stderr: string;
  execution_time_ms: number;
};

export type SubmissionItem = {
  id: number;
  exercise_id: number;
  code: string;
  passed: boolean;
  created_at: string;
};

export type SearchResult = {
  topics: TopicSummary[];
  exercises: (ExerciseSummary & { topic_slug: string })[];
};

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: getAuthHeaders(),
  });
  if (!res.ok) {
    throw new Error(`Request failed with status ${res.status}`);
  }
  return res.json();
}

export const getTopics = (): Promise<TopicSummary[]> => get<TopicSummary[]>("/api/topics");

export const getTopic = (slug: string): Promise<TopicDetail> => get<TopicDetail>(`/api/topics/${slug}`);

export const getExercise = (id: string | number): Promise<ExerciseDetail> =>
  get<ExerciseDetail>(`/api/exercises/${id}`);

export async function runCode(id: number, code: string): Promise<RunResponse> {
  const res = await fetch(`${BASE}/api/exercises/${id}/run`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({ code }),
  });
  if (!res.ok) {
    let detail = "Could not run your code.";
    try {
      const errData = await res.json();
      detail = errData.detail || errData.message || detail;
    } catch {
      detail = `Server returned status ${res.status}`;
    }
    throw new Error(detail);
  }
  return res.json();
}

export async function runCustomCode(code: string, stdin: string): Promise<CustomRunResponse> {
  const res = await fetch(`${BASE}/api/exercises/run-custom`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({ code, stdin }),
  });
  if (!res.ok) {
    let detail = "Could not run custom code.";
    try {
      const errData = await res.json();
      detail = errData.detail || errData.message || detail;
    } catch {
      detail = `Server returned status ${res.status}`;
    }
    throw new Error(detail);
  }
  return res.json();
}

export const getExerciseSubmissions = (exerciseId: number | string): Promise<SubmissionItem[]> =>
  get<SubmissionItem[]>(`/api/exercises/${exerciseId}/submissions`);

export const searchEntities = (q: string): Promise<SearchResult> =>
  get<SearchResult>(`/api/search?q=${encodeURIComponent(q)}`);
