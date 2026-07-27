"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ABOUT_MAX_WORDS,
  ABOUT_MIN_WORDS,
  AGE_MAX,
  AGE_MIN,
  COMMUNICATION_STYLES,
  CONVERSATION_TOPICS,
  ETHNICITIES,
  GENDERS,
  INTERESTS,
  MAX_INTERESTS,
  MAX_PHOTO_MB,
  MAX_TOPICS,
  PERSONALITIES,
  RELATIONSHIP_GOALS,
} from "@/lib/formConfig";
import type { Option } from "@/lib/formConfig";
import { ageFromDob } from "@/lib/types";
import type { Gender, LocalizedList, ProfilePreview } from "@/lib/types";
import { useLang } from "@/components/LanguageProvider";
import type { Lang } from "@/components/LanguageProvider";
import { LanguageToggle } from "@/components/LanguageToggle";

/* ================================================================== */
/*  Constants & helpers                                               */
/* ================================================================== */

const TOTAL_STEPS = 6;
const MAX_PHOTO_BYTES = MAX_PHOTO_MB * 1024 * 1024;

/** A small dictionary record keyed by language. */
type Dict = Record<Lang, string>;

/** Loading status lines rotated while the profile is being crafted. */
const LOADING_LINES: Dict[] = [
  { en: "Masking your photo…", id: "Menyamarkan fotomu…" },
  { en: "Sketching your avatar…", id: "Menggambar avatarmu…" },
  { en: "Reading your answers…", id: "Membaca jawabanmu…" },
  { en: "Writing your summary…", id: "Menulis deskripsimu…" },
  { en: "Choosing your traits…", id: "Memilih ciri-cirimu…" },
  { en: "Preparing your profile card…", id: "Menyiapkan kartu profilmu…" },
  { en: "Sending to WhatsApp…", id: "Mengirim ke WhatsApp…" },
];

/**
 * Bilingual labels for the option ids in `formConfig`. We can't edit
 * `src/lib/formConfig`, so these translation maps let us render every
 * selectable option in the active language while still posting the same
 * option `id` to the API.
 */
const LABEL_GENDER: Record<string, Dict> = {
  male: { en: "Male", id: "Laki-laki" },
  female: { en: "Female", id: "Perempuan" },
};

const LABEL_ETHNICITY: Record<string, Dict> = {
  chinese: { en: "Chinese", id: "Tionghoa" },
  malay: { en: "Malay", id: "Melayu" },
  batak: { en: "Batak", id: "Batak" },
  minang: { en: "Minang", id: "Minang" },
  javanese: { en: "Javanese", id: "Jawa" },
  other: { en: "Other", id: "Lainnya" },
};

const LABEL_COMMUNICATION: Record<string, Dict> = {
  "talk-a-lot": { en: "Talk a lot", id: "Banyak bicara" },
  "listen-more": { en: "Listen more", id: "Lebih banyak mendengar" },
  "depends-on-the-vibe": { en: "Depends on the vibe", id: "Tergantung suasana" },
};

const LABEL_PERSONALITY: Record<string, Dict> = {
  introvert: { en: "Introvert", id: "Introvert" },
  extrovert: { en: "Extrovert", id: "Ekstrovert" },
  ambivert: { en: "Ambivert", id: "Ambivert" },
};

const LABEL_RELATIONSHIP_GOAL: Record<string, Dict> = {
  "serious-relationship": { en: "Serious relationship", id: "Hubungan yang serius" },
  "new-friends": { en: "New friends", id: "Teman baru" },
  "open-to-anything": { en: "Open to anything", id: "Terbuka pada apa saja" },
  "just-seeing-where-it-goes": {
    en: "Just seeing where it goes",
    id: "Lihat saja ke mana arahnya",
  },
};

const LABEL_INTEREST: Record<string, Dict> = {
  coffee: { en: "Coffee", id: "Kopi" },
  "food-hunting": { en: "Food Hunting", id: "Berburu Kuliner" },
  traveling: { en: "Traveling", id: "Bepergian" },
  "movies-series": { en: "Movies & Series", id: "Film & Serial" },
  music: { en: "Music", id: "Musik" },
  reading: { en: "Reading", id: "Membaca" },
  gaming: { en: "Gaming", id: "Bermain Game" },
  "fitness-gym": { en: "Fitness & Gym", id: "Fitness & Gym" },
  "arts-creativity": { en: "Arts & Creativity", id: "Seni & Kreativitas" },
  photography: { en: "Photography", id: "Fotografi" },
  "nature-hiking": { en: "Nature & Hiking", id: "Alam & Hiking" },
  "pets-cat": { en: "Pets", id: "Hewan Peliharaan" },
  "business-entrepreneurship": {
    en: "Business & Entrepreneurship",
    id: "Bisnis & Kewirausahaan",
  },
  technology: { en: "Technology", id: "Teknologi" },
  "live-music-concerts": { en: "Live Music & Concerts", id: "Musik Langsung & Konser" },
  sports: { en: "Sports", id: "Olahraga" },
  "board-games": { en: "Board Games", id: "Permainan Papan" },
  "cultural-events": { en: "Cultural Events", id: "Acara Budaya" },
  baking: { en: "Baking", id: "Memanggang" },
  karaoke: { en: "Karaoke", id: "Karaoke" },
  theatre: { en: "Theatre", id: "Teater" },
  podcasts: { en: "Podcasts", id: "Podcast" },
  fishing: { en: "Fishing", id: "Memancing" },
  puzzles: { en: "Puzzles", id: "Teka-teki" },
  "tabletop-games": { en: "Tabletop Games", id: "Permainan Meja" },
  beach: { en: "Beach", id: "Pantai" },
  "yoga-meditation": { en: "Yoga & Meditation", id: "Yoga & Meditasi" },
  cycling: { en: "Cycling", id: "Bersepeda" },
  running: { en: "Running", id: "Berlari" },
  "playing-music": { en: "Playing Music", id: "Bermain Musik" },
  gardening: { en: "Gardening", id: "Berkebun" },
  writing: { en: "Writing", id: "Menulis" },
  "pets-dog": { en: "Pets", id: "Hewan Peliharaan" },
};

const LABEL_TOPIC: Record<string, Dict> = {
  travel: { en: "Travel", id: "Perjalanan" },
  food: { en: "Food", id: "Makanan" },
  career: { en: "Career", id: "Karier" },
  business: { en: "Business", id: "Bisnis" },
  music: { en: "Music", id: "Musik" },
  movies: { en: "Movies", id: "Film" },
  books: { en: "Books", id: "Buku" },
  technology: { en: "Technology", id: "Teknologi" },
  psychology: { en: "Psychology", id: "Psikologi" },
  "personal-growth": { en: "Personal Growth", id: "Pengembangan Diri" },
  sports: { en: "Sports", id: "Olahraga" },
  "random-life-stories": { en: "Random life stories", id: "Cerita kehidupan acak" },
};

/** Pick the localized label for an option id, falling back to its English label. */
function t(d: Dict, lang: Lang): string {
  return d[lang];
}

function optLabel(
  map: Record<string, Dict>,
  list: Option[],
  id: string,
  lang: Lang,
): string {
  const entry = map[id];
  if (entry) return t(entry, lang);
  return labelOf(list, id);
}

interface FormState {
  fullName: string;
  nickName: string;
  dob: string;
  gender: string;
  ethnicity: string;
  matchEthnicity: string[];
  communicationStyle: string;
  personality: string;
  relationshipGoal: string;
  aboutYourself: string;
  interests: string[];
  conversationTopics: string[];
  conversationTopicsOther: string;
  greenFlag: string;
  idealMatch: string;
  dealbreaker: string;
  phone: string;
  photo: File | null;
  consent: boolean;
}

