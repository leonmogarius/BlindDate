import { runPipeline } from "@/lib/pipeline";
import {
  COMMUNICATION_STYLES,
  CONVERSATION_TOPICS,
  ETHNICITIES,
  GENDERS,
  INTERESTS,
  PERSONALITIES,
  RELATIONSHIP_GOALS,
  MAX_INTERESTS,
  MAX_PHOTO_MB,
  MAX_TOPICS,
  ABOUT_MIN_WORDS,
  ABOUT_MAX_WORDS,
  AGE_MIN,
  AGE_MAX,
} from "@/lib/formConfig";
import { ageFromDob } from "@/lib/types";
import type { Gender, RegistrationInput } from "@/lib/types";

/**
 * POST /api/register — accepts multipart/form-data with the full registration
 * form. Field names mirror src/lib/formConfig.ts option ids. Returns the
 * PUBLIC-SAFE preview (no full name, DOB, phone, or ethnicity prefs).
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

const ids = (list: { id: string }[]) => new Set(list.map((o) => o.id));

function fail(status: number, error: string) {
  return Response.json({ ok: false, error }, { status });
}

function asStrings(values: FormDataEntryValue[]): string[] {
  return values.filter((v): v is string => typeof v === "string");
}

function countWords(s: string): number {
  return s.trim().split(/\s+/).filter(Boolean).length;
}

export async function POST(request: Request) {
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return fail(400, "Could not read your submission. Please try again.");
  }

  const fullName = String(form.get("fullName") ?? "").trim();
  const nickName = String(form.get("nickName") ?? "").trim();
  const dob = String(form.get("dob") ?? "").trim();
  const gender = String(form.get("gender") ?? "").trim() as Gender;
  const ethnicity = String(form.get("ethnicity") ?? "").trim();
  const matchEthnicity = asStrings(form.getAll("matchEthnicity"));
  const communicationStyle = String(form.get("communicationStyle") ?? "").trim();
  const interests = asStrings(form.getAll("interests"));
  const conversationTopics = asStrings(form.getAll("conversationTopics"));
  const conversationTopicsOther = String(form.get("conversationTopicsOther") ?? "").trim();
  const personality = String(form.get("personality") ?? "").trim();
  const relationshipGoal = String(form.get("relationshipGoal") ?? "").trim();
  const greenFlag = String(form.get("greenFlag") ?? "").trim();
  const idealMatch = String(form.get("idealMatch") ?? "").trim();
  const dealbreaker = String(form.get("dealbreaker") ?? "").trim();
  const aboutYourself = String(form.get("aboutYourself") ?? "").trim();
  let phoneRaw = String(form.get("phone") ?? "").trim();
  let digits = phoneRaw.replace(/[^\d]/g, "");
  if (digits.startsWith("0")) {
    digits = "62" + digits.slice(1);
  }
  const phone = digits;
  const photo = form.get("photo");
  const consentRaw = String(form.get("consent") ?? "").toLowerCase();
  const consent = consentRaw === "true" || consentRaw === "on" || consentRaw === "1";

  // ── Validation ────────────────────────────────────────────────────────────
  if (!consent) return fail(400, "Please agree to the privacy & consent statement to continue.");
  if (!fullName) return fail(400, "Please enter your full name.");
  if (phone.length < 8)
    return fail(400, "Please enter a valid WhatsApp number.");

  const age = ageFromDob(dob);
  if (Number.isNaN(age)) return fail(400, "Please enter a valid date of birth.");
  if (age < AGE_MIN || age > AGE_MAX)
    return fail(400, `This evening is for guests aged ${AGE_MIN}–${AGE_MAX}.`);

  if (!ids(GENDERS).has(gender)) return fail(400, "Please select your gender.");
  if (!ids(ETHNICITIES).has(ethnicity)) return fail(400, "Please select your ethnicity.");
  if (matchEthnicity.some((e) => !ids(ETHNICITIES).has(e)))
    return fail(400, "Invalid preferred match ethnicity.");
  if (!ids(COMMUNICATION_STYLES).has(communicationStyle))
    return fail(400, "Please choose how you usually communicate.");
  if (!ids(PERSONALITIES).has(personality)) return fail(400, "Please choose your personality.");
  if (!ids(RELATIONSHIP_GOALS).has(relationshipGoal))
    return fail(400, "Please choose your relationship goal.");

  if (interests.some((i) => !ids(INTERESTS).has(i)))
    return fail(400, "Invalid interest selected.");
  if (interests.length > MAX_INTERESTS)
    return fail(400, `Please choose at most ${MAX_INTERESTS} interests.`);
  if (conversationTopics.some((t) => !ids(CONVERSATION_TOPICS).has(t)))
    return fail(400, "Invalid conversation topic selected.");
  if (conversationTopics.length > MAX_TOPICS)
    return fail(400, `Please choose at most ${MAX_TOPICS} conversation topics.`);

  const aboutWords = countWords(aboutYourself);
  if (aboutWords < ABOUT_MIN_WORDS || aboutWords > ABOUT_MAX_WORDS)
    return fail(400, `“About yourself” should be ${ABOUT_MIN_WORDS}–${ABOUT_MAX_WORDS} words.`);

  if (!(photo instanceof File) || photo.size === 0)
    return fail(400, "Please upload your favourite selfie.");
  if (photo.size > MAX_PHOTO_MB * 1024 * 1024)
    return fail(400, `That photo is too large — please use one under ${MAX_PHOTO_MB}MB.`);

  // ── Build input & run ─────────────────────────────────────────────────────
  const buffer = Buffer.from(await photo.arrayBuffer());
  const input: RegistrationInput = {
    fullName,
    nickName,
    dob,
    gender,
    ethnicity,
    matchEthnicity,
    communicationStyle,
    interests,
    conversationTopics,
    conversationTopicsOther,
    personality,
    relationshipGoal,
    greenFlag,
    idealMatch,
    dealbreaker,
    aboutYourself,
    phone,
    photo: { name: photo.name, type: photo.type || "image/jpeg", buffer },
    consent,
  };

  try {
    const { preview } = await runPipeline(input);
    return Response.json({ ok: true, ...preview });
  } catch (err) {
    console.error("[register] pipeline failed:", err);
    return fail(
      500,
      "Something went wrong while curating your profile. Please try again in a moment.",
    );
  }
}
