import { config } from "./config";
import {
  COMMUNICATION_STYLES,
  INTERESTS,
  PERSONALITIES,
  RELATIONSHIP_GOALS,
} from "./formConfig";
import type { Localized, LocalizedList, RegistrationInput } from "./types";

/**
 * AI personality summarisation via Gemini 3 Flash (through kie.ai).
 *
 * Writes a polished, NATURAL profile blurb — synthesising the person's essence,
 * NOT recapping their raw answers. Produces both English and Bahasa Indonesia,
 * each written natively (not literal translations).
 *
 * Endpoint: POST {baseUrl}/gemini/v1/models/<model>:streamGenerateContent
 *   headers: X-Goog-Api-Key (+ Bearer for compat), Content-Type json
 *   body:    { contents, systemInstruction, generationConfig, stream:false }
 *   resp:    { candidates:[{ content:{ parts:[{ text }] } }] }
 */

export interface SummaryResult {
  summary: Localized;
  traits: LocalizedList;
}

export const SUMMARY_SYSTEM_PROMPT = [
  "You are a professional copywriter for a curated, wholesome singles-meetup held at a luxury hotel skybar.",
  "Write a warm, vivid, natural-sounding personality blurb for one participant's profile card.",
  "",
  "CRITICAL RULES:",
  "- Write FRESH prose that captures the person's essence and appeal. NEVER quote, paraphrase back, or recap their raw typed answers. The reader should feel the person's vibe — not read a list of facts they submitted.",
  "- Make them sound genuinely attractive: warm, interesting, easy to be around. No exaggeration, no empty flattery, nothing suggestive. Safe for a conservative audience.",
  "- Third person. You MAY use their nickname if one is given.",
  "- Draw on their personality, interests, communication style, relationship goal, and what they value — but re-express it as your own engaging writing.",
  "",
  "OUTPUT: produce TWO versions of equal intent and length:",
  "- summaryEn: English, ~60-80 words, natural and idiomatic.",
  "- summaryId: Bahasa Indonesia, ~60-80 kata, ditulis secara natural dan idiomatik (BUAN terjemahan harfiah — tulis ulang secara native).",
  "- traitsEn: 3 short tags (1-3 words each) in English.",
  "- traitsId: 3 short tags (1-3 kata) in Bahasa Indonesia.",
  "",
  'Respond with STRICT JSON only, no markdown: { "summaryEn": string, "summaryId": string, "traitsEn": string[3], "traitsId": string[3] }',
].join("\n");

interface GeminiPart {
  text?: string;
}
interface GeminiCandidate {
  content?: { parts?: GeminiPart[] };
}

function labelOf(list: { id: string; label: string }[], id: string): string {
  return list.find((o) => o.id === id)?.label ?? id;
}

export async function summarise(input: RegistrationInput): Promise<SummaryResult> {
  const interestLabels = input.interests
    .map((id) => INTERESTS.find((i) => i.id === id)?.label)
    .filter((l): l is string => Boolean(l));

  const userPrompt = [
    `Nickname: ${input.nickName || "(none given)"}`,
    `Gender: ${input.gender}`,
    `Personality: ${labelOf(PERSONALITIES, input.personality)}`,
    `Communication style: ${labelOf(COMMUNICATION_STYLES, input.communicationStyle)}`,
    `Relationship goal: ${labelOf(RELATIONSHIP_GOALS, input.relationshipGoal)}`,
    `Top interests: ${interestLabels.join(", ") || "(none)"}`,
    `Loves to talk about: ${input.conversationTopics.join(", ") || "(none)"}${
      input.conversationTopicsOther ? ` + ${input.conversationTopicsOther}` : ""
    }`,
    `Their self-description (for your understanding only — do NOT quote or recap): ${input.aboutYourself}`,
    `Values they look for (green flags): ${input.greenFlag || "(none)"}`,
    `Ideal match: ${input.idealMatch || "(none)"}`,
    `Dealbreakers: ${input.dealbreaker || "(none)"}`,
    "",
    "Now write the profile blurb in English AND Bahasa Indonesia, as fresh prose (not a recap).",
  ].join("\n");

  const endpoint = `${config.gemini.baseUrl}/gemini/v1/models/${config.gemini.model}:streamGenerateContent`;

  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      "X-Goog-Api-Key": config.gemini.apiKey,
      Authorization: `Bearer ${config.gemini.apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      contents: [{ role: "user", parts: [{ text: userPrompt }] }],
      systemInstruction: { parts: [{ text: SUMMARY_SYSTEM_PROMPT }] },
      generationConfig: { responseMimeType: "application/json", temperature: 0.85 },
      stream: false,
    }),
  });

  if (!res.ok) {
    throw new Error(`Gemini summarise failed (${res.status}): ${await res.text()}`);
  }

  const json = (await res.json()) as GeminiCandidate | GeminiCandidate[];
  const content = extractText(json);
  return parseSummary(content, input);
}

function extractText(json: GeminiCandidate | GeminiCandidate[]): string {
  const nodes = Array.isArray(json) ? json : [json];
  for (const node of nodes) {
    const parts = node?.content?.parts;
    if (!Array.isArray(parts)) continue;
    const text = parts.map((p) => p?.text ?? "").join("");
    if (text.trim().length > 0) return text;
  }
  return "";
}

function parseSummary(content: string, input: RegistrationInput): SummaryResult {
  try {
    const p = JSON.parse(content) as {
      summaryEn?: string;
      summaryId?: string;
      traitsEn?: string[];
      traitsId?: string[];
    };
    const en = (p.summaryEn ?? "").trim();
    const id = (p.summaryId ?? "").trim();
    if (en || id) {
      return {
        summary: { en: en || id, id: id || en },
        traits: {
          en: cleanTraits(p.traitsEn, input, "en"),
          id: cleanTraits(p.traitsId, input, "id"),
        },
      };
    }
  } catch {
    /* fall through */
  }
  if (content.trim().length > 30 && !content.trim().startsWith("{")) {
    // Model returned plain prose — use it as English, generate a minimal ID.
    return { summary: { en: content.trim().slice(0, 700), id: content.trim().slice(0, 700) }, traits: defaultTraits(input) };
  }
  return mockSummary(input);
}

function cleanTraits(arr: unknown, input: RegistrationInput, lang: "en" | "id"): string[] {
  if (!Array.isArray(arr)) return defaultTraits(input)[lang];
  const out = arr.filter((t): t is string => typeof t === "string" && t.trim().length > 0).slice(0, 3);
  return out.length ? out : defaultTraits(input)[lang];
}

/** Template-based fallback used when no LLM key / on failure. NEVER quotes raw answers. */
export function mockSummary(input: RegistrationInput): SummaryResult {
  const who = input.nickName || (input.gender === "female" ? "She" : "He");
  const whoId = input.nickName || (input.gender === "female" ? "Dia" : "Dia");
  const traits = defaultTraits(input);
  return {
    summary: {
      en: `${who} brings a calm, easy energy — curious about people, quick to laugh, and genuinely at home in good conversation. Comfortable being themselves and open to wherever a new connection might lead.`,
      id: `${whoId} membawa energi yang tenang dan nyaman — penasaran pada orang lain, mudah tertawa, dan betah dalam obrolan yang hangat. Nyaman menjadi diri sendiri dan terbuka pada kemana pun pertemuan baru ini berarah.`,
    },
    traits,
  };
}

function defaultTraits(input: RegistrationInput): LocalizedList {
  const p = labelOf(PERSONALITIES, input.personality);
  const map: Record<string, Localized> = {
    Introvert: { en: "Introvert", id: "Introvert" },
    Extrovert: { en: "Extrovert", id: "Extrovert" },
    Ambivert: { en: "Ambivert", id: "Ambivert" },
  };
  const first = (p && map[p]) || { en: "Curious", id: "Penasaran" };
  return {
    en: [first.en, "Warm listener", "Easy laugh"],
    id: [first.id, "Pendengar yang hangat", "Mudah tertawa"],
  };
}