const INITIAL_STATE: FormState = {
  fullName: "",
  nickName: "",
  dob: "",
  gender: "",
  ethnicity: "",
  matchEthnicity: [],
  communicationStyle: "",
  personality: "",
  relationshipGoal: "",
  aboutYourself: "",
  interests: [],
  conversationTopics: [],
  conversationTopicsOther: "",
  greenFlag: "",
  idealMatch: "",
  dealbreaker: "",
  phone: "",
  photo: null,
  consent: false,
};

const STEP_TITLES: Dict[] = [
  { en: "The basics", id: "Hal-hal dasar" },
  { en: "Your match", id: "Pasanganmu" },
  { en: "About you", id: "Tentang dirimu" },
  { en: "Your interests", id: "Minatmu" },
  { en: "What you value", id: "Yang kamu hargai" },
  { en: "Photo & contact", id: "Foto & kontak" },
];

/** Count words the same way the server does (whitespace split, non-empty). */
function countWords(s: string): number {
  return s.trim().split(/\s+/).filter(Boolean).length;
}

/** Count only digit characters — matches the API's own validation. */
function digitCount(phone: string): number {
  return phone.replace(/[^\d]/g, "").length;
}

/** Look up a label for an option id within a list. */
function labelOf(list: Option[], id: string): string {
  return list.find((o) => o.id === id)?.label ?? id;
}

function genderLabel(gender: Gender, lang: Lang): string {
  if (gender === "female") return lang === "id" ? "Perempuan" : "Woman";
  if (gender === "male") return lang === "id" ? "Laki-laki" : "Man";
  return "";
}

/**
 * The canonical `Localized` type is `{ en: string; id: string }`, but at
 * runtime the API returns `traits` as arrays of short tags in each language.
 * This normaliser defends against both shapes so the success card always
 * renders a clean list of trait pills.
 */
function traitsToList(value: LocalizedList, lang: Lang): string[] {
  return (value[lang] ?? []).filter(
    (x): x is string => typeof x === "string" && x.trim().length > 0,
  );
}

/* ================================================================== */
/*  Icons (inline, no extra deps)                                     */
/* ================================================================== */

function LockIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="4" y="11" width="16" height="9" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
      <circle cx="12" cy="15.5" r="1.3" />
    </svg>
  );
}

function CameraIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M3 9a2 2 0 0 1 2-2h2l1.2-1.8A2 2 0 0 1 12 4h0a2 2 0 0 1 3.8 1.2L17 7h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9Z" />
      <circle cx="12" cy="13" r="3.4" />
    </svg>
  );
}

function CheckIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M5 12.5 10 17.5 19.5 7" />
    </svg>
  );
}

function ArrowLeftIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M15 6l-6 6 6 6" />
    </svg>
  );
}

function ArrowRightIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M9 6l6 6-6 6" />
    </svg>
  );
}

function DownloadIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 4v11" />
      <path d="M7 10l5 5 5-5" />
      <path d="M5 19h14" />
    </svg>
  );
}

function SparkleIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 2.5c.4 3.6 2 5.2 5.6 5.6-3.6.4-5.2 2-5.6 5.6-.4-3.6-2-5.2-5.6-5.6 3.6-.4 5.2-2 5.6-5.6Z" />
      <path d="M18.5 14c.2 1.7 1 2.5 2.7 2.7-1.7.2-2.5 1-2.7 2.7-.2-1.7-1-2.5-2.7-2.7 1.7-.2 2.5-1 2.7-2.7Z" opacity="0.7" />
    </svg>
  );
}

function HeartIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 20.5 4.3 13a4.7 4.7 0 0 1 6.7-6.6l1 1 1-1A4.7 4.7 0 0 1 19.7 13Z" />
    </svg>
  );
}

function FlagIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M5 21V4" />
      <path d="M5 4.5h10.5l-1.4 3.4 1.4 3.4H5" />
    </svg>
  );
}

function BlockIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="8.5" />
      <path d="M6 6l12 12" />
    </svg>
  );
}

/* ================================================================== */
/*  Presentational primitives                                         */
/* ================================================================== */

function GoldRule({ className = "" }: { className?: string }) {
  return <div className={`warm-rule ${className}`} aria-hidden="true" />;
}

function PrivacyChip({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`flex items-start gap-2.5 rounded-2xl bg-blush px-4 py-3 text-sm leading-relaxed text-ink-soft shadow-warm ${className}`}
    >
      <LockIcon className="mt-0.5 h-4 w-4 shrink-0 text-berry" />
      <span>{children}</span>
    </div>
  );
}

function StepHeader({
  step,
  title,
  blurb,
}: {
  step: number;
  title: string;
  blurb: React.ReactNode;
}) {
  const { lang } = useLang();
  return (
    <header className="space-y-2 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-coral">
        {lang === "id"
          ? `Langkah ${step} dari ${TOTAL_STEPS}`
          : `Step ${step} of ${TOTAL_STEPS}`}
      </p>
      <h2 className="font-display text-3xl leading-tight text-ink sm:text-4xl">
        {title}
      </h2>
      <p className="mx-auto max-w-sm text-[15px] leading-relaxed text-ink-soft">
        {blurb}
      </p>
    </header>
  );
}

function FieldLabel({
  htmlFor,
  children,
  optional,
  lang,
}: {
  htmlFor: string;
  children: React.ReactNode;
  optional?: boolean;
  lang: Lang;
}) {
  return (
    <label
      htmlFor={htmlFor}
      className="mb-2 flex items-center gap-2 text-[13px] font-semibold tracking-wide text-ink"
    >
      <span>{children}</span>
      {optional && (
        <span className="text-xs font-normal text-ink-muted">
          {lang === "id" ? "(opsional)" : "(optional)"}
        </span>
      )}
    </label>
  );
}

function FieldError({ children }: { children: React.ReactNode }) {
  if (!children) return null;
  return (
    <p className="mt-2 text-sm font-medium text-berry" role="alert">
      {children}
    </p>
  );
}

/**
 * Warm Connection input: 1px muted-berry border, blush/white fill, turns coral
 * on focus with a soft coral ring. rounded-xl per the Stitch reference.
 */
const inputBase =
  "w-full rounded-xl border border-line bg-surface px-4 py-3.5 text-base text-ink placeholder:text-ink-muted outline-none transition focus:border-coral focus:ring-2 focus:ring-coral/30";

/** Bare textarea variant used inside blush "value" cards (no own border). */
const cardInputBase =
  "w-full rounded-lg border-none bg-cream/60 px-3 py-2.5 text-[15px] text-ink placeholder:text-ink-muted outline-none transition focus:ring-2 focus:ring-coral/40 resize-none";

/* ================================================================== */
/*  Selectable card (single-select)                                   */
/* ================================================================== */

function SelectCard({
  label,
  hint,
  emoji,
  selected,
  disabled,
  onSelect,
}: {
  label: string;
  hint?: string;
  emoji?: string;
  selected: boolean;
  disabled?: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      disabled={disabled}
      aria-pressed={selected}
      className={`group relative flex flex-col items-start gap-1.5 rounded-2xl px-4 py-4 text-left transition-all duration-200 ${
        selected
          ? "bg-berry shadow-warm"
          : "bg-blush shadow-warm hover:-translate-y-0.5 hover:bg-coral-soft/30"
      } ${disabled ? "cursor-not-allowed opacity-50" : ""}`}
    >
      <span className="flex w-full items-center justify-between gap-2">
        <span className="flex items-center gap-2">
          {emoji && (
            <span aria-hidden="true" className="text-xl leading-none">{emoji}</span>
          )}
          <span
            className={`font-display text-lg leading-tight ${
              selected ? "text-cream" : "text-ink"
            }`}
          >
            {label}
          </span>
        </span>
        <span
          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition ${
            selected
              ? "border-cream bg-gold text-ink"
              : "border-line bg-surface text-transparent"
          }`}
        >
          {selected && <CheckIcon className="h-3 w-3" />}
        </span>
      </span>
      {hint && (
        <span className={`text-xs leading-snug ${selected ? "text-cream/70" : "text-ink-muted"}`}>
          {hint}
        </span>
      )}
    </button>
  );
}

/* ================================================================== */
/*  Multi-select chip                                                 */
/* ================================================================== */

function Chip({
  label,
  emoji,
  selected,
  disabled,
  onToggle,
}: {
  label: string;
  emoji?: string;
  selected: boolean;
  disabled?: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      disabled={disabled}
      aria-pressed={selected}
      className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-4 py-2.5 text-sm font-medium transition-all duration-150 ${
        selected
          ? "border-transparent bg-gold text-ink shadow-sm"
          : "border-line bg-surface text-ink-soft hover:border-coral hover:bg-blush"
      } ${disabled ? "cursor-not-allowed opacity-45" : ""}`}
    >
      {emoji && <span aria-hidden="true">{emoji}</span>}
      <span>{label}</span>
      {selected && <CheckIcon className="h-3.5 w-3.5 text-ink" />}
    </button>
  );
}

