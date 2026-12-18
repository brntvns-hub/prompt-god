// All app data lives in the browser's localStorage. Nothing is sent anywhere
// except the Claude API calls in claude.ts.

export interface Thought {
  id: string;
  text: string;
  createdAt: string;
  projectId: string | null;
}

export interface Project {
  id: string;
  name: string;
  summary: string;
  openQuestions: string[];
  readiness: number; // 0-100: how ready the idea is for a kickoff prompt
  createdAt: string;
  updatedAt: string;
  kickoffPrompt?: string;
}

export interface AppData {
  version: 1;
  thoughts: Thought[];
  projects: Project[];
}

const DATA_KEY = "prompt-god:data";
const KEY_KEY = "prompt-god:api-key";

export const emptyData = (): AppData => ({ version: 1, thoughts: [], projects: [] });

export function loadData(): AppData {
  try {
    const raw = localStorage.getItem(DATA_KEY);
    if (!raw) return emptyData();
    const parsed = JSON.parse(raw) as AppData;
    if (!Array.isArray(parsed.thoughts) || !Array.isArray(parsed.projects)) return emptyData();
    return parsed;
  } catch {
    return emptyData();
  }
}

export function saveData(data: AppData) {
  localStorage.setItem(DATA_KEY, JSON.stringify(data));
}

export const loadApiKey = () => localStorage.getItem(KEY_KEY) ?? "";
export const saveApiKey = (key: string) =>
  key ? localStorage.setItem(KEY_KEY, key) : localStorage.removeItem(KEY_KEY);

export const newId = () => crypto.randomUUID();
export const now = () => new Date().toISOString();
