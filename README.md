# Diké — Access to Justice, Simplified ⚖️🇳🇬

> **Justice shouldn't be a privilege reserved for those who can afford to understand it.**

**Diké** is an AI-powered legal assistance platform that helps ordinary Nigerians understand their legal rights, identify potential statutory violations, decode legal documents, and take clear, actionable next steps—in **plain English** or **Nigerian Pidgin**.

---

## 🚨 The Problem

Every day, millions of Nigerians face urgent legal violations—from unlawful landlord evictions and unpaid wages to arbitrary police stops and detention—without knowing which laws protect them or where to seek help. Because Nigerian legislation is split across federal and state jurisdictions and written in dense legalese, everyday citizens often surrender their rights out of fear or lack of access.

## 💡 The Solution

Diké turns complex Nigerian statutory law into practical, localized guidance:

1. **Understands Plain English & Nigerian Pidgin:** Users describe their situation naturally without needing legal vocabulary.
2. **Jurisdiction-Aware Legal Grounding:** Automatically detects state context (e.g., Lagos State vs. FCT Abuja) and grounds answers in real statutory provisions from a curated dataset (`data/laws.json`) rather than generic AI guesses.
3. **Multimodal Legal Document Explainer:** Users snap or upload a photo of a *Quit Notice*, tenancy agreement, or police letter to uncover red flags and missing statutory requirements.
4. **Automated Case Builder:** Extracts key dates, parties, and an evidence checklist from the user's conversation into an exportable **Case Brief** ready for a pro-bono lawyer.
5. **Verified Legal Aid Finder:** Connects users directly with vetted pro-bono clinics and government agencies (Legal Aid Council, Lagos OPD, FIDA, NBA Human Rights Committees).
6. **Civic vNIN + Anonymous Safety Mode:** Supports simulated NIMC Virtual NIN (vNIN) onboarding for jurisdiction auto-detection alongside an instant **Anonymous Mode** for sensitive police encounters.

---

## 🏛️ Grounded Nigerian Legislation

Diké's legal engine is anchored in core Nigerian statutory frameworks:

* **Constitution of the Federal Republic of Nigeria 1999 (as amended) — Chapter IV:** Fundamental Rights (Right to Dignity, Personal Liberty, Right to Silence, Legal Representation, and Arraignment Timelines).
* **Nigeria Police Act 2020 & Administration of Criminal Justice Act (ACJA) 2015:** Duty to inform suspects of the cause of arrest, free notification of next-of-kin, humane treatment, and strict prohibition of **arrest in lieu** (arresting relatives/friends in place of a suspect).
* **Lagos State Tenancy Law 2011 & Abuja Recovery of Premises Act:** Statutory quit notice periods (1 week for tenant at will, 1 month monthly, 3 months quarterly/half-yearly, 6 months yearly), proper service rules, and prohibition of forceful self-help eviction.
* **Nigerian Labour Act:** Written employment particulars, statutory termination notice periods, and protection of earned wages.

---

## 🛠️ Tech Stack

* **Frontend:** Next.js (App Router), React, TypeScript, Tailwind CSS, Lucide Icons
* **Backend & AI:** Next.js API Routes, Multimodal LLM (English/Pidgin reasoning + Document Vision), Structured JSON Schema Enforcement
* **Legal Data:** Static curated statute and legal-aid datasets (`data/laws.json`, `data/legalAid.json`)
* **Persistence:** Stateless API + Client-Side `localStorage` Case Vault (zero database latency)

---

## 🚀 Getting Started

### 1. Clone & Install

```bash
git clone https://github.com/your-username/dike-justice-ai.git
cd dike-justice-ai
npm install
```

### 2. Configure Environment Variables

Create a `.env.local` file in the root directory:

```env
LLM_API_KEY=your_api_key_here
```

### 3. Run Locally

```bash
npm run dev
```

Open `http://localhost:3000` in your browser. Use demo NIN `70123456789` (or click **Continue Anonymously**) to explore the workspace.

---

## ⚠️ Disclaimer

*Diké provides legal education and statutory information grounded in Nigerian law for informational purposes only. It does not constitute formal legal advice or establish an attorney-client relationship. For urgent representation, users are connected directly to accredited Nigerian legal aid organizations.*