/* ================================================================== */
/*  Progress dots                                                     */
/* ================================================================== */

function ProgressDots({ step }: { step: number }) {
  return (
    <div className="flex items-center justify-center gap-1.5" aria-hidden="true">
      {Array.from({ length: TOTAL_STEPS }).map((_, i) => {
        const idx = i + 1;
        const isDone = idx < step;
        const isActive = idx === step;
        return (
          <span
            key={idx}
            className={`h-2 rounded-full transition-all duration-500 ${
              isActive
                ? "w-6 bg-berry"
                : isDone
                  ? "w-2 bg-coral"
                  : "w-2 bg-line"
            }`}
          />
        );
      })}
    </div>
  );
}

/* ================================================================== */
/*  Multi-select helpers (shared toggle logic)                         */
/* ================================================================== */

function toggleInList(list: string[], id: string, max?: number): string[] {
  if (list.includes(id)) return list.filter((x) => x !== id);
  if (max !== undefined && list.length >= max) return list;
  return [...list, id];
}

/* ================================================================== */
/*  Step 1 — The basics                                               */
/* ================================================================== */

function StepBasics({
  state,
  errors,
  onChange,
}: {
  state: FormState;
  errors: Record<string, string>;
  onChange: (patch: Partial<FormState>) => void;
}) {
  const { lang } = useLang();
  const age = state.dob ? ageFromDob(state.dob) : NaN;

  return (
    <div className="animate-fade-up space-y-6">
      <StepHeader
        step={1}
        title={t(STEP_TITLES[0], lang)}
        blurb={
          lang === "id"
            ? "Beberapa detail untuk memulai. Nama lengkap dan tanggal lahirmu tetap rahasia — hanya tim kami yang melihatnya."
            : "A few details to begin. Your full name and date of birth stay private — only our team sees them."
        }
      />
      <GoldRule />

      {/* Full name */}
      <div>
        <FieldLabel htmlFor="fullName" lang={lang}>
          {lang === "id" ? "Nama lengkap" : "Full name"}
        </FieldLabel>
        <input
          id="fullName"
          name="fullName"
          type="text"
          autoComplete="name"
          placeholder={lang === "id" ? "Nama lengkapmu" : "Your full name"}
          value={state.fullName}
          onChange={(e) => onChange({ fullName: e.target.value })}
          className={inputBase}
          aria-invalid={Boolean(errors.fullName)}
        />
        <FieldError>{errors.fullName}</FieldError>
      </div>

      {/* Nick name */}
      <div>
        <FieldLabel htmlFor="nickName" optional lang={lang}>
          {lang === "id" ? "Nama panggilan" : "Nick name"}
        </FieldLabel>
        <input
          id="nickName"
          name="nickName"
          type="text"
          placeholder={
            lang === "id"
              ? "Ditampilkan di profilmu sebelum diperkenalkan"
              : "Displayed on your profile before introductions"
          }
          value={state.nickName}
          onChange={(e) => onChange({ nickName: e.target.value })}
          className={inputBase}
        />
        <p className="mt-2 text-sm text-ink-muted">
          {lang === "id"
            ? "Nama yang dilihat orang lain di kartumu — nama lengkapmu tidak pernah ditampilkan secara publik."
            : "The name others see on your card — your full name is never shown publicly."}
        </p>
      </div>

      {/* Date of birth */}
      <div>
        <FieldLabel htmlFor="dob" lang={lang}>
          {lang === "id" ? "Tanggal lahir" : "Date of birth"}
        </FieldLabel>
        <input
          id="dob"
          name="dob"
          type="date"
          value={state.dob}
          onChange={(e) => onChange({ dob: e.target.value })}
          className={inputBase}
          aria-invalid={Boolean(errors.dob)}
          aria-describedby="dob-help"
        />
        <p id="dob-help" className="mt-2 text-sm text-ink-muted">
          {!Number.isNaN(age) ? (
            <>
              {lang === "id" ? (
                <>
                  Kamu berusia <span className="font-medium text-ink">{age}</span> tahun.{" "}
                  {age >= AGE_MIN && age <= AGE_MAX
                    ? "Sempurna — acara malam ini untuk tamu berusia 21–40 tahun."
                    : "Acara malam ini untuk tamu berusia 21–40 tahun."}
                </>
              ) : (
                <>
                  You are <span className="font-medium text-ink">{age}</span> years old.{" "}
                  {age >= AGE_MIN && age <= AGE_MAX
                    ? "Perfect — this evening is for guests 21–40."
                    : "This evening is for guests aged 21–40."}
                </>
              )}
            </>
          ) : (
            <>
              {lang === "id"
                ? `Acara malam ini untuk tamu berusia ${AGE_MIN}–${AGE_MAX} tahun.`
                : `This evening is for guests aged ${AGE_MIN}–${AGE_MAX}.`}
            </>
          )}
        </p>
        <FieldError>{errors.dob}</FieldError>
      </div>

      {/* Gender */}
      <div>
        <span className="mb-2 block text-sm font-medium tracking-wide text-ink">
          {lang === "id" ? "Jenis kelamin" : "Gender"}
        </span>
        <div className="grid grid-cols-2 gap-3">
          {GENDERS.map((g) => (
            <SelectCard
              key={g.id}
              label={optLabel(LABEL_GENDER, GENDERS, g.id, lang)}
              selected={state.gender === g.id}
              onSelect={() => onChange({ gender: g.id })}
            />
          ))}
        </div>
        <FieldError>{errors.gender}</FieldError>
      </div>

      {/* Ethnicity */}
      <div>
        <span className="mb-2 block text-sm font-medium tracking-wide text-ink">
          {lang === "id" ? "Etnismu" : "Your ethnicity"}
        </span>
        <div className="grid grid-cols-2 gap-3">
          {ETHNICITIES.map((e) => (
            <SelectCard
              key={e.id}
              label={optLabel(LABEL_ETHNICITY, ETHNICITIES, e.id, lang)}
              selected={state.ethnicity === e.id}
              onSelect={() => onChange({ ethnicity: e.id })}
            />
          ))}
        </div>
        <FieldError>{errors.ethnicity}</FieldError>
      </div>
    </div>
  );
}

/* ================================================================== */
/*  Step 2 — Your match                                               */
/* ================================================================== */

