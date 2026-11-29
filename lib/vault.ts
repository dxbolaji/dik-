import type { AnalyzeResponse, LanguageMode, UserProfile } from "../types/dike";

export interface Attachment {
  name: string;
  mimeType: string;
  base64: string;
  dataUrl?: string;
}

export interface Dispatch {
  trackingId: string;
  orgName: string;
  callback: string;
  at: string;
}

export interface CaseRecord {
  id: string;
  createdAt: string;
  query: string;
  state: string;
  language: LanguageMode;
  fileName?: string;
  thumb?: string; // data URL of the uploaded document, kept only if small enough for localStorage
  response: AnalyzeResponse;
  dispatches: Dispatch[];
}

export const KEYS = {
  profile: "dike:profile",
  cases: "dike:cases",
  language: "dike:language",
  state: "dike:state",
} as const;

export const STATES = [
  { value: "Lagos", label: "Lagos" },
  { value: "FCT", label: "FCT Abuja" },
  { value: "Rivers", label: "Rivers" },
];

export function loadJSON<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function saveJSON(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Quota exceeded or storage blocked: the app keeps working in memory.
  }
}

export function identityLabel(p: UserProfile) {
  return p.isAnonymous ? "Anonymous Citizen Submission" : `${p.fullName} • vNIN Verified`;
}

export function stateCode(jurisdiction: string) {
  const s = jurisdiction.toLowerCase();
  if (s.includes("lagos")) return "LAG";
  if (s.includes("fct") || s.includes("abuja")) return "FCT";
  if (s.includes("rivers")) return "RIV";
  return jurisdiction.replace(/[^a-z]/gi, "").slice(0, 3).toUpperCase() || "NGA";
}