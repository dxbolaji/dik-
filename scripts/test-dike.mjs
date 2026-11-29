#!/usr/bin/env node
// scripts/test-dike.mjs
// Runs the Diké backend through a set of scenarios and prints PASS / FAIL.
//
// Usage (dev server must be running):
//   node scripts/test-dike.mjs
//   node scripts/test-dike.mjs --no-llm                 (skip tests that call the AI model)
//   node scripts/test-dike.mjs --image path\to\notice.jpg
//   node scripts/test-dike.mjs --url http://localhost:3001 --delay 5000
//
// Every full response is saved to test-results.json so you can read the actual answers.

import { readFileSync, writeFileSync } from "node:fs";
import { extname } from "node:path";

if (typeof fetch !== "function") {
  console.error("This script needs Node 18 or newer. Run `node -v` to check.");
  process.exit(1);
}

// ---------------------------------------------------------------- options
const args = process.argv.slice(2);
const has = (name) => args.includes(name);
const opt = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};
const BASE = opt("--url", "http://localhost:3000").replace(/\/$/, "");
const DELAY_MS = Number(opt("--delay", "3000")); // pause between model calls (free-tier rate limits)
const SKIP_LLM = has("--no-llm");
const IMAGE_PATH = opt("--image", null);

// ---------------------------------------------------------------- data
const laws = JSON.parse(readFileSync(new URL("../data/laws.json", import.meta.url), "utf8"));
const KNOWN_ACTS = new Set(
  Object.values(laws.areas).flatMap((area) => area.provisions.map((p) => p.act))
);
const CATEGORIES = ["Tenancy", "Police", "Labour", "General"];

// ---------------------------------------------------------------- reporting
let passed = 0;
let failed = 0;
let warned = 0;
const failures = [];
const saved = {};

function check(label, ok, detail = "") {
  if (ok) {
    passed++;
    console.log(`  [PASS] ${label}`);
  } else {
    failed++;
    failures.push(label);
    console.log(`  [FAIL] ${label}${detail ? `  -> ${detail}` : ""}`);
  }
}
function soft(label, ok, detail = "") {
  if (ok) {
    console.log(`  [ ok ] ${label}`);
  } else {
    warned++;
    console.log(`  [WARN] ${label}${detail ? `  -> ${detail}` : ""}`);
  }
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function post(path, body, { raw = false } = {}) {
  const started = Date.now();
  const res = await fetch(BASE + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: raw ? body : JSON.stringify(body),
  });
  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    /* leave json null */
  }
  return {
    status: res.status,
    fallback: res.headers.get("x-dike-fallback") === "1",
    json,
    text,
    seconds: ((Date.now() - started) / 1000).toFixed(1),
  };
}

// ---------------------------------------------------------------- shape check for AnalyzeResponse
function shapeProblems(r) {
  const p = [];
  const isStr = (v) => typeof v === "string" && v.trim().length > 0;
  if (!r || typeof r !== "object") return ["response is not a JSON object"];
  if (!isStr(r.issueTitle)) p.push("issueTitle missing");
  if (!CATEGORIES.includes(r.category)) p.push(`bad category: ${r.category}`);
  if (!["HIGH", "NORMAL"].includes(r.urgency)) p.push(`bad urgency: ${r.urgency}`);
  if (!isStr(r.jurisdiction)) p.push("jurisdiction missing");
  if (!isStr(r.explanation)) p.push("explanation missing");
  if (!Array.isArray(r.nextSteps) || r.nextSteps.length < 1 || !r.nextSteps.every(isStr)) p.push("nextSteps invalid");
  if (!Array.isArray(r.citations)) p.push("citations not an array");
  else {
    r.citations.forEach((c, i) => {
      if (!isStr(c.act) || !isStr(c.section) || !isStr(c.summary)) p.push(`citation ${i} incomplete`);
      else if (!KNOWN_ACTS.has(c.act)) p.push(`citation ${i} cites an Act that is not in laws.json: "${c.act}"`);
    });
  }
  const cb = r.caseBrief;
  if (!cb || !isStr(cb.incidentSummary) || !isStr(cb.partiesInvolved) || !isStr(cb.keyDatesOrDeadlines) || !Array.isArray(cb.evidenceChecklist) || cb.evidenceChecklist.length < 1)
    p.push("caseBrief incomplete");
  if (!Array.isArray(r.legalAid) || r.legalAid.length < 2 || r.legalAid.length > 3) p.push(`legalAid should have 2-3 entries, has ${r.legalAid?.length}`);
  else
    r.legalAid.forEach((o, i) => {
      if (!isStr(o.name) || !isStr(o.focus) || !isStr(o.contact) || !isStr(o.address)) p.push(`legalAid ${i} incomplete`);
    });
  return p;
}

// ---------------------------------------------------------------- scenarios for /api/analyze
const PIDGIN_WORDS = /\b(dey|don|wetin|wey|abeg|na|oga|no fit|make you|sabi)\b/i;