function StepMatch({
  state,
  errors,
  onChange,
}: {
  state: FormState;
  errors: Record<string, string>;
  onChange: (patch: Partial<FormState>) => void;
}) {
  const { lang } = useLang();

  return (
    <div className="animate-fade-up space-y-6">
      <StepHeader
        step={2}
        title={t(STEP_TITLES[1], lang)}
        blurb={
          lang === "id"
            ? "Ceritakan kepada kami siapa yang ingin kamu temui. Preferensi ini tetap rahasia dan hanya digunakan untuk membantu mencarikan pasanganmu."
            : "Tell us who you'd like to meet. These preferences stay confidential and are only used to help us match you."
        }
      />
      <GoldRule />

      {/* Preferred match ethnicity */}
      <div>
        <span className="mb-2 block text-sm font-medium tracking-wide text-ink">
          {lang === "id" ? "Etnis pasangan yang diinginkan" : "Preferred match ethnicity"}
        </span>
        <p className="mb-3 text-sm text-ink-muted">
          {lang === "id"
            ? "Hanya digunakan untuk mencarikan pasangan, tetap dijaga kerahasiaannya. Pilih sebanyak atau sesedikit yang kamu suka."
            : "Used only for matchmaking, kept confidential. Choose as many or as few as you like."}
        </p>
        <div className="flex flex-wrap gap-2.5">
          {ETHNICITIES.map((e) => (
            <Chip
              key={e.id}
              label={optLabel(LABEL_ETHNICITY, ETHNICITIES, e.id, lang)}
              selected={state.matchEthnicity.includes(e.id)}
              onToggle={() =>
                onChange({
                  matchEthnicity: toggleInList(state.matchEthnicity, e.id),
                })
              }
            />
          ))}
        </div>
      </div>

      {/* Relationship goal */}
      <div>
        <span className="mb-2 block text-sm font-medium tracking-wide text-ink">
          {lang === "id" ? "Tujuan hubungan" : "Relationship goal"}
        </span>
        <div className="grid grid-cols-1 gap-3">
          {RELATIONSHIP_GOALS.map((g) => (
            <SelectCard
              key={g.id}
              label={optLabel(LABEL_RELATIONSHIP_GOAL, RELATIONSHIP_GOALS, g.id, lang)}
              selected={state.relationshipGoal === g.id}
              onSelect={() => onChange({ relationshipGoal: g.id })}
            />
          ))}
        </div>
        <FieldError>{errors.relationshipGoal}</FieldError>
      </div>
    </div>
  );
}

/* ================================================================== */
/*  Step 3 — About you                                                */
/* ================================================================== */

function StepAbout({
  state,
  errors,
  onChange,
}: {
  state: FormState;
  errors: Record<string, string>;
  onChange: (patch: Partial<FormState>) => void;
}) {
  const { lang } = useLang();
  const words = countWords(state.aboutYourself);
  const inRange = words >= ABOUT_MIN_WORDS && words <= ABOUT_MAX_WORDS;
  const counterColor = words === 0
    ? "text-ink-muted"
    : inRange
      ? "text-berry"
      : "text-[color:var(--color-error)]";

  return (
    <div className="animate-fade-up space-y-6">
      <StepHeader
        step={3}
        title={t(STEP_TITLES[2], lang)}
        blurb={
          lang === "id"
            ? "Sedikit tentang dirimu. Kata-katamu membentuk kehangatan profilmu — tetaplah jujur dan sesuai dengan dirimu."
            : "A little about who you are. Your words shape the warmth of your profile — keep them true to you."
        }
      />
      <GoldRule />

      {/* About yourself */}
      <div>
        <div className="mb-2 flex items-baseline justify-between gap-2">
          <label htmlFor="aboutYourself" className="text-sm font-medium tracking-wide text-ink">
            {lang === "id" ? "Tentang dirimu" : "About yourself"}
          </label>
          <span className={`text-xs font-medium ${counterColor}`} aria-live="polite">
            {lang === "id"
              ? `${words}/${ABOUT_MIN_WORDS}–${ABOUT_MAX_WORDS} kata`
              : `${words}/${ABOUT_MIN_WORDS}–${ABOUT_MAX_WORDS} words`}
          </span>
        </div>
        <textarea
          id="aboutYourself"
          name="aboutYourself"
          rows={6}
          placeholder={
            lang === "id"
              ? "Bagikan sedikit tentang dirimu — karaktermu, apa yang kamu sukai, apa yang penting bagimu…"
              : "Share a little about who you are — your character, what you love, what matters to you…"
          }
          value={state.aboutYourself}
          onChange={(e) => onChange({ aboutYourself: e.target.value })}
          className={`${inputBase} resize-none leading-relaxed`}
          aria-invalid={Boolean(errors.aboutYourself)}
        />
        <FieldError>{errors.aboutYourself}</FieldError>
      </div>

      {/* Personality */}
      <div>
        <span className="mb-2 block text-sm font-medium tracking-wide text-ink">
          {lang === "id" ? "Kepribadian" : "Personality"}
        </span>
        <div className="grid grid-cols-1 gap-3">
          {PERSONALITIES.map((p) => (
            <SelectCard
              key={p.id}
              label={optLabel(LABEL_PERSONALITY, PERSONALITIES, p.id, lang)}
              selected={state.personality === p.id}
              onSelect={() => onChange({ personality: p.id })}
            />
          ))}
        </div>
        <FieldError>{errors.personality}</FieldError>
      </div>

      {/* Communication style */}
      <div>
        <span className="mb-2 block text-sm font-medium tracking-wide text-ink">
          {lang === "id" ? "Gaya berkomunikasi" : "Communication style"}
        </span>
        <p className="mb-3 text-sm text-ink-muted">
          {lang === "id" ? "Saya biasanya…" : "I usually…"}
        </p>
        <div className="grid grid-cols-1 gap-3">
          {COMMUNICATION_STYLES.map((c) => (
            <SelectCard
              key={c.id}
              label={optLabel(LABEL_COMMUNICATION, COMMUNICATION_STYLES, c.id, lang)}
              selected={state.communicationStyle === c.id}
              onSelect={() => onChange({ communicationStyle: c.id })}
            />
          ))}
        </div>
        <FieldError>{errors.communicationStyle}</FieldError>
      </div>
    </div>
  );
}

/* ================================================================== */
/*  Step 4 — Your interests                                           */
/* ================================================================== */

