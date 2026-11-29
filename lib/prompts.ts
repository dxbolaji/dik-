import type { LanguageMode } from "../types/dike";

type Bilingual = Record<LanguageMode, string>;

export const PROMPTS = {
  tenancy: {
    en: "My landlord gave me a 7-day quit notice even though I pay yearly rent in Yaba.",
    pidgin: "My landlord give me 7 days quit notice even though I pay yearly rent for Yaba.",
  },
  police: {
    en: "Police stopped me in Lekki, took my phone, and said they want to arrest me for my brother's offence.",
    pidgin: "Police stop me for Lekki, collect my phone, say dem wan arrest me for my brother offence.",
  },
  salary: {
    en: "My employer has not paid my salary for three months and now says I should leave.",
    pidgin: "My oga never pay me salary for three months and now im say make I go.",
  },
  checkpoint: {
    en: "What are my rights if police stop or arrest me? Cite the Nigeria Police Act 2020 and the Constitution.",
    pidgin: "Wetin be my rights if police stop me or arrest me? Use Nigeria Police Act 2020 and di Constitution.",
  },
} satisfies Record<string, Bilingual>;

export type PromptKey = keyof typeof PROMPTS;

export const SAMPLES = {
  quit: {
    name: "sample-quit-notice.jpg",
    path: "/samples/sample-quit-notice.jpg",
    label: "Sample 7-Day Quit Notice.jpg",
    query: "Please explain this Quit Notice I received and tell me if it is lawful.",
  },
  police: {
    name: "sample-police-letter.jpg",
    path: "/samples/sample-police-letter.jpg",
    label: "Sample Police Invitation.jpg",
    query: "Please explain this Police Station Invitation Letter and what my rights are.",
  },
};

export type SampleKind = keyof typeof SAMPLES;