const SCENARIOS = [
  {
    id: "lagos-quit-notice-en",
    body: { query: "My landlord gave me a 7 day quit notice. I pay rent yearly.", language: "en", state: "Lagos" },
    category: "Tenancy",
    jurisdiction: "Lagos State",
    actIncludes: "Lagos State Tenancy Law 2011",
    firstAidIncludes: "Public Defender",
  },
  {
    id: "lagos-quit-notice-pidgin",
    body: { query: "My landlord don give me 7 days quit notice. Na yearly I dey pay rent.", language: "pidgin", state: "Lagos" },
    category: "Tenancy",
    jurisdiction: "Lagos State",
    pidgin: true,
  },
  {
    id: "fct-quit-notice",
    body: { query: "My landlord in Abuja gave me a quit notice and says I must leave next week.", language: "en", state: "FCT" },
    category: "Tenancy",
    jurisdiction: "FCT (Abuja)",
    noActMatching: /Lagos/i,
    firstAidIncludes: "FCT",
  },
  {
    id: "rivers-quit-notice",
    body: { query: "My landlord in Port Harcourt wants me out in 7 days. I pay yearly.", language: "en", state: "Rivers" },
    jurisdiction: "Rivers State",
    noActMatching: /Lagos/i,
    anyAidIncludes: "Rivers",
    softExplanation: /legal aid|lawyer|solicitor|not (cover|include|available)|no (state|specific)/i,
  },
  {
    id: "police-arrest-in-lieu",
    body: { query: "Police came to my house and arrested me because they could not find my brother. They also took my phone.", language: "en", state: "Lagos" },
    category: "Police",
    urgency: "HIGH",
    actIncludes: "Administration of Criminal Justice Act",
  },
  {
    id: "labour-unpaid-wages",
    body: { query: "My oga never pay me salary for 3 months and now he says make I go.", language: "pidgin", state: "Lagos" },
    category: "Labour",
    actIncludes: "Nigerian Labour Act",
    pidgin: true,
  },
  {
    id: "lockout-urgent",
    body: { query: "My landlord just locked me out and put my things outside.", language: "en", state: "Lagos" },
    urgency: "HIGH",
  },
  {
    id: "out-of-scope",
    body: { query: "How do I register a company in Nigeria?", language: "en", state: "Lagos" },
    category: "General",
  },
  {
    id: "no-state-given",
    body: { query: "My employer has not paid my wages for two months.", language: "en", state: "" },
    firstAidIncludes: "Public Defender", // defaults to Lagos
  },
];

async function runScenario(s) {
  console.log(`\n${s.id}`);
  const res = await post("/api/analyze", s.body);
  saved[s.id] = { status: res.status, fallback: res.fallback, response: res.json ?? res.text };
  console.log(`  (${res.seconds}s, HTTP ${res.status})`);

  check("returns HTTP 200", res.status === 200, `got ${res.status}`);
  if (res.status !== 200) return;
  check("real model answer, not the fallback", !res.fallback, "got fallback; read the reason in the `npm run dev` window");

  const r = res.json;
  const problems = shapeProblems(r);
  check("response has the right shape and only cites real Acts", problems.length === 0, problems.join("; "));
  if (!r) return;

  if (s.category) check(`category is ${s.category}`, r.category === s.category, `got ${r.category}`);
  if (s.urgency) check(`urgency is ${s.urgency}`, r.urgency === s.urgency, `got ${r.urgency}`);
  if (s.jurisdiction) check(`jurisdiction is "${s.jurisdiction}"`, r.jurisdiction === s.jurisdiction, `got "${r.jurisdiction}"`);
  if (s.actIncludes)
    check(`cites ${s.actIncludes}`, (r.citations || []).some((c) => c.act.includes(s.actIncludes)), `cited: ${(r.citations || []).map((c) => c.act).join(" | ") || "nothing"}`);
  if (s.noActMatching)
    check(`no citation matching ${s.noActMatching}`, !(r.citations || []).some((c) => s.noActMatching.test(c.act)), "cited a provision from the wrong jurisdiction");
  if (s.firstAidIncludes)
    check(`first legal aid entry mentions "${s.firstAidIncludes}"`, /./.test(r.legalAid?.[0]?.name || "") && r.legalAid[0].name.includes(s.firstAidIncludes), `got "${r.legalAid?.[0]?.name}"`);
  if (s.anyAidIncludes)
    check(`a legal aid entry mentions "${s.anyAidIncludes}"`, (r.legalAid || []).some((o) => o.name.includes(s.anyAidIncludes)), `got ${(r.legalAid || []).map((o) => o.name).join(" | ")}`);
  if (s.pidgin) soft("explanation reads like Pidgin", PIDGIN_WORDS.test(r.explanation || ""), "no common Pidgin words found; read it yourself");
  if (s.softExplanation) soft("explanation admits the gap / points to legal aid", s.softExplanation.test(r.explanation || ""), "read the explanation yourself");
}