function StepInterests({
  state,
  errors,
  onChange,
}: {
  state: FormState;
  errors: Record<string, string>;
  onChange: (patch: Partial<FormState>) => void;
}) {
  const { lang } = useLang();
  const interestsFull = state.interests.length >= MAX_INTERESTS;
  const topicsFull = state.conversationTopics.length >= MAX_TOPICS;

  return (
    <div className="animate-fade-up space-y-6">
      <StepHeader
        step={4}
        title={t(STEP_TITLES[3], lang)}
        blurb={
          lang === "id"
            ? "Pilih apa yang benar-benar menyemangatimu. Hal-hal ini akan menjadi detail emas kecil di kartu profilmu."
            : "Pick what genuinely lights you up. These become the little gold details on your profile card."
        }
      />
      <GoldRule />

      {/* Interests */}
      <div>
        <div className="mb-2 flex items-baseline justify-between gap-2">
          <span className="text-sm font-medium tracking-wide text-ink">
            {lang === "id" ? "Minat utama" : "Top interests"}
          </span>
          <span className="text-xs font-medium text-ink-muted">
            {state.interests.length}/{MAX_INTERESTS}{" "}
            {lang === "id" ? "dipilih" : "chosen"}
          </span>
        </div>
        <p className="mb-3 text-sm text-ink-muted">
          {lang === "id"
            ? `Pilih maksimal ${MAX_INTERESTS}. Minimal satu wajib dipilih.`
            : `Choose up to ${MAX_INTERESTS}. At least one is required.`}
        </p>
        <div className="flex flex-wrap gap-2.5">
          {INTERESTS.map((i) => {
            const selected = state.interests.includes(i.id);
            return (
              <Chip
                key={i.id}
                label={optLabel(LABEL_INTEREST, INTERESTS, i.id, lang)}
                emoji={i.emoji}
                selected={selected}
                disabled={!selected && interestsFull}
                onToggle={() =>
                  onChange({
                    interests: toggleInList(state.interests, i.id, MAX_INTERESTS),
                  })
                }
              />
            );
          })}
        </div>
        <FieldError>{errors.interests}</FieldError>
      </div>

      {/* Conversation topics */}
      <div>
        <div className="mb-2 flex items-baseline justify-between gap-2">
          <span className="text-sm font-medium tracking-wide text-ink">
            {lang === "id" ? "Topik pembicaraan" : "Conversation topics"}
          </span>
          <span className="text-xs font-medium text-ink-muted">
            {state.conversationTopics.length}/{MAX_TOPICS}{" "}
            {lang === "id" ? "dipilih" : "chosen"}
          </span>
        </div>
        <p className="mb-3 text-sm text-ink-muted">
          {lang === "id"
            ? `Opsional — pilih maksimal ${MAX_TOPICS} topik yang kamu sukai untuk dibahas.`
            : `Optional — up to ${MAX_TOPICS} topics you love to talk about.`}
        </p>
        <div className="flex flex-wrap gap-2.5">
          {CONVERSATION_TOPICS.map((top) => {
            const selected = state.conversationTopics.includes(top.id);
            return (
              <Chip
                key={top.id}
                label={optLabel(LABEL_TOPIC, CONVERSATION_TOPICS, top.id, lang)}
                selected={selected}
                disabled={!selected && topicsFull}
                onToggle={() =>
                  onChange({
                    conversationTopics: toggleInList(
                      state.conversationTopics,
                      top.id,
                      MAX_TOPICS,
                    ),
                  })
                }
              />
            );
          })}
        </div>
      </div>

      {/* Other topic */}
      <div>
        <FieldLabel htmlFor="conversationTopicsOther" optional lang={lang}>
          {lang === "id" ? "Lainnya" : "Other"}
        </FieldLabel>
        <input
          id="conversationTopicsOther"
          name="conversationTopicsOther"
          type="text"
          placeholder={
            lang === "id"
              ? "Ada hal lain yang kamu suka untuk dibicarakan?"
              : "Anything else you love to talk about?"
          }
          value={state.conversationTopicsOther}
          onChange={(e) => onChange({ conversationTopicsOther: e.target.value })}
          className={inputBase}
        />
      </div>
    </div>
  );
}

/* ================================================================== */
/*  Step 5 — What you value                                           */
/* ================================================================== */

function StepValues({
  state,
  onChange,
}: {
  state: FormState;
  onChange: (patch: Partial<FormState>) => void;
}) {
  const { lang } = useLang();

  return (
    <div className="animate-fade-up space-y-6">
      <StepHeader
        step={5}
        title={t(STEP_TITLES[4], lang)}
        blurb={
          lang === "id"
            ? "Hal-hal tenang yang paling penting. Semua opsional — bagikan sebanyak atau sesedikit yang kamu rasa nyaman."
            : "The quiet things that matter most. All optional — share as much or as little as feels right."
        }
      />
      <GoldRule />

      <div className="grid grid-cols-1 gap-4">
        {/* Ideal match */}
        <div className="flex flex-col gap-3 rounded-3xl bg-blush p-5 shadow-warm">
          <div className="flex items-center gap-2">
            <HeartIcon className="h-5 w-5 text-berry" />
            <label htmlFor="idealMatch" className="text-[13px] font-semibold tracking-wide text-ink">
              {lang === "id" ? "Pasangan ideal" : "Ideal match"}
            </label>
            <span className="ml-auto text-xs font-normal text-ink-muted">
              {lang === "id" ? "(opsional)" : "(optional)"}
            </span>
          </div>
          <textarea
            id="idealMatch"
            name="idealMatch"
            rows={2}
            placeholder={
              lang === "id"
                ? "Sifat, kepribadian, gaya hidup yang kamu cari…"
                : "Qualities, personality, lifestyle you're looking for…"
            }
            value={state.idealMatch}
            onChange={(e) => onChange({ idealMatch: e.target.value })}
            className={cardInputBase}
          />
        </div>

        {/* Green flag */}
        <div className="flex flex-col gap-3 rounded-3xl bg-blush p-5 shadow-warm">
          <div className="flex items-center gap-2">
            <FlagIcon className="h-5 w-5 text-coral" />
            <label htmlFor="greenFlag" className="text-[13px] font-semibold tracking-wide text-ink">
              {lang === "id" ? "Tanda kebaikan (green flag)" : "Green flag"}
            </label>
            <span className="ml-auto text-xs font-normal text-ink-muted">
              {lang === "id" ? "(opsional)" : "(optional)"}
            </span>
          </div>
          <textarea
            id="greenFlag"
            name="greenFlag"
            rows={2}
            placeholder={
              lang === "id"
                ? "mis. ramah, jujur, ambisius"
                : "e.g. kind, honest, ambitious"
            }
            value={state.greenFlag}
            onChange={(e) => onChange({ greenFlag: e.target.value })}
            className={cardInputBase}
          />
        </div>

        {/* Dealbreaker */}
        <div className="flex flex-col gap-3 rounded-3xl bg-coral-soft/20 p-5 shadow-warm">
          <div className="flex items-center gap-2">
            <BlockIcon className="h-5 w-5 text-berry-deep" />
            <label htmlFor="dealbreaker" className="text-[13px] font-semibold tracking-wide text-ink">
              {lang === "id" ? "Batas toleransi (dealbreaker)" : "Dealbreaker"}
            </label>
            <span className="ml-auto text-xs font-normal text-ink-muted">
              {lang === "id" ? "(opsional)" : "(optional)"}
            </span>
          </div>
          <textarea
            id="dealbreaker"
            name="dealbreaker"
            rows={2}
            placeholder={
              lang === "id"
                ? "mis. ketidakjujuran, komunikasi yang buruk"
                : "e.g. dishonesty, poor communication"
            }
            value={state.dealbreaker}
            onChange={(e) => onChange({ dealbreaker: e.target.value })}
            className={cardInputBase}
          />
        </div>
      </div>

      <PrivacyChip>
        {lang === "id"
          ? "Jawaban-jawaban ini tetap menjadi rahasia antara kamu dan tim kami — membantu kami menjodohkanmu dengan penuh pertimbangan, dan tidak akan pernah dibagikan secara publik."
          : "These answers stay between you and our team — they help us match you thoughtfully and are never shared publicly."}
      </PrivacyChip>
    </div>
  );
}

/* ================================================================== */
/*  Step 6 — Photo & contact                                          */
/* ================================================================== */

