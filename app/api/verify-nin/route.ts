// app/api/verify-nin/route.ts
// POST /api/verify-nin  ->  UserProfile
//
// DEMO ONLY. This does not call NIMC. Never wire real NINs into this mock,
// and never log the NIN.

import { NextResponse } from "next/server";
import type { UserProfile, VerifyNinRequest } from "../../../types/dike";

export const runtime = "nodejs";

type Identity = Pick<UserProfile, "fullName" | "state" | "lga">;

const DEMO_PROFILES: Record<string, Identity> = {
  "70123456789": { fullName: "Chinedu Okafor", state: "Lagos", lga: "Yaba" },
  "80987654321": { fullName: "Amina Bello", state: "FCT", lga: "Wuse II" },
  "90112233445": { fullName: "Tamuno Briggs", state: "Rivers", lga: "Port Harcourt" },
};

const FIRST_NAMES = [
  "Adebayo", "Folake", "Tunde", "Ngozi", "Emeka", "Bukola", "Segun", "Chiamaka",
  "Ibrahim", "Yetunde", "Kehinde", "Ifeanyi", "Olamide", "Funmilayo", "Damilola", "Uche",
];
const LAST_NAMES = [
  "Adeyemi", "Ogunleye", "Balogun", "Nwosu", "Eze", "Akinola", "Fashola", "Onyeama",
  "Salami", "Adewale", "Olatunji", "Okonkwo", "Lawal", "Ojo", "Bakare", "Ibekwe",
];
const LAGOS_LGAS = [
  "Surulere", "Ikeja", "Alimosho", "Eti-Osa", "Kosofe", "Mushin",
  "Ikorodu", "Agege", "Ajeromi-Ifelodun", "Lagos Mainland",
];

/** Small deterministic hash so the same NIN always yields the same demo profile. */
function hash(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

function generateLagosProfile(nin: string): Identity {
  const h = hash(nin);
  return {
    fullName: `${FIRST_NAMES[h % FIRST_NAMES.length]} ${LAST_NAMES[(h >>> 8) % LAST_NAMES.length]}`,
    state: "Lagos",
    lga: LAGOS_LGAS[(h >>> 16) % LAGOS_LGAS.length],
  };
}

function maskNin(nin: string): string {
  return `${nin.slice(0, 3)}****${nin.slice(-4)}`; // "701****6789"
}

export async function POST(req: Request) {
  let body: Partial<VerifyNinRequest> | null;
  try {
    body = (await req.json()) as Partial<VerifyNinRequest> | null;
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  const nin = typeof body?.nin === "string" ? body.nin.replace(/\s/g, "") : "";
  if (!/^\d{11}$/.test(nin)) {
    return NextResponse.json({ error: "Enter your 11-digit vNIN." }, { status: 400 });
  }

  const identity = DEMO_PROFILES[nin] ?? generateLagosProfile(nin);
  const profile: UserProfile = {
    isAuthenticated: true,
    isAnonymous: false,
    maskedNin: maskNin(nin),
    ...identity,
  };

  return NextResponse.json(profile, { headers: { "Cache-Control": "no-store" } });
}