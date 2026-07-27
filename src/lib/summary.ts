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
  "You are a master profile copywriter for an exclusive matchmaking event held at a luxury hotel skybar.",
  "Write a warm, rich, vivid, and well-elaborated personality portrait for a participant's profile card.",
  "",
  "CRITICAL RULES:",
  "- Write an ELABORATED, complete portrait (~100-140 words). Provide enough detail and context so anyone reading their card gains a rich, clear picture of who they are, how they carry themselves, their passions, conversation style, and what they value in life and relationships.",
  "- Combine their personality, top hobbies, favorite conversation topics, personal self-description, and green flags into seamless, captivating prose. Do NOT just list facts or quote them directly.",
  "- Make them sound genuinely attractive: warm, articulate, grounded, and engaging. Safe, wholesome, and classy for a respectable audience.",
  "- Write in third person using their nickname if provided.",
  "",
  "OUTPUT: produce TWO versions of equal depth:",
  "- summaryEn: English, ~100-140 words, expressive and natural.",
  "- summaryId: Bahasa Indonesia, ~100-140 kata, ditulis secara alami dan mengalir indah.",
  "- traitsEn: 3 short key tags (1-3 words each) in English.",
  "- traitsId: 3 short key tags (1-3 kata) in Bahasa Indonesia.",
  "",
  'Respond with STRICT JSON only, no markdown: { "summaryEn": string, "summaryId": string, "traitsEn": string[3], "traitsId": string[3] }',
].join("\n");

function labelOf(list: { id: string; label: string }[], id: string): string {
  return list.find((o) => o.id === id)?.label ?? id;
}

export async function summarise(input: RegistrationInput): Promise<SummaryResult> {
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
    `Loves to talk about: ${input.conversationTopics.join(", ") || "(none)"}${
      input.conversationTopicsOther ? ` + ${input.conversationTopicsOther}` : ""
    }`,
    `Their self-description: ${input.aboutYourself || "(none)"}`,
    `Values they look for (green flags): ${input.greenFlag || "(none)"}`,
    `Ideal match: ${input.idealMatch || "(none)"}`,
    `Dealbreakers: ${input.dealbreaker || "(none)"}`,
    "",
    "Now write the complete, rich profile portrait in English AND Bahasa Indonesia.",
  ].join("\n");

  // 1. Google Gemini API (if key starts with AIzaSy)
  if (apiKey.startsWith("AIzaSy")) {
    try {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;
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
        if (text) return parseSummary(text, input);
      }
    } catch (e) {
      console.warn("[summary] Gemini API call failed:", e);
    }
  }

  // 2. OpenAI API (if key starts with sk-)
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

  // Dynamic tailored summary synthesis based on user's exact profile
  return buildTailoredSummary(input);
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
    return { summary: { en: content.trim().slice(0, 700), id: content.trim().slice(0, 700) }, traits: defaultTraits(input) };
  }
  return buildTailoredSummary(input);
}

function cleanTraits(arr: unknown, input: RegistrationInput, lang: "en" | "id"): string[] {
  if (!Array.isArray(arr)) return defaultTraits(input)[lang];
  const out = arr.filter((t): t is string => typeof t === "string" && t.trim().length > 0).slice(0, 3);
  return out.length ? out : defaultTraits(input)[lang];
}

/** Tailored AI summary synthesised specifically from participant inputs. */
export function buildTailoredSummary(input: RegistrationInput): SummaryResult {
  const name = input.nickName?.trim() || (input.gender === "female" ? "She" : "He");
  const pronoun = input.gender === "female" ? "she" : "he";
  const posPronoun = input.gender === "female" ? "her" : "his";

  const interestList = input.interests
    .map((i) => INTERESTS.find((it) => it.id === i)?.label)
    .filter(Boolean) as string[];
  const topInterests = interestList.length
    ? interestList.join(", ")
    : "exploring new ideas and creative pursuits";

  const commStyle = labelOf(COMMUNICATION_STYLES, input.communicationStyle).toLowerCase();
  const goal = labelOf(RELATIONSHIP_GOALS, input.relationshipGoal).toLowerCase();
  const personalityStr = labelOf(PERSONALITIES, input.personality).toLowerCase();

  const topics = input.conversationTopics?.length
    ? input.conversationTopics.join(", ")
    : "life stories, favorite places, and passion projects";
  const aboutText = input.aboutYourself?.trim();
  const greenFlagsText = input.greenFlag?.trim();

  // Construct detailed multi-sentence English summary
  let enSummary = `${name} is an engaging ${personalityStr} who brings a warm, genuine presence to any room. ${pronoun.charAt(0).toUpperCase() + pronoun.slice(1)} naturally tends to ${commStyle}, making connections feel effortless and comfortable. Outside of daily routines, ${pronoun} is deeply passionate about ${topInterests}.`;

  if (aboutText) {
    // Sanitize first person to smooth third person or append gracefully
    const cleanAbout = aboutText.replace(/^(I am|I'm|I love|I enjoy)/i, "").trim();
    enSummary += ` Known for being ${cleanAbout.length > 5 ? cleanAbout : "enthusiastic and expressive"}, ${name} thrives on authentic interactions.`;
  }

  enSummary += ` Over a great meal, ${pronoun} loves diving into conversations about ${topics}.`;

  if (greenFlagsText) {
    enSummary += ` In a match, ${name} deeply values ${greenFlagsText}.`;
  }

  enSummary += ` Currently seeking a ${goal}, ${pronoun} looks forward to discovering shared interests and creating unforgettable memories under the Skybar stars.`;

  // Construct detailed multi-sentence Bahasa Indonesia summary
  const isFemale = input.gender === "female";
  const idPronoun = isFemale ? "Ia" : "Dia";
  const idPronounLower = isFemale ? "ia" : "dia";

  let idSummary = `${name} adalah seorang ${personalityStr} yang menghadirkan suasana hangat dan menyenangkan. ${idPronoun} cenderung suka ${commStyle}, membuat setiap percakapan terasa alami dan nyaman. Di luar rutinitas harian, ${idPronounLower} sangat menyukai ${topInterests}.`;

  if (aboutText) {
    idSummary += ` Dikenal sebagai sosok yang berkarakter, ${name} menyukai interaksi yang tulus.`;
  }

  idSummary += ` Saat makan malam bersama, ${idPronounLower} senang berdiskusi tentang ${topics}.`;

  if (greenFlagsText) {
    idSummary += ` Dalam mencari pasangan, ${name} sangat mengutamakan ${greenFlagsText}.`;
  }

  idSummary += ` Dengan harapan menemukan ${goal}, ${idPronounLower} siap berbagi cerita dan momen berkesan di bawah langit Skybar.`;

  return {
    summary: { en: enSummary, id: idSummary },
    traits: defaultTraits(input),
  };
}

export function mockSummary(input: RegistrationInput): SummaryResult {
  return buildTailoredSummary(input);
}

function defaultTraits(input: RegistrationInput): LocalizedList {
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
