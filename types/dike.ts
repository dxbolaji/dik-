// types/dike.ts
// 🔒 SHARED CONTRACT.

export type LanguageMode = "en" | "pidgin";
export type LegalCategory = "Tenancy" | "Police" | "Labour" | "General";

// --- 1. Mock NIN / Civic Identity Endpoint ---
// POST /api/verify-nin
export interface VerifyNinRequest {
  nin: string; // 11-digit string
}

export interface UserProfile {
  isAuthenticated: boolean;
  isAnonymous: boolean;
  fullName: string;
  maskedNin: string; // e.g., "701****6789"
  state: string;     // e.g., "Lagos" | "FCT" | "Rivers"
  lga: string;       // e.g., "Yaba"
}

// --- 2. Core AI Legal Analysis & Document Explainer ---
// POST /api/analyze
export interface AnalyzeRequest {
  query: string;             // User prompt in English or Nigerian Pidgin
  language: LanguageMode;    // "en" | "pidgin"
  state: string;             // User's jurisdiction (e.g., "Lagos", "FCT")
  imageBase64?: string;      // Optional base64 image of a Quit Notice / Contract / Letter
  mimeType?: string;         // e.g., "image/jpeg" | "image/png"
}

export interface Citation {
  act: string;               // e.g., "Lagos Tenancy Law 2011"
  section: string;           // e.g., "Section 13(1)"
  summary: string;           // Plain explanation of what that section says
}

export interface LegalAidOrg {
  name: string;              // e.g., "Lagos Office of the Public Defender (OPD)"
  focus: string;             // e.g., "Tenancy, Civil & Fundamental Rights"
  contact: string;           // Phone or email
  address: string;
}

export interface AnalyzeResponse {
  issueTitle: string;        // e.g., "Unlawful 7-Day Quit Notice on Yearly Tenancy"
  category: LegalCategory;
  urgency: "HIGH" | "NORMAL";
  jurisdiction: string;      // e.g., "Lagos State"
  citations: Citation[];
  explanation: string;       // Clear breakdown in requested language (English or Pidgin)
  nextSteps: string[];       // Concrete, numbered action items
  caseBrief: {
    incidentSummary: string;
    partiesInvolved: string;
    keyDatesOrDeadlines: string;
    evidenceChecklist: string[];
  };
  legalAid: LegalAidOrg[];
}