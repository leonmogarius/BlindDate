/**
 * Shared domain types for the registration pipeline.
 *
 * PRIVACY CONTRACT:
 *  - The public-facing ProfilePreview (browser + PDF + WhatsApp) may contain
 *    ONLY: nick name, age, gender, masked avatar, AI summary/traits, interests,
 *    personality. NEVER the full name, DOB, phone, ethnicity preferences,
 *    dealbreakers, or ideal-match text.
 *  - The full name, DOB, phone, ethnicity, match preferences, etc. live in the
 *    internal ProfileRecord (private/) and are used for staff matching + KYC.
 *  - The real photo lives in private/uploads and is served ONLY to the
 *    authenticated admin view.
 */

export type Gender = "male" | "female";

/** A value in both languages. */
export interface Localized {
  en: string;
  id: string;
}

/** A list of values in both languages. */
export interface LocalizedList {
  en: string[];
  id: string[];
}

/** Raw input collected from the registration form. */
export interface RegistrationInput {
  fullName: string;
  nickName: string;
  dob: string; // ISO yyyy-mm-dd
  gender: Gender;
  ethnicity: string; // option id
  matchEthnicity: string[]; // option ids
  communicationStyle: string; // option id
  interests: string[]; // option ids, max 5
  conversationTopics: string[]; // option ids, max 3
  conversationTopicsOther: string;
  personality: string; // option id
  relationshipGoal: string; // option id
  greenFlag: string;
  idealMatch: string;
  dealbreaker: string;
  aboutYourself: string; // 50–150 words
  phone: string; // WhatsApp
  photo: { name: string; type: string; buffer: Buffer };
  consent: boolean;
}

export interface InterestPill {
  emoji: string;
  label: string;
}

export type ProfileStatus = "completed" | "mocked" | "failed";

/** Internal record (private/profiles/<id>.json) — contains all PII. */
export interface ProfileRecord {
  id: string;
  createdAt: string;
  input: Omit<RegistrationInput, "photo"> & { photoName: string };
  age: number;
  summary: Localized;
  traits: LocalizedList;
  avatarPath: string; // public-safe
  originalPhotoPath: string; // private, KYC only
  pdfPath: string; // public-safe
  status: ProfileStatus;
  steps: { avatar: "live" | "mock"; summary: "live" | "mock"; whatsapp: "live" | "mock" };
}

/** Public-safe projection returned to the browser after registration. */
export interface ProfilePreview {
  profileId: string;
  nickName: string;
  age: number;
  gender: Gender;
  summary: Localized;
  traits: LocalizedList;
  interests: InterestPill[];
  personality: string; // option id
  avatarUrl: string;
  pdfUrl: string;
  status: ProfileStatus;
  whatsappSent: boolean;
}

/** Compute whole-year age from an ISO date string. Returns NaN if invalid. */
export function ageFromDob(dob: string, today = new Date()): number {
  const birth = new Date(dob);
  if (Number.isNaN(birth.getTime())) return NaN;
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
  return age;
}
