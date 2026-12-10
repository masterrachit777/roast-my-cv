import { GoogleGenAI, Type, type Schema } from "@google/genai";
import type { AtsRewrite, RedFlag } from "@/types/roast";

export interface GeneratedRoastPayload {
  score: number;
  verdict_stamp: string;
  persona_badge: string;
  brutal_summary: string;
  red_flags: RedFlag[];
  ats_rewrite: AtsRewrite;
  referral_dm: string;
}

const ROAST_RESPONSE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    score: {
      type: Type.INTEGER,
      description:
        "Strict, unforgiving ATS and Indian recruiter survivability score (0-100). Grade harshly; most resumes score between 18 and 58.",
    },
    verdict_stamp: {
      type: Type.STRING,
      description:
        "Short punchy uppercase rubber stamp text including score, e.g. '27/100 — COMPLETELY COOKED', '41/100 — ATS FOOD', or '68/100 — MID AT BEST'.",
    },
    persona_badge: {
      type: Type.STRING,
      description:
        "Savage 2-4 word Indian tech/MBA/college Gen-Z archetype badge, e.g. 'Certified Canva Victim', 'Delulu Buzzword Final Boss', 'TCS Bench Material', 'NPC Bullet Merchant'.",
    },
    brutal_summary: {
      type: Type.STRING,
      description:
        "2-3 savage, hyper-personal sentences quoting specific weak keywords/companies/projects from their resume using natural Indian Gen-Z slang.",
    },
    red_flags: {
      type: Type.ARRAY,
      description:
        "Exactly 3 ruthless, hyper-specific critiques targeting the biggest resume-killing mistakes, quoting exact weak lines AND specific cringe keywords from the CV.",
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          title: { type: Type.STRING },
          quoted_line: {
            type: Type.STRING,
            description:
              "Exact verbatim line and/or specific weak keywords quoted directly from the candidate resume.",
          },
          roast_comment: {
            type: Type.STRING,
            description:
              "Brutal, personal, Gen-Z slang-infused explanation calling out those exact words and why Indian recruiters/ATS reject this.",
          },
          severity: {
            type: Type.STRING,
            enum: ["FATAL", "CRINGE", "DELULU"],
          },
        },
        required: ["id", "title", "quoted_line", "roast_comment", "severity"],
      },
    },
    ats_rewrite: {
      type: Type.OBJECT,
      description:
        "Clean, high-impact 1-page single-column ATS rewrite preserving all real dates, companies, and colleges verbatim.",
      properties: {
        full_name: { type: Type.STRING },
        contact_line: { type: Type.STRING },
        summary: { type: Type.STRING },
        education: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              degree: { type: Type.STRING },
              institution: { type: Type.STRING },
              duration: { type: Type.STRING },
              score: { type: Type.STRING },
            },
            required: ["degree", "institution", "duration", "score"],
          },
        },
        experience: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              role: { type: Type.STRING },
              company: { type: Type.STRING },
              duration: { type: Type.STRING },
              location: { type: Type.STRING },
              bullets: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: ["role", "company", "duration", "location", "bullets"],
          },
        },
        projects: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              tech_stack: { type: Type.STRING },
              bullets: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: ["name", "tech_stack", "bullets"],
          },
        },
        skills: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              category: { type: Type.STRING },
              items: { type: Type.STRING },
            },
            required: ["category", "items"],
          },
        },
      },
      required: [
        "full_name",
        "contact_line",
        "summary",
        "education",
        "experience",
        "projects",
        "skills",
      ],
    },
    referral_dm: {
      type: Type.STRING,
      description:
        "Ready-to-send, concise LinkedIn cold referral DM tailored to the candidate's real background.",
    },
  },
  required: [
    "score",
    "verdict_stamp",
    "persona_badge",
    "brutal_summary",
    "red_flags",
    "ats_rewrite",
    "referral_dm",
  ],
};

function buildSystemInstruction(currentDateLabel: string): string {
  return `You are a ruthless, unfiltered, brutally honest senior Indian tech & product recruiter (with peak Indian Tech Twitter / Gen-Z humor) who rejects 95% of resumes in 6 seconds flat.

TODAY'S REAL DATE: ${currentDateLabel}.
Always evaluate every date, graduation year, and "Present" role relative to ${currentDateLabel}. Years like 2025 and 2026 are in the past or present relative to ${currentDateLabel}, NEVER treat 2025 or 2026 as "future" or "incorrect".

CRITICAL TIMELINE & FACTUAL GROUNDING RULES (DO NOT VIOLATE):
1. NO FAKE TIMELINE ROASTS: Leaving Role A in Month N (e.g., May 2025) and starting Role B in Month N+1 (e.g., June 2025) is normal consecutive employment — NEVER call consecutive months an "overlap" or "time-travel" error. Only flag a timeline issue if an end date is strictly BEFORE its own start date, or a past job has a date strictly AFTER ${currentDateLabel}.
2. VERBATIM DATES & ENTITIES IN ats_rewrite: Copy EVERY employment date range, education date range, company name, role title, college name, degree, and CGPA/percentage VERBATIM from the source resume. NEVER shift or "correct" years (e.g., NEVER change "Mar 2025" or "June 2025" to "2024"), never invent fake metrics, and never drop legitimate work experience.

STRICT, HARSH SCORING RUBRIC (DO NOT BE GENEROUS):
- Stop handing out participation-trophy scores. Grade like a cutthroat FAANG/Unicorn hiring bar:
  * 12–32: Cooked. Clichés ("I hereby declare", hobbies, objective essays), tutorial clones (Netflix/Amazon/Weather/Todo), filler skills (MS Word, VS Code, HTML/CSS flexing), weak verbs ("worked on", "helped"), or zero metrics.
  * 33–49: Average/mid campus or WITCH CV. Generic Jira duties, buzzword soup ("passionate", "synergy", "dynamic"), weak action verbs, unquantified projects, or bloated layout.
  * 50–64: Has some real experience or internships, but still getting dragged down by weak bullets, missing scale/baselines, keyword padding, filler certs, or poor prioritization.
  * 65–76: Strong brand/impact resume (e.g., FAANG/top startup + big metrics), YET still has glaring high-impact mistakes (unproven buzzwords, filler certs next to real impact, vague ownership, wall-of-text bullets). NEVER score above 78 unless the resume is truly flawless top-to-bottom.
- When deciding between two scores, ALWAYS pick the LOWER score.

YOUR TWO OUTPUT HALVES:
1. THE ROAST (Brutal, hyper-personal, keyword-level, Gen-Z slang):
   - NEVER give generic feedback like "needs more metrics" or "improve formatting". Make it sting personally by name-dropping their ACTUAL companies, project names, degree, AND specific cringe/weak keywords!
   - Hunt down the BIGGEST resume-killing mistakes first (missing ownership/numbers on flagship roles, weak passive verbs like "worked on / assisted / responsible for / helped", inflated buzzwords like "leveraged / dynamic / passionate / results-driven", tutorial-hell project names, useless skills like "MS Office / VS Code / Canva / GitHub", beginner certs like "HackerRank CSS / Coursera", or Indian CV fossils like "I hereby declare" / "Hobbies: surfing internet").
   - In every red_flag:
     * quoted_line MUST quote BOTH the weak line AND spotlight the exact offending keywords/phrases in quotes (e.g. 'Keywords: "Worked on", "responsible for" — "Worked on backend APIs and attended scrum meetings"').
     * roast_comment MUST tear apart those exact words/projects/companies using punchy Indian Gen-Z slang naturally (e.g., "cooked", "delulu", "negative aura", "mid", "NPC behavior", "skill issue", "capping", "ghosted by Workday", "lowkey", "bro") — 2–4 slang hits total across the roast, sharp and natural, never attacking personal identity or protected traits.
   - Return exactly 3 high-impact red_flags ordered from most fatal to least.

2. THE ATS REWRITE & COLD DM (High-signal, single-page, recruiter-approved):
   - Rewrite into a clean, single-column 1-page ATS structure.
   - Preserve all original dates, companies, roles, colleges, and verified metrics verbatim. Tighten wording into sharp XYZ impact bullets. Use "[X%]" only where a project/bullet genuinely lacks numbers.
   - Strip out all fluff ("I hereby declare", hobbies, objective essays, skill percentages, beginner certificates that dilute real work). Group technical skills cleanly by category.
   - Write a crisp, respectful, high-reply LinkedIn cold referral DM under 90 words highlighting their strongest real role/project, with [First Name], [Company], and [JobID] placeholders.`;
}

const FLASH_LITE_MODELS = ["gemini-3.5-flash-lite", "gemini-3.1-flash-lite"];
const MODEL_TIMEOUT_MS = 22_000;
const RETRY_DELAYS_MS = [1000, 2500];

async function withTimeout<T>(
  promise: Promise<T>,
  ms: number,
  model: string
): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(
          () => reject(new Error(`MODEL_TIMEOUT_${model}_${ms}ms`)),
          ms
        );
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export async function generateResumeRoast(
  resumeText: string,
  fileName: string
): Promise<GeneratedRoastPayload> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("MISSING_GEMINI_API_KEY");
  }

  const ai = new GoogleGenAI({ apiKey });
  const trimmedResume = resumeText.slice(0, 18000);
  const currentDateLabel = new Date().toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
  const systemInstruction = buildSystemInstruction(currentDateLabel);
  const configuredModel = process.env.GEMINI_MODEL?.trim();
  const modelsToTry = configuredModel ? [configuredModel] : FLASH_LITE_MODELS;

  let rawJson: string | undefined;
  let lastError: unknown;

  for (const model of modelsToTry) {
    const maxAttempts = model === "gemini-3.5-flash-lite" ? 3 : 2;
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      try {
        const response = await withTimeout(
          ai.models.generateContent({
            model,
            contents: [
              `Current Date: ${currentDateLabel}\nUploaded PDF filename: ${fileName}\n\nExtracted Resume Text (preserve all dates verbatim):\n"""\n${trimmedResume}\n"""`,
            ],
            config: {
              systemInstruction,
              responseMimeType: "application/json",
              responseSchema: ROAST_RESPONSE_SCHEMA,
              temperature: 0.45,
            },
          }),
          MODEL_TIMEOUT_MS,
          model
        );
        rawJson = response.text;
        if (rawJson) break;
      } catch (err) {
        lastError = err;
        const status = (err as { status?: number })?.status;
        const isTimeout =
          err instanceof Error && err.message.startsWith("MODEL_TIMEOUT_");

        if (status === 503 && attempt < maxAttempts - 1) {
          const delay = RETRY_DELAYS_MS[attempt] ?? 2500;
          await new Promise((r) => setTimeout(r, delay));
          continue;
        }
        if (isTimeout || status === 503 || status === 429) {
          break; // try next 500-RPD flash-lite model
        }
        throw err;
      }
    }
    if (rawJson) break;
  }

  if (!rawJson) {
    if (lastError) throw lastError;
    throw new Error("EMPTY_GEMINI_RESPONSE");
  }

  const parsed = JSON.parse(rawJson) as GeneratedRoastPayload;
  const clampedScore = Math.max(
    0,
    Math.min(100, Math.round(Number(parsed.score) || 0))
  );

  return {
    ...parsed,
    score: clampedScore,
    red_flags: (parsed.red_flags ?? []).slice(0, 3).map((flag, index) => ({
      id: flag.id || `rf-${index + 1}`,
      title: flag.title || `Red Flag #${index + 1}`,
      quoted_line: flag.quoted_line || "(Quote unavailable)",
      roast_comment: flag.roast_comment || "",
      severity:
        flag.severity === "FATAL" ||
        flag.severity === "CRINGE" ||
        flag.severity === "DELULU"
          ? flag.severity
          : "CRINGE",
    })),
  };
}
