import type { AnalyzeRequest, AnalyzeResponse, UserProfile, VerifyNinRequest } from "../types/dike";
import { USE_MOCK, getMockResponse, verifyNinMock } from "./mockResponse";

async function postJSON<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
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
  return (await res.json()) as T;
}

export function verifyNin(nin: string): Promise<UserProfile> {
  const body: VerifyNinRequest = { nin };
  return USE_MOCK ? verifyNinMock(nin) : postJSON<UserProfile>("/api/verify-nin", body);
}

export function analyze(req: AnalyzeRequest): Promise<AnalyzeResponse> {
  return USE_MOCK ? getMockResponse(req) : postJSON<AnalyzeResponse>("/api/analyze", req);
}