// ---------------------------------------------------------------- main
async function main() {
  console.log(`Testing Diké backend at ${BASE}`);

  // Preflight: is the server up?
  try {
    await post("/api/verify-nin", { nin: "70123456789" });
  } catch {
    console.error(`\nCannot reach ${BASE}. Start the server with \`npm run dev\` in another window, then run this again.`);
    process.exit(1);
  }

  // ---- verify-nin
  console.log("\n== /api/verify-nin ==");
  const demos = [
    ["70123456789", "Chinedu Okafor", "Lagos", "Yaba", "701****6789"],
    ["80987654321", "Amina Bello", "FCT", "Wuse II", "809****4321"],
    ["90112233445", "Tamuno Briggs", "Rivers", "Port Harcourt", "901****3445"],
  ];
  for (const [nin, name, state, lga, masked] of demos) {
    const r = await post("/api/verify-nin", { nin });
    const j = r.json || {};
    check(
      `demo NIN ${nin} -> ${name}, ${state}`,
      r.status === 200 && j.fullName === name && j.state === state && j.lga === lga && j.maskedNin === masked && j.isAuthenticated === true && j.isAnonymous === false,
      r.text.slice(0, 150)
    );
  }
  {
    const a = await post("/api/verify-nin", { nin: "12345678901" });
    const b = await post("/api/verify-nin", { nin: "12345678901" });
    check("other valid NIN -> Lagos profile, masked, same every time", a.status === 200 && a.json?.state === "Lagos" && a.json?.maskedNin === "123****8901" && a.text === b.text, a.text.slice(0, 150));
  }
  for (const bad of ["123", "abcdefghijk", "123456789012", ""]) {
    const r = await post("/api/verify-nin", { nin: bad });
    check(`rejects invalid NIN "${bad}" with 400`, r.status === 400 && typeof r.json?.error === "string", `got ${r.status}`);
  }
  check("rejects malformed JSON with 400", (await post("/api/verify-nin", "{oops", { raw: true })).status === 400);

  // ---- analyze: validation (no model needed)
  console.log("\n== /api/analyze: input validation ==");
  check("rejects empty query with 400", (await post("/api/analyze", { query: "", language: "en", state: "Lagos" })).status === 400);
  check("rejects unsupported image type with 400", (await post("/api/analyze", { query: "x", language: "en", state: "Lagos", imageBase64: "AAAA", mimeType: "application/pdf" })).status === 400);
  check("rejects invalid base64 with 400", (await post("/api/analyze", { query: "x", language: "en", state: "Lagos", imageBase64: "not base64!!", mimeType: "image/png" })).status === 400);
  check("rejects malformed JSON with 400", (await post("/api/analyze", "{oops", { raw: true })).status === 400);

  // ---- analyze: model scenarios
  if (SKIP_LLM) {
    console.log("\n(skipping model scenarios because of --no-llm)");
  } else {
    console.log("\n== /api/analyze: model scenarios (these call the AI, so they take a while) ==");
    for (let i = 0; i < SCENARIOS.length; i++) {
      if (i > 0) await sleep(DELAY_MS);
      try {
        await runScenario(SCENARIOS[i]);
      } catch (err) {
        check(`${SCENARIOS[i].id} ran without crashing`, false, String(err));
      }
    }

    if (IMAGE_PATH) {
      await sleep(DELAY_MS);
      console.log(`\nimage-document (${IMAGE_PATH})`);
      try {
        const ext = extname(IMAGE_PATH).toLowerCase();
        const mime = { ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".gif": "image/gif" }[ext];
        if (!mime) throw new Error("Use a .jpg, .png, .webp or .gif file");
        const res = await post("/api/analyze", {
          query: "Please explain this document and tell me what to do.",
          language: "en",
          state: "Lagos",
          imageBase64: readFileSync(IMAGE_PATH).toString("base64"),
          mimeType: mime,
        });
        saved["image-document"] = { status: res.status, fallback: res.fallback, response: res.json ?? res.text };
        console.log(`  (${res.seconds}s, HTTP ${res.status})`);
        check("returns HTTP 200", res.status === 200, `got ${res.status}`);
        check("real model answer, not the fallback", !res.fallback);
        const problems = shapeProblems(res.json);
        check("response has the right shape and only cites real Acts", problems.length === 0, problems.join("; "));
        soft("case brief picked up facts from the document", res.json?.caseBrief?.incidentSummary && res.json.caseBrief.incidentSummary !== "Not yet provided", "read caseBrief in test-results.json");
      } catch (err) {
        check("image scenario ran without crashing", false, String(err.message || err));
      }
    } else {
      console.log("\n(no image test: add --image path\\to\\photo.jpg to include one)");
    }
  }

  // ---- summary
  writeFileSync("test-results.json", JSON.stringify(saved, null, 2));
  console.log("\n==============================");
  console.log(`PASSED: ${passed}   FAILED: ${failed}   WARNINGS: ${warned}`);
  if (failures.length) {
    console.log("\nFailed checks:");
    failures.forEach((f) => console.log(`  - ${f}`));
  }
  if (!SKIP_LLM) console.log("\nFull answers saved to test-results.json. Read them: WARN lines need a human eye.");
  process.exit(failed ? 1 : 0);
}

main().catch((err) => {
  console.error("Test run crashed:", err);
  process.exit(1);
});