function StepPhoto({
  state,
  errors,
  onChange,
}: {
  state: FormState;
  errors: Record<string, string>;
  onChange: (patch: Partial<FormState>) => void;
}) {
  const { lang } = useLang();
  const inputRef = useRef<HTMLInputElement>(null);
  const previewUrl = useMemo(
    () => (state.photo ? URL.createObjectURL(state.photo) : null),
    [state.photo],
  );

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    onChange({ photo: files[0] });
  };

  const openPicker = () => inputRef.current?.click();

  return (
    <div className="animate-fade-up space-y-6">
      <StepHeader
        step={6}
        title={t(STEP_TITLES[5], lang)}
        blurb={
          lang === "id"
            ? "Satu langkah terakhir. Unggah foto selfie favoritmu dan nomor WhatsApp-mu, lalu kami akan menyusun profilmu."
            : "One last step. Upload a favourite selfie and your WhatsApp, and we'll craft your profile."
        }
      />
      <GoldRule />

      {/* Photo */}
      <div>
        <span className="mb-2 block text-sm font-medium tracking-wide text-ink">
          {lang === "id" ? "Unggah foto selfie favoritmu" : "Upload your favourite selfie"}
        </span>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={(e) => handleFiles(e.target.files)}
          aria-label={
            lang === "id" ? "Unggah foto dirimu" : "Upload a photo of yourself"
          }
        />

        {state.photo && previewUrl ? (
          <div className="space-y-4">
            <div className="mx-auto overflow-hidden rounded-3xl bg-blush shadow-warm">
              {/* Blob URL preview — not a build-time asset, so <img> is correct. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewUrl}
                alt={lang === "id" ? "Pratinjau foto pilihanmu" : "Your selected photo preview"}
                className="mx-auto block max-h-72 w-auto"
              />
            </div>
            <div className="flex items-center justify-center gap-3 text-sm text-ink-soft">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-berry text-cream">
                <CheckIcon className="h-4 w-4" />
              </span>
              <span className="truncate">{state.photo.name}</span>
            </div>
            <button
              type="button"
              onClick={openPicker}
              className="w-full rounded-full border border-line bg-surface px-5 py-3 text-sm font-medium text-ink transition hover:border-coral hover:bg-blush"
            >
              {lang === "id" ? "Ambil ulang" : "Retake"}
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={openPicker}
            className="flex w-full flex-col items-center justify-center gap-4 rounded-3xl border-2 border-dashed border-line bg-surface px-6 py-12 text-center transition hover:border-coral hover:bg-blush"
          >
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-blush text-berry">
              <CameraIcon className="h-8 w-8" />
            </span>
            <span className="flex flex-col gap-1">
              <span className="font-display text-lg text-berry">
                {lang === "id" ? "Unggah selfie favoritmu" : "Upload your favourite selfie"}
              </span>
              <span className="mx-auto max-w-sm text-sm text-ink-muted">
                {lang === "id"
                  ? `Ketuk untuk memilih gambar (di bawah ${MAX_PHOTO_MB} MB)`
                  : `Tap to choose an image (under ${MAX_PHOTO_MB} MB)`}
              </span>
            </span>
          </button>
        )}

        <FieldError>{errors.photo}</FieldError>

        <div className="mt-4">
          <PrivacyChip>
            {lang === "id"
              ? "Fotomu digunakan untuk membuat profil AI-mu — hanya tim kami yang melihat foto aslinya, dan akan diverifikasi langsung saat acara."
              : "Your photo is used to generate your AI profile — only our team sees the real photo, verified in person at the event."}
          </PrivacyChip>
        </div>
      </div>

      {/* WhatsApp number */}
      <div>
        <FieldLabel htmlFor="phone" lang={lang}>
          {lang === "id" ? "Nomor WhatsApp" : "WhatsApp number"}
        </FieldLabel>
        <input
          id="phone"
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="08… atau +62…"
          value={state.phone}
          onChange={(e) => {
            let val = e.target.value;
            if (val.startsWith("08")) {
              val = "628" + val.slice(2);
            }
            onChange({ phone: val });
          }}
          className={inputBase}
          aria-invalid={Boolean(errors.phone)}
          aria-describedby="phone-help"
        />
        <p id="phone-help" className="mt-2 text-sm text-ink-muted">
          {lang === "id"
            ? "Profilmu akan dikirim ke sini — nomor ini tetap rahasia. (Dapat diisi awal 08 atau 62)"
            : "We'll send your profile here — this number stays private. (Accepts 08 or 62 prefix)"}
        </p>
        <FieldError>{errors.phone}</FieldError>
      </div>

      {/* Consent */}
      <div>
        <label
          htmlFor="consent"
          className={`flex cursor-pointer items-start gap-3 rounded-2xl p-4 transition ${
            state.consent
              ? "bg-coral-soft/25 ring-2 ring-coral/40"
              : "bg-blush hover:bg-coral-soft/15"
          }`}
        >
          <input
            id="consent"
            name="consent"
            type="checkbox"
            checked={state.consent}
            onChange={(e) => onChange({ consent: e.target.checked })}
            className="mt-0.5 h-5 w-5 shrink-0 accent-[color:var(--color-berry)]"
            aria-invalid={Boolean(errors.consent)}
          />
          <span className="text-sm leading-relaxed text-ink-soft">
            {lang === "id"
              ? "Saya menyetujui jawaban saya digunakan semata-mata untuk tujuan pencarian jodoh selama acara ini. Informasi pribadi saya akan tetap dijaga kerahasiaannya dan tidak akan dibagikan secara publik tanpa izin saya."
              : "I consent to my responses being used solely for matchmaking purposes during this event. My personal information will remain confidential and will not be shared publicly without my permission."}
          </span>
        </label>
        <FieldError>{errors.consent}</FieldError>
      </div>
    </div>
  );
}

/* ================================================================== */
/*  Loading state                                                     */
/* ================================================================== */

function LoadingState() {
  const { lang } = useLang();
  const [lineIndex, setLineIndex] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setLineIndex((i) => (i + 1) % LOADING_LINES.length);
    }, 2600);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="bg-berry-texture flex min-h-[70vh] flex-col items-center justify-center px-6 py-16 text-center">
      <div className="relative flex h-28 w-28 items-center justify-center">
        {/* Static gold halo */}
        <span className="absolute inset-0 rounded-full border-2 border-gold/20" />
        {/* Spinning gold ring */}
        <span
          className="absolute inset-0 rounded-full border-2 border-transparent border-t-gold animate-spin"
          style={{ animationDuration: "1.4s" }}
        />
        {/* Counter-spinning coral ring */}
        <span
          className="absolute inset-2 rounded-full border-2 border-transparent border-b-coral animate-spin"
          style={{ animationDuration: "2.2s", animationDirection: "reverse" }}
        />
        {/* Shimmering sparkle */}
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white/5 text-gold animate-fade-in">
          <SparkleIcon className="h-8 w-8 animate-shimmer" />
        </span>
      </div>

      <h2 className="font-display mt-8 text-2xl text-cream sm:text-3xl">
        {lang === "id" ? "Menyusun profilmu…" : "Crafting your profile…"}
      </h2>
      <p key={lineIndex} className="animate-fade-in mt-3 text-sm text-cream/70">
        {t(LOADING_LINES[lineIndex], lang)}
      </p>
      <p className="mt-6 max-w-xs text-xs leading-relaxed text-cream/60">
        {lang === "id"
          ? "Proses ini memakan waktu sekitar 30 detik. Kamu boleh tetap berada di sini atau menutup halaman ini — hasil profilmu akan otomatis terkirim langsung ke WhatsApp-mu! ✨"
          : "This takes about 30 seconds. You can stay here or close this page anytime — your profile card will be automatically sent straight to your WhatsApp! ✨"}
      </p>
    </div>
  );
}

/* ================================================================== */
/*  Success state                                                     */
/* ================================================================== */

