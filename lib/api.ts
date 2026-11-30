import type { AnalyzeRequest, AnalyzeResponse, UserProfile, VerifyNinRequest } from "../types/dike";
import { USE_MOCK, getMockResponse, verifyNinMock } from "./mockResponse";

/** Set to true to use the built-in demo profiles instead of /api/verify-nin. */
const USE_MOCK_VERIFY = false;

/** Backend should set this header to "1" when it returns its safe fallback answer. */
const FALLBACK_HEADER = "x-dike-fallback";
// Until the header exists, recognise the fallback by its title.
const FALLBACK_TITLE = /^we could not analy[sz]e/i;

export interface AnalyzeResult {
  data: AnalyzeResponse;
  /** True when the backend could not run the analysis and returned its canned safety response. */
  fallback: boolean;
}

async function post<T>(url: string, body: unknown, signal?: AbortSignal): Promise<{ data: T; headers: Headers }> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal,
  });
  if (!res.ok) {
    let message = `Request failed (${res.status}).`;
    try {
      const j = await res.json();
      if (j?.error) message = String(j.error);
    } catch {
      /* non-JSON error body */
    }
    throw new Error(message);
  }
  return { data: (await res.json()) as T, headers: res.headers };
}

export async function verifyNin(nin: string): Promise<UserProfile> {
  const body: VerifyNinRequest = { nin };
  if (USE_MOCK_VERIFY) return verifyNinMock(nin);
  return (await post<UserProfile>("/api/verify-nin", body)).data;
}

export async function analyze(req: AnalyzeRequest, signal?: AbortSignal): Promise<AnalyzeResult> {
  if (USE_MOCK) return { data: await getMockResponse(req), fallback: false };
  const { data, headers } = await post<AnalyzeResponse>("/api/analyze", req, signal);
  return { data, fallback: headers.get(FALLBACK_HEADER) === "1" || FALLBACK_TITLE.test(data.issueTitle) };
}