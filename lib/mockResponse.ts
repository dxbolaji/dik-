import type { AnalyzeRequest, AnalyzeResponse, LegalAidOrg, UserProfile } from "../types/dike";

/** Flip to false once /api/analyze and /api/verify-nin are live. */
export const USE_MOCK = false;

// DEMO PLACEHOLDERS. Section numbers, phone numbers and addresses below are not verified.
// Real output must come from data/laws.json and data/legalAid.json via the API.

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const pick = (pidgin: boolean, en: string, pcm: string) => (pidgin ? pcm : en);

const OPD: LegalAidOrg = {
  name: "Lagos Office of the Public Defender (OPD)",
  focus: "Tenancy, Civil & Fundamental Rights",
  contact: "+234 800 000 0001",
  address: "Lagos State Ministry of Justice, Alausa, Ikeja",
};
const LAC: LegalAidOrg = {
  name: "Legal Aid Council of Nigeria",
  focus: "Criminal & civil legal aid",
  contact: "+234 800 000 0002",
  address: "Nearest zonal office",
};
const FIDA: LegalAidOrg = {
  name: "FIDA Nigeria (Lagos Branch)",
  focus: "Free legal aid, family & employment",
  contact: "+234 800 000 0003",
  address: "Lagos",
};
const NBA: LegalAidOrg = {
  name: "NBA Human Rights Committee",
  focus: "Police & fundamental rights",
  contact: "+234 800 000 0004",
  address: "Nigerian Bar Association branch office, Lagos",
};

function tenancy(p: boolean): AnalyzeResponse {
  return {
    issueTitle: "Unlawful 7-Day Quit Notice on a Yearly Tenancy",
    category: "Tenancy",
    urgency: "HIGH",
    jurisdiction: "Lagos State",
    citations: [
      {
        act: "Lagos State Tenancy Law 2011",
        section: "Section 13(1)(e)",
        summary: "A tenant who pays rent yearly is entitled to six months' written notice before a landlord can require them to leave.",
      },
      {
        act: "Lagos State Tenancy Law 2011",
        section: "Section 26",
        summary: "A landlord cannot force you out without a court order. Locking you out or removing your belongings is not allowed.",
      },
    ],
    explanation: pick(
      p,
      "Your landlord gave you a 7-day quit notice, but you pay rent yearly. A yearly tenant is entitled to six months' written notice, so 7 days is too short. Even a valid notice does not let the landlord lock you out or remove your belongings. Only a court can order you out.",
      "Your landlord give you 7 days quit notice, but na yearly rent you dey pay. Yearly tenant suppose get 6 months written notice, so 7 days too short. Even if notice correct, landlord no fit lock your door or throw your load comot. Na only court fit order you to go."
    ),
    nextSteps: [
      "Do not leave or sign anything yet. A 7-day notice does not end a yearly tenancy.",
      "Photograph the notice and write down the date and how it was delivered.",
      "Gather proof of your yearly rent payment: receipts, transfers, tenancy agreement.",
      "Reply in writing, or have a lawyer reply, stating that the notice period is invalid.",
      "Contact a legal aid office below if the landlord threatens to lock you out.",
    ],
    caseBrief: {
      incidentSummary: "Landlord served a 7-day quit notice on a tenant who pays rent yearly, in Yaba, Lagos.",
      partiesInvolved: "Tenant (you) · Landlord (name not yet provided)",
      keyDatesOrDeadlines: "Date the notice was received: add it now. The landlord's claimed move-out date is 7 days after that.",
      evidenceChecklist: [
        "Copy or photo of the quit notice",
        "Tenancy agreement, if you have one",
        "Rent receipts or bank transfers for the current year",
        "Messages or call logs with the landlord",
        "Names and numbers of any witnesses",
      ],
    },
    legalAid: [OPD, FIDA, LAC],
  };
}

function police(p: boolean): AnalyzeResponse {
  return {
    issueTitle: "Possible Unlawful Arrest in Place of a Relative",
    category: "Police",
    urgency: "HIGH",
    jurisdiction: "Lagos State",
    citations: [
      {
        act: "Constitution of the Federal Republic of Nigeria 1999 (as amended)",
        section: "Sections 34–36",
        summary: "You have the right to dignity and personal liberty. If arrested, you must be told why, may stay silent, and may speak to a lawyer.",
      },
      {
        act: "Nigeria Police Act 2020",
        section: "Sections 35–36",
        summary: "Police must tell you why you are being arrested and must treat you humanely.",
      },
      {
        act: "Administration of Criminal Justice Act (ACJA) 2015",
        section: "Section 7",
        summary: "Police cannot arrest you in place of a relative or friend suspected of a crime.",
      },
    ],
    explanation: pick(
      p,
      "Police cannot arrest you in place of your brother. They must tell you why you are being arrested and treat you with dignity. You have the right to stay silent and to speak to a lawyer. Taking your phone without a lawful reason can also be challenged.",
      "Police no fit arrest you instead of your brother. Dem must tell you why dem dey arrest you and treat you well. You get right to keep quiet and to call lawyer. If dem collect your phone without lawful reason, you fit challenge am too."
    ),
    nextSteps: [
      "Stay calm and do not resist, even if you believe the arrest is unlawful.",
      "Ask for each officer's name, service number and station.",
      "Say clearly that you will only speak with a lawyer present.",
      "Ask them to notify your next of kin, and do not sign any statement.",
      "Call a legal aid office below as soon as you can.",
    ],
    caseBrief: {
      incidentSummary: "Stopped by police in Lekki. Phone taken. Told they would arrest the person for a relative's alleged offence.",
      partiesInvolved: "You · Police officers (names not yet known) · Your brother (named as the suspect)",
      keyDatesOrDeadlines: "Record the exact date and time of the stop, and where you were taken.",
      evidenceChecklist: [
        "Officers' names, badge numbers and vehicle plate",
        "Date, time and exact location",
        "List of items taken, including your phone",
        "Witness names and numbers",
        "Photos or video, only if it is safe to record",
      ],
    },
    legalAid: [NBA, LAC, OPD],
  };
}

function invitation(p: boolean): AnalyzeResponse {
  const base = police(p);
  return {
    ...base,
    issueTitle: "Police Invitation Letter: Know Your Rights Before You Respond",
    urgency: "NORMAL",
    citations: base.citations.slice(0, 2),
    explanation: pick(
      p,
      "A police invitation is a request to come and answer questions. It is not an arrest. You can go with a lawyer, ask what the matter is about, and you do not have to sign a statement you have not understood.",
      "Police invitation na request to come answer questions. E no be arrest. You fit go with lawyer, ask wetin the matter be, and you no need sign statement wey you no understand."
    ),
    nextSteps: [
      "Check the letter for the officer's name, station, date and reason for the invitation.",
      "Take a lawyer or a trusted person with you.",
      "Do not sign any statement until you have read it and a lawyer has reviewed it.",
      "Keep the letter and note the date you received it.",
    ],
    caseBrief: {
      incidentSummary: "Received a police station invitation letter.",
      partiesInvolved: "You · Investigating police officer (see letter)",
      keyDatesOrDeadlines: "Date and time you are asked to appear: check the letter.",
      evidenceChecklist: ["Photo of the invitation letter", "Envelope or message showing how it was delivered", "Notes of any calls from the police"],
    },
  };
}

function labour(p: boolean): AnalyzeResponse {
  return {
    issueTitle: "Unpaid Wages and Possible Unlawful Dismissal",
    category: "Labour",
    urgency: "NORMAL",
    jurisdiction: "Lagos State",
    citations: [
      { act: "Nigerian Labour Act", section: "Section 7", summary: "Your employer must give you written terms of employment, including your pay and notice period." },
      { act: "Nigerian Labour Act", section: "Section 11", summary: "Your employer must give notice before ending your job. How long depends on how long you have worked." },
    ],
    explanation: pick(
      p,
      "Your employer owes you the wages you have already earned, and being told to leave does not cancel that debt. The Labour Act requires notice before a job ends, and your written terms should show your pay and notice period.",
      "Your oga dey owe you di salary wey you don work for, and say make you go no cancel am. Di Labour Act say dem must give you notice before dem end your work, and your written terms suppose show your pay and notice period."
    ),
    nextSteps: [
      "Write down each unpaid month and the amount owed.",
      "Collect your appointment letter, payslips, bank statements and chats about pay.",
      "Send a written demand for payment by email or WhatsApp and keep a copy.",
      "Ask a legal aid clinic or the Ministry of Labour office to help you recover your wages.",
    ],
    caseBrief: {
      incidentSummary: "Employer has not paid salary for about three months and has told the employee to leave.",
      partiesInvolved: "You (employee) · Your employer",
      keyDatesOrDeadlines: "Date you were last paid · Date you were told to leave",
      evidenceChecklist: ["Appointment letter or contract", "Payslips and bank statements", "Messages about unpaid salary", "Names of colleagues in the same situation"],
    },
    legalAid: [LAC, FIDA, OPD],
  };
}

export async function getMockResponse(req: AnalyzeRequest): Promise<AnalyzeResponse> {
  await wait(1100);
  const q = req.query.toLowerCase();
  const p = req.language === "pidgin";
  if (/invitation/.test(q)) return invitation(p);
  if (/police|arrest|checkpoint|lekki/.test(q)) return police(p);
  if (/salary|wage|sack|terminat|employer|oga/.test(q)) return labour(p);
  const t = tenancy(p);
  if (!req.imageBase64 && !/quit notice/.test(q)) return t;
  return {
    ...t,
    issueTitle: "7-Day Quit Notice Is Too Short for a Yearly Tenancy",
    explanation: pick(p, "I read the notice you uploaded. ", "I don read di notice wey you upload. ") + t.explanation,
  };
}

const PRESETS: Record<string, Pick<UserProfile, "fullName" | "state" | "lga">> = {
  "70123456789": { fullName: "Chinedu Okafor", state: "Lagos", lga: "Yaba" },
  "70234567891": { fullName: "Aisha Bello", state: "FCT", lga: "Garki" },
  "70345678912": { fullName: "Tonye Briggs", state: "Rivers", lga: "Obio/Akpor" },
};
const FALLBACK = [
  { fullName: "Ngozi Eze", state: "Lagos", lga: "Surulere" },
  { fullName: "Ibrahim Musa", state: "FCT", lga: "Wuse" },
  { fullName: "Amaka Nwosu", state: "Rivers", lga: "Port Harcourt" },
];

export async function verifyNinMock(nin: string): Promise<UserProfile> {
  await wait(700);
  if (!/^\d{11}$/.test(nin)) throw new Error("Enter your 11-digit vNIN.");
  const sum = nin.split("").reduce((s, d) => s + Number(d), 0);
  const base = PRESETS[nin] ?? FALLBACK[sum % FALLBACK.length];
  return { isAuthenticated: true, isAnonymous: false, maskedNin: `${nin.slice(0, 3)}****${nin.slice(-4)}`, ...base };
}