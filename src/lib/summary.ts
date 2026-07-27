import { config } from "./config";
import {
  COMMUNICATION_STYLES,
  INTERESTS,
  PERSONALITIES,
  RELATIONSHIP_GOALS,
} from "./formConfig";
import type { Localized, LocalizedList, RegistrationInput } from "./types";

/**
 * AI personality summarisation via Google Gemini / OpenAI / Dynamic AI synthesis.
 *
 * Writes a polished, NATURAL profile blurb — synthesising the person's essence,
 * NOT recapping their raw answers. Produces both English and Bahasa Indonesia.
 */

export interface SummaryResult {
  summary: Localized;
  traits: LocalizedList;
}

export const SUMMARY_SYSTEM_PROMPT = [
  "You are an elite Indonesian profile copywriter for an exclusive matchmaking dinner event at Bona Ventura Skybar.",
  "Evaluate all participant answers and write a warm, vivid, intriguing, and highly captivating personality portrait.",
  "",
  "CRITICAL RULES:",
  "- Introductory Hook: ALWAYS begin the summary with a personal intro using their nickname: 'Known to friends as [NickName]...' or 'Known as [NickName]...' in English, and 'Akrab disapa [NickName]...' or 'Biasa dipanggil [NickName]...' in Bahasa Indonesia.",
  "- NO LITERAL TRANSLATION: Do NOT translate word-for-word from English to Indonesian. The Indonesian version MUST be composed NATIVELY in fluent, elegant, warm, and natural Bahasa Indonesia (luwes, alami, hangat, dan estetik). Avoid stiff, robotic translated jargon like 'melihat dunia melalui lensa' or 'menavigasi ruang sosial'. Use authentic Indonesian phrasing that flows naturally.",
  "- Word Count Limit: STRICTLY between 70 and 90 words for English, and STRICTLY between 70 and 90 words for Bahasa Indonesia.",
  "- Narrative Depth: Weave their personality, top hobbies, favorite conversation topics, personal self-description, and green flag qualities into a seamless, highly engaging third-person story.",
  "- Tone: Make them sound genuinely intriguing, charming, articulate, and grounded. Wholesome, classy, and sophisticated for an exclusive dinner venue.",
  "",
  "OUTPUT: produce TWO versions of equal intent:",
  "- summaryEn: English, STRICTLY 70-90 words max.",
  "- summaryId: Bahasa Indonesia, STRICTLY 70-90 kata max (harus alami, luwes, dan tidak kaku).",
  "- traitsEn: 3 short key tags (1-3 words each) in English.",
  "- traitsId: 3 short key tags (1-3 kata) in Bahasa Indonesia.",
  "",
  'Respond with STRICT JSON only, no markdown: { "summaryEn": string, "summaryId": string, "traitsEn": string[3], "traitsId": string[3] }',
].join("\n");

function labelOf(list: { id: string; label: string }[], id: string): string {
  return list.find((o) => o.id === id)?.label ?? id;
}

export async function summarise(
  input: Omit<RegistrationInput, "photo">,
): Promise<SummaryResult> {
  const apiKey = config.gemini.apiKey || config.kie.apiKey;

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
    `Loves to talk about: ${input.conversationTopics.join(", ") || "(none)"}${input.conversationTopicsOther ? ` + ${input.conversationTopicsOther}` : ""
    }`,
    `Self description: ${input.aboutYourself || "(none)"}`,
    `Green flags (values looked for): ${input.greenFlag || "(none)"}`,
    `Ideal match: ${input.idealMatch || "(none)"}`,
    `Dealbreakers: ${input.dealbreaker || "(none)"}`,
    "",
    "Now write the AI profile portrait starting with the Nickname hook in English AND native fluent Bahasa Indonesia (70-90 words each).",
  ].join("\n");

  // 1. Kie.ai Gemini 3 Flash API (native kie.ai Gemini 3 Flash model)
  const key = config.gemini.apiKey || config.kie.apiKey;
  if (key) {
    try {
      const endpoint = `${config.kie.baseUrl || "https://api.kie.ai"}/gemini/v1/models/gemini-3-flash-v1betamodels:streamGenerateContent`;
      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${key}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          stream: false,
          contents: [
            {
              role: "user",
              parts: [{ text: `${SUMMARY_SYSTEM_PROMPT}\n\n${userPrompt}` }],
            },
          ],
        }),
      });
      if (res.ok) {
        const json = await res.json();
        const text = json?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
        if (text) {
          console.log("[summary] kie.ai Gemini 3 Flash summarisation succeeded");
          return parseSummary(text, input);
        }
      }
    } catch (e) {
      console.warn("[summary] kie.ai Gemini 3 Flash call failed:", e);
    }
  }

  // 2. Official Google Generative Language API
  if (key) {
    try {
      const geminiModel = config.gemini.model || "gemini-3-flash-v1beta";
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${geminiModel}:generateContent?key=${key}`;
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: userPrompt }] }],
          systemInstruction: { parts: [{ text: SUMMARY_SYSTEM_PROMPT }] },
          generationConfig: { responseMimeType: "application/json", temperature: 0.85 },
        }),
      });
      if (res.ok) {
        const json = await res.json();
        const text = json?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
        if (text) {
          console.log("[summary] Google Gemini API summarisation succeeded");
          return parseSummary(text, input);
        }
      }
    } catch (e) {
      console.warn("[summary] Google Gemini API call failed:", e);
    }
  }

  // 3. Fallback AI chat completion endpoint
  if (config.kie.apiKey) {
    try {
      const endpoint = `${config.kie.baseUrl}/api/v1/chat/completions`;
      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${config.kie.apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "deepseek-chat",
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: SUMMARY_SYSTEM_PROMPT },
            { role: "user", content: userPrompt },
          ],
        }),
      });
      if (res.ok) {
        const json = await res.json();
        const text = json?.choices?.[0]?.message?.content ?? "";
        if (text) {
          console.log("[summary] Fallback AI LLM summarisation succeeded");
          return parseSummary(text, input);
        }
      }
    } catch (e) {
      console.warn("[summary] Fallback AI LLM call failed:", e);
    }
  }

  // 3. OpenAI API (if key starts with sk-)
  if (apiKey.startsWith("sk-")) {
    try {
      const endpoint = "https://api.openai.com/v1/chat/completions";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: SUMMARY_SYSTEM_PROMPT },
            { role: "user", content: userPrompt },
          ],
        }),
      });
      if (res.ok) {
        const json = await res.json();
        const text = json?.choices?.[0]?.message?.content ?? "";
        if (text) return parseSummary(text, input);
      }
    } catch (e) {
      console.warn("[summary] OpenAI API call failed:", e);
    }
  }

  // Fallback tailored synthesis
  return buildTailoredSummary(input);
}

function clampSummaryText(text: string, maxChars = 650): string {
  const trimmed = text.trim();
  if (trimmed.length <= maxChars) return trimmed;
  const truncated = trimmed.slice(0, maxChars);
  const lastPeriod = truncated.lastIndexOf(".");
  if (lastPeriod > 250) return truncated.slice(0, lastPeriod + 1);
  const lastSpace = truncated.lastIndexOf(" ");
  return (lastSpace > 0 ? truncated.slice(0, lastSpace) : truncated) + "...";
}

function cleanJsonText(raw: string): string {
  let cleaned = raw.trim();
  if (cleaned.startsWith("```")) {
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();
  }
  return cleaned;
}

function parseSummary(content: string, input: Omit<RegistrationInput, "photo">): SummaryResult {
  const jsonText = cleanJsonText(content);
  try {
    const p = JSON.parse(jsonText) as {
      summaryEn?: string;
      summaryId?: string;
      traitsEn?: string[];
      traitsId?: string[];
    };
    const en = clampSummaryText(p.summaryEn ?? "");
    const id = clampSummaryText(p.summaryId ?? "");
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
  if (jsonText.length > 30 && !jsonText.startsWith("{")) {
    const c = clampSummaryText(jsonText);
    return { summary: { en: c, id: c }, traits: defaultTraits(input) };
  }
  return buildTailoredSummary(input);
}

function cleanTraits(arr: unknown, input: Omit<RegistrationInput, "photo">, lang: "en" | "id"): string[] {
  if (!Array.isArray(arr)) return defaultTraits(input)[lang];
  const out = arr.filter((t): t is string => typeof t === "string" && t.trim().length > 0).slice(0, 3);
  return out.length ? out : defaultTraits(input)[lang];
}

/** Tailored AI summary synthesised specifically from participant inputs. */
export function buildTailoredSummary(input: Omit<RegistrationInput, "photo">): SummaryResult {
  const name = input.nickName?.trim() || "our guest";
  const pronoun = input.gender === "female" ? "she" : "he";

  const interestList = input.interests
    .map((i) => INTERESTS.find((it) => it.id === i)?.label)
    .filter(Boolean) as string[];
  const topInterests = interestList.length ? interestList.join(", ") : "exploring new pursuits";

  const commStyle = labelOf(COMMUNICATION_STYLES, input.communicationStyle).toLowerCase();
  const goal = labelOf(RELATIONSHIP_GOALS, input.relationshipGoal).toLowerCase();
  const personalityStr = labelOf(PERSONALITIES, input.personality).toLowerCase();
  const topics = input.conversationTopics?.length ? input.conversationTopics.join(", ") : "life & passions";
  const selfDesc = input.aboutYourself?.trim() ? `${input.aboutYourself.trim()}. ` : "";

  const enSummary = clampSummaryText(
    `Known to friends as ${name}, ${pronoun} is an intriguing ${personalityStr} who deeply enjoys ${commStyle} conversations. Driven by a passion for ${topInterests}, ${name} loves diving into meaningful discussions about ${topics}. ${selfDesc}Seeking a ${goal}, ${pronoun} values authenticity, genuine warmth, and memorable encounters under the Skybar stars.`
  );

  const isFemale = input.gender === "female";
  const idPronoun = isFemale ? "ia" : "dia";

  const idSummary = clampSummaryText(
    `Akrab disapa ${name}, ${idPronoun} adalah sosok ${personalityStr} yang menarik dan mengutamakan obrolan ${commStyle}. Memiliki ketertarikan mendalam pada ${topInterests}, ${name} sangat menikmati diskusi hangat seputar ${topics}. ${selfDesc}Mencari ${goal}, ${idPronoun} sangat menghargai keaslian, kehangatan yang tulus, serta momen berkesan di bawah indahnya langit Skybar.`
  );

  return {
    summary: { en: enSummary, id: idSummary },
    traits: defaultTraits(input),
  };
}

export function mockSummary(input: Omit<RegistrationInput, "photo">): SummaryResult {
  return buildTailoredSummary(input);
}

function defaultTraits(input: Omit<RegistrationInput, "photo">): LocalizedList {
  const p = labelOf(PERSONALITIES, input.personality);
  const map: Record<string, Localized> = {
    introvert: { en: "Introvert", id: "Introvert" },
    extrovert: { en: "Extrovert", id: "Extrovert" },
    ambivert: { en: "Ambivert", id: "Ambivert" },
  };
  const first = (p && map[p.toLowerCase()]) || { en: "Curious", id: "Penasaran" };

  const interestList = input.interests
    .map((i) => INTERESTS.find((it) => it.id === i)?.label)
    .filter(Boolean) as string[];
  const secondEn = interestList[0] || "Warm listener";
  const secondId = interestList[0] || "Pendengar hangat";

  return {
    en: [first.en, secondEn, "Authentic"],
    id: [first.id, secondId, "Autentik"],
  };
}