function SuccessState({
  preview,
  onRestart,
}: {
  preview: ProfilePreview;
  onRestart: () => void;
}) {
  const { lang } = useLang();
  const personalityLabel =
    PERSONALITIES.find((p) => p.id === preview.personality)?.label ?? "";
  const gLabel = genderLabel(preview.gender, lang);
  const traitList = traitsToList(preview.traits, lang);

  return (
    <div className="bg-berry-texture min-h-screen px-5 py-12">
      <div className="animate-fade-up mx-auto max-w-md">
        {/* Heading */}
        <div className="text-center">
          <span className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-berry text-cream shadow-lg">
            <CheckIcon className="h-7 w-7" />
          </span>
          <h2 className="font-display text-3xl text-cream sm:text-4xl">
            {lang === "id" ? "Profilmu sudah siap" : "Your profile is ready"}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-cream/70">
            {preview.whatsappSent
              ? lang === "id"
                ? "Kami sudah mengirim ini ke WhatsApp-mu ✨"
                : "We've sent this to your WhatsApp ✨"
              : lang === "id"
                ? "Ini adalah pratinjau profilmu."
                : "Here's a preview of your profile."}
          </p>
        </div>

        {/* Profile card */}
        <article className="mt-8 overflow-hidden rounded-3xl bg-cream shadow-2xl">
          <div className="flex flex-col items-center px-6 pb-6 pt-8 text-center">
            <div className="relative h-32 w-32 overflow-hidden rounded-full border-4 border-blush bg-surface-alt shadow-md">
              {preview.avatarUrl ? (
                <Image
                  src={preview.avatarUrl}
                  alt={
                    lang === "id"
                      ? "Avatar profilmu yang tersamarkan"
                      : "Your masked profile avatar"
                  }
                  fill
                  unoptimized
                  className="object-cover"
                />
              ) : (
                <span className="flex h-full w-full items-center justify-center text-ink-muted">
                  <SparkleIcon className="h-10 w-10" />
                </span>
              )}
            </div>

            {preview.nickName && (
              <p className="font-display mt-4 text-2xl text-ink">
                {preview.nickName}
              </p>
            )}

            <p className="mt-1 text-sm text-ink-soft">
              {preview.age}
              {gLabel && <> <span className="text-ink-muted">·</span> {gLabel}</>}
              {personalityLabel && (
                <> <span className="text-ink-muted">·</span> {personalityLabel}</>
              )}
            </p>

            {preview.interests.length > 0 && (
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {preview.interests.map((i) => (
                  <span
                    key={`${i.emoji}-${i.label}`}
                    className="rounded-full bg-gold px-3 py-1 text-xs font-semibold text-ink shadow-sm"
                  >
                    {i.emoji ? `${i.emoji} ` : ""}
                    {i.label}
                  </span>
                ))}
              </div>
            )}

            {traitList.length > 0 && (
              <div className="mt-3 flex flex-wrap justify-center gap-1.5">
                {traitList.map((tr) => (
                  <span
                    key={tr}
                    className="rounded-full bg-blush px-2.5 py-0.5 text-[11px] font-medium text-ink-soft"
                  >
                    {tr}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="warm-rule" />

          <div className="space-y-5 px-6 py-6">
            {/* English summary */}
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-coral">
                English
              </p>
              <p className="text-[15px] leading-relaxed text-ink-soft">
                {preview.summary.en}
              </p>
            </div>

            {/* Bahasa Indonesia summary */}
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-coral">
                Bahasa Indonesia
              </p>
              <p className="text-[15px] leading-relaxed text-ink-soft">
                {preview.summary.id}
              </p>
            </div>
          </div>
        </article>

        {/* Privacy reminder */}
        <div className="mt-6 flex items-center justify-center gap-2 text-center text-xs leading-relaxed text-cream/55">
          <LockIcon className="h-3.5 w-3.5 text-gold" />
          <span>
            {lang === "id"
              ? "Foto dan nomor aslimu tetap rahasia — hanya ditunjukkan untuk memastikan itu benar-benar kamu saat bertemu langsung."
              : "Your real photo and number stay private — shown only to confirm it's you in person."}
          </span>
        </div>

        {/* Actions */}
        <div className="mt-6 flex flex-col gap-3">
          {preview.pdfUrl && (
            <Link
              href={preview.pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center gap-2 rounded-full bg-berry px-6 py-4 text-base font-semibold text-cream shadow-warm transition hover:bg-berry-deep"
            >
              <DownloadIcon className="h-4 w-4" />
              {lang === "id" ? "Lihat / unduh profilkku" : "View / download my profile"}
            </Link>
          )}

          <a
            href={`https://wa.me/6285121071166?text=${encodeURIComponent(
              lang === "id"
                ? `Halo Admin Bona Ventura, saya kurang cocok dengan foto avatar kartun AI saya (Profile ID: ${preview.profileId}, Nama: ${preview.nickName}). Mohon bantu regenerasi foto kartun saya.`
                : `Hello Bona Ventura Admin, I would like to request regenerating my AI cartoon avatar photo (Profile ID: ${preview.profileId}, Name: ${preview.nickName}).`,
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-full items-center justify-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-6 py-3.5 text-xs font-semibold text-gold transition hover:bg-gold/20"
          >
            <SparkleIcon className="h-4 w-4" />
            {lang === "id"
              ? "Kurang cocok dengan foto kartunmu? Hubungi Admin untuk regenerasi"
              : "Don't like your cartoon avatar? Contact Admin to regenerate"}
          </a>

          <Link
            href="/"
            className="text-center text-sm font-medium text-cream/80 underline-offset-4 transition hover:text-cream hover:underline"
          >
            {lang === "id" ? "Kembali ke beranda" : "Back to home"}
          </Link>
          <button
            type="button"
            onClick={onRestart}
            className="text-center text-xs text-cream/45 transition hover:text-cream/70"
          >
            {lang === "id" ? "Mulai pendaftaran baru" : "Start a new registration"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ================================================================== */
/*  Main form controller                                              */
/* ================================================================== */

export default function RegisterForm() {
  const { lang } = useLang();
  const [step, setStep] = useState(1);
  const [state, setState] = useState<FormState>(INITIAL_STATE);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [preview, setPreview] = useState<ProfilePreview | null>(null);
  const topRef = useRef<HTMLDivElement>(null);

  const patch = useCallback((p: Partial<FormState>) => {
    setState((s) => ({ ...s, ...p }));
    setErrors((e) => {
      if (Object.keys(e).length === 0) return e;
      return {};
    });
  }, []);

  const scrollToTop = useCallback(() => {
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  /** Validate only the fields belonging to `target` step (1-based). */
  const validateStep = useCallback(
    (target: number): boolean => {
      const next: Record<string, string> = {};

      if (target >= 1) {
        if (!state.fullName.trim())
          next.fullName = lang === "id" ? "Silakan masukkan nama lengkapmu." : "Please enter your full name.";
        const age = state.dob ? ageFromDob(state.dob) : NaN;
        if (!state.dob || Number.isNaN(age)) {
          next.dob = lang === "id" ? "Silakan masukkan tanggal lahirmu." : "Please enter your date of birth.";
        } else if (age < AGE_MIN || age > AGE_MAX) {
          next.dob =
            lang === "id"
              ? `Acara malam ini untuk tamu berusia ${AGE_MIN}–${AGE_MAX} tahun.`
              : `This evening is for guests aged ${AGE_MIN}–${AGE_MAX}.`;
        }
        if (!state.gender)
          next.gender = lang === "id" ? "Silakan pilih jenis kelaminmu." : "Please select your gender.";
        if (!state.ethnicity)
          next.ethnicity = lang === "id" ? "Silakan pilih etnismu." : "Please select your ethnicity.";
      }

      if (target >= 2) {
        if (!state.relationshipGoal)
          next.relationshipGoal =
            lang === "id"
              ? "Silakan pilih tujuan hubunganmu."
              : "Please choose your relationship goal.";
      }

      if (target >= 3) {
        const words = countWords(state.aboutYourself);
        if (words < ABOUT_MIN_WORDS || words > ABOUT_MAX_WORDS)
          next.aboutYourself =
            lang === "id"
              ? `Silakan tulis ${ABOUT_MIN_WORDS}–${ABOUT_MAX_WORDS} kata.`
              : `Please write ${ABOUT_MIN_WORDS}–${ABOUT_MAX_WORDS} words.`;
        if (!state.personality)
          next.personality = lang === "id" ? "Silakan pilih kepribadianmu." : "Please choose your personality.";
        if (!state.communicationStyle)
          next.communicationStyle =
            lang === "id"
              ? "Silakan pilih gaya berkomunikasimu."
              : "Please choose how you usually communicate.";
      }

      if (target >= 4) {
        if (state.interests.length < 1 || state.interests.length > MAX_INTERESTS)
          next.interests =
            lang === "id"
              ? `Silakan pilih 1–${MAX_INTERESTS} minat.`
              : `Please choose 1–${MAX_INTERESTS} interests.`;
        if (state.conversationTopics.length > MAX_TOPICS)
          next.conversationTopics =
            lang === "id"
              ? `Silakan pilih maksimal ${MAX_TOPICS} topik pembicaraan.`
              : `Please choose at most ${MAX_TOPICS} conversation topics.`;
      }

      // Step 5 is fully optional — no validation.

      if (target >= 6) {
        if (!state.photo) {
          next.photo = lang === "id" ? "Silakan unggah foto selfie favoritmu." : "Please upload your favourite selfie.";
        } else if (!state.photo.type.startsWith("image/")) {
          next.photo = lang === "id" ? "Silakan pilih berkas gambar." : "Please choose an image file.";
        } else if (state.photo.size > MAX_PHOTO_BYTES) {
          next.photo =
            lang === "id"
              ? `Foto itu terlalu besar — silakan gunakan yang di bawah ${MAX_PHOTO_MB}MB.`
              : `That photo is too large — please use one under ${MAX_PHOTO_MB}MB.`;
        }
        if (digitCount(state.phone) < 8)
          next.phone =
            lang === "id"
              ? "Silakan masukkan nomor WhatsApp yang valid (beserta kode negara)."
              : "Please enter a valid WhatsApp number (with country code).";
        if (!state.consent)
          next.consent =
            lang === "id"
              ? "Silakan menyetujui pernyataan privasi & persetujuan untuk melanjutkan."
              : "Please agree to the privacy & consent statement to continue.";
      }

      setErrors(next);
      return Object.keys(next).length === 0;
    },
    [state, lang],
  );

  const goNext = useCallback(() => {
    if (!validateStep(step)) return;
    const target = Math.min(TOTAL_STEPS, step + 1);
    setStep(target);
    setServerError(null);
    scrollToTop();
  }, [step, validateStep, scrollToTop]);

  const goBack = useCallback(() => {
    setStep((s) => Math.max(1, s - 1));
    setServerError(null);
    scrollToTop();
  }, [scrollToTop]);

  const handleSubmit = useCallback(async () => {
    // Re-check the whole form on final submit.
    const allValid = [
      validateStep(1),
      validateStep(2),
      validateStep(3),
      validateStep(4),
      validateStep(6),
    ].every(Boolean);
    if (!allValid) {
      setStep(1);
      scrollToTop();
      return;
    }

    setSubmitting(true);
    setServerError(null);

    const fd = new FormData();
    fd.set("fullName", state.fullName.trim());
    fd.set("nickName", state.nickName.trim());
    fd.set("dob", state.dob);
    fd.set("gender", state.gender);
    fd.set("ethnicity", state.ethnicity);
    for (const id of state.matchEthnicity) fd.append("matchEthnicity", id);
    fd.set("communicationStyle", state.communicationStyle);
    fd.set("personality", state.personality);
    fd.set("relationshipGoal", state.relationshipGoal);
    for (const id of state.interests) fd.append("interests", id);
    for (const id of state.conversationTopics) fd.append("conversationTopics", id);
    fd.set("conversationTopicsOther", state.conversationTopicsOther.trim());
    fd.set("greenFlag", state.greenFlag.trim());
    fd.set("idealMatch", state.idealMatch.trim());
    fd.set("dealbreaker", state.dealbreaker.trim());
    fd.set("aboutYourself", state.aboutYourself.trim());
    fd.set("phone", state.phone.trim());
    if (state.photo) fd.set("photo", state.photo);
    fd.set("consent", state.consent ? "true" : "false");

    try {
      const res = await fetch("/api/register", { method: "POST", body: fd });
      const data: Partial<ProfilePreview> & { ok?: boolean; error?: string } =
        await res.json().catch(() => ({}));

      if (!res.ok || !data.ok) {
        setServerError(
          data.error ??
            (lang === "id"
              ? "Terjadi kesalahan saat membuat profilmu. Silakan coba lagi."
              : "Something went wrong while creating your profile. Please try again."),
        );
        setSubmitting(false);
        scrollToTop();
        return;
      }

      setPreview({
        profileId: data.profileId ?? "",
        nickName: data.nickName ?? "",
        age: data.age ?? 0,
        gender: (data.gender as Gender) ?? "male",
        summary: data.summary ?? { en: "", id: "" },
        traits: data.traits ?? { en: [], id: [] },
        interests: data.interests ?? [],
        personality: data.personality ?? "",
        avatarUrl: data.avatarUrl ?? "",
        pdfUrl: data.pdfUrl ?? "",
        status: data.status ?? "completed",
        whatsappSent: data.whatsappSent ?? false,
      });
      setSubmitting(false);
      scrollToTop();
    } catch {
      setServerError(
        lang === "id"
          ? "Kami tidak dapat terhubung ke server. Silakan periksa koneksi internetmu dan coba lagi."
          : "We couldn't reach the server. Please check your connection and try again.",
      );
      setSubmitting(false);
      scrollToTop();
    }
  }, [state, validateStep, scrollToTop, lang]);

  const restart = useCallback(() => {
    setState(INITIAL_STATE);
    setErrors({});
    setServerError(null);
    setPreview(null);
    setStep(1);
    scrollToTop();
  }, [scrollToTop]);

  /* ---- Render gates: terminal states take over the full screen ---- */

  if (submitting) return <LoadingState />;
  if (preview) return <SuccessState preview={preview} onRestart={restart} />;

  const isLastStep = step === TOTAL_STEPS;

  return (
    <main className="flex flex-1 flex-col bg-cream">
      {/* Sticky header */}
      <div className="sticky top-0 z-10 border-b border-line/70 bg-cream/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-md items-center gap-3 px-5 py-3.5">
          <button
            type="button"
            onClick={goBack}
            disabled={step === 1}
            aria-label={
              lang === "id" ? "Kembali ke langkah sebelumnya" : "Go back to the previous step"
            }
            className={`flex h-9 w-9 items-center justify-center rounded-full border transition ${
              step === 1
                ? "cursor-not-allowed border-line/60 text-ink-muted/40"
                : "border-line text-ink-soft hover:border-coral hover:text-ink"
            }`}
          >
            <ArrowLeftIcon className="h-4 w-4" />
          </button>
          <div className="flex-1">
            <ProgressDots step={step} />
          </div>
          <span className="w-9 text-right text-xs font-medium text-ink-muted">
            {step}/{TOTAL_STEPS}
          </span>
          <LanguageToggle tone="light" />
        </div>
      </div>

      <div ref={topRef} className="mx-auto w-full max-w-md px-5 pt-8 pb-4">
        {serverError && (
          <div
            className="mb-6 rounded-2xl border border-coral/40 bg-coral-soft/20 px-4 py-3 text-sm font-medium text-berry-deep"
            role="alert"
          >
            {serverError}
          </div>
        )}

        {step === 1 && <StepBasics state={state} errors={errors} onChange={patch} />}
        {step === 2 && <StepMatch state={state} errors={errors} onChange={patch} />}
        {step === 3 && <StepAbout state={state} errors={errors} onChange={patch} />}
        {step === 4 && (
          <StepInterests state={state} errors={errors} onChange={patch} />
        )}
        {step === 5 && <StepValues state={state} onChange={patch} />}
        {step === 6 && <StepPhoto state={state} errors={errors} onChange={patch} />}
      </div>

      {/* Footer nav */}
      <div className="sticky bottom-0 z-10 border-t border-line/70 bg-cream/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-md items-center gap-3 px-5 py-3.5">
          {!isLastStep ? (
            <button
              type="button"
              onClick={goNext}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-berry px-6 py-3.5 text-sm font-semibold text-cream shadow-warm transition hover:bg-berry-deep"
            >
              {lang === "id" ? "Lanjut" : "Continue"}
              <ArrowRightIcon className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-berry px-6 py-4 text-base font-semibold text-cream shadow-warm transition hover:bg-berry-deep"
            >
              <SparkleIcon className="h-4 w-4 text-gold" />
              {lang === "id" ? "Buat profilmu" : "Create my profile"}
            </button>
          )}
        </div>
      </div>
    </main>
  );
}
