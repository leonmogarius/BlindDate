"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  GENDERS,
  ETHNICITIES,
  COMMUNICATION_STYLES,
  PERSONALITIES,
  RELATIONSHIP_GOALS,
  INTERESTS,
  CONVERSATION_TOPICS,
} from "@/lib/formConfig";
import type { ProfileRecord } from "@/lib/types";

interface ListItem {
  id: string;
  createdAt: string;
  fullName: string;
  nickName: string;
  age: number;
  gender: string;
  phone: string;
  ethnicity: string;
  status: string;
  steps: { avatar: string; summary: string; whatsapp: string };
  avatarUrl: string;
  pdfUrl: string;
}

const LOOKUP: Record<string, string> = Object.fromEntries(
  [
    ...GENDERS,
    ...ETHNICITIES,
    ...COMMUNICATION_STYLES,
    ...PERSONALITIES,
    ...RELATIONSHIP_GOALS,
    ...INTERESTS,
    ...CONVERSATION_TOPICS,
  ].map((o) => [o.id, o.label]),
);
const lbl = (id: string) => LOOKUP[id] ?? id;

export function AdminApp() {
  const [items, setItems] = useState<ListItem[] | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [record, setRecord] = useState<ProfileRecord | null>(null);

  useEffect(() => {
    fetch("/api/admin/profiles")
      .then((r) => r.json())
      .then((d) => setItems(d.profiles ?? []));
  }, []);

  useEffect(() => {
    if (!selectedId) return;
    let cancelled = false;
    fetch(`/api/admin/profile/${selectedId}`)
      .then((r) => r.json())
      .then((d) => {
        if (!cancelled) setRecord(d.record ?? null);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedId]);

  return (
    <main className="min-h-screen bg-cream">
      <header className="sticky top-0 z-10 border-b border-line bg-surface/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div>
            <p className="font-display text-lg text-ink">Blind Date · Profiles</p>
            <p className="text-xs text-ink-muted">
              {items ? `${items.length} registration${items.length === 1 ? "" : "s"}` : "Loading…"}
            </p>
          </div>
          <Link href="/" className="text-sm font-medium text-gold hover:text-gold-hover">
            View site →
          </Link>
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-6 lg:grid-cols-[340px_1fr]">
        {/* List */}
        <aside className="order-1 space-y-2">
          {items === null ? (
            <p className="text-sm text-ink-muted">Loading profiles…</p>
          ) : items.length === 0 ? (
            <p className="rounded-xl border border-line bg-surface p-4 text-sm text-ink-soft">
              No registrations yet.
            </p>
          ) : (
            items.map((it) => (
              <button
                key={it.id}
                onClick={() => setSelectedId(it.id)}
                className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-colors ${
                  selectedId === it.id
                    ? "border-gold bg-gold-tint"
                    : "border-line bg-surface hover:border-gold/50"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={it.avatarUrl}
                  alt=""
                  className="h-10 w-10 shrink-0 rounded-full border border-line object-cover"
                />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-ink">
                    {it.fullName || it.nickName || "—"}
                  </span>
                  <span className="block truncate text-xs text-ink-muted">
                    {it.age ? `${it.age} · ` : ""}
                    {lbl(it.gender)} · {lbl(it.ethnicity)}
                  </span>
                </span>
                <StepDot ok={it.steps.whatsapp === "live"} title="WhatsApp" />
              </button>
            ))
          )}
        </aside>

        {/* Detail */}
        <section className="order-2">
          {!selectedId ? (
            <p className="rounded-xl border border-line bg-surface p-6 text-sm text-ink-soft">
              Select a registration to view the full profile.
            </p>
          ) : !record ? (
            <p className="text-sm text-ink-muted">Loading…</p>
          ) : (
            <Detail record={record} />
          )}
        </section>
      </div>
    </main>
  );
}

function StepDot({ ok, title }: { ok: boolean; title: string }) {
  return (
    <span
      title={`${title}: ${ok ? "live" : "mock"}`}
      className={`h-2.5 w-2.5 shrink-0 rounded-full ${ok ? "bg-green-500" : "bg-gold"}`}
    />
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">{label}</p>
      <p className="mt-0.5 text-sm text-ink">{children || "—"}</p>
    </div>
  );
}

function Detail({ record }: { record: ProfileRecord }) {
  const i = record.input;
  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="rounded-2xl border border-line bg-surface p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="font-display text-2xl text-ink">{i.fullName || i.nickName || "—"}</p>
            <p className="text-sm text-ink-soft">
              {i.nickName && i.nickName !== i.fullName ? `“${i.nickName}” · ` : ""}
              {record.age} · {lbl(i.gender)} · {lbl(i.ethnicity)}
            </p>
          </div>
          <div className="flex flex-wrap gap-3 text-xs">
            <Badge ok={record.steps.avatar === "live"}>avatar</Badge>
            <Badge ok={record.steps.summary === "live"}>summary</Badge>
            <Badge ok={record.steps.whatsapp === "live"}>whatsapp</Badge>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-3">
          <a
            href={record.pdfPath}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-10 items-center rounded-full bg-gold px-5 text-sm font-semibold text-ink hover:bg-gold-hover"
          >
            Download PDF
          </a>
          <a
            href={`/api/admin/photo/${record.id}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-10 items-center rounded-full border border-line px-5 text-sm font-semibold text-ink hover:border-gold/50"
          >
            Open real photo
          </a>
        </div>
      </div>

      {/* Photos */}
      <div className="grid grid-cols-2 gap-4">
        <PhotoCard label="Real photo (KYC — private)" src={`/api/admin/photo/${record.id}`} />
        <PhotoCard label="Public avatar (masked)" src={record.avatarPath} />
      </div>

      {/* Identity + matching */}
      <div className="grid grid-cols-2 gap-4 rounded-2xl border border-line bg-surface p-5 sm:grid-cols-3">
        <Field label="Full name">{i.fullName}</Field>
        <Field label="Nick name">{i.nickName}</Field>
        <Field label="Date of birth">{i.dob} ({record.age})</Field>
        <Field label="Phone (WhatsApp)">{i.phone}</Field>
        <Field label="Ethnicity">{lbl(i.ethnicity)}</Field>
        <Field label="Preferred match ethnicity">
          {i.matchEthnicity.map(lbl).join(", ")}
        </Field>
        <Field label="Relationship goal">{lbl(i.relationshipGoal)}</Field>
        <Field label="Personality">{lbl(i.personality)}</Field>
        <Field label="Communication style">{lbl(i.communicationStyle)}</Field>
      </div>

      {/* Interests */}
      <div className="rounded-2xl border border-line bg-surface p-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">Interests</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {i.interests.map((id) => (
            <span key={id} className="rounded-full bg-gold-tint px-3 py-1 text-xs text-forest">
              {lbl(id)}
            </span>
          ))}
        </div>
        <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-ink-muted">
          Conversation topics
        </p>
        <p className="mt-1 text-sm text-ink">
          {i.conversationTopics.map(lbl).join(", ")}
          {i.conversationTopicsOther ? ` · ${i.conversationTopicsOther}` : ""}
        </p>
      </div>

      {/* Answers */}
      <div className="space-y-3 rounded-2xl border border-line bg-surface p-5">
        <Answer label="About yourself" text={i.aboutYourself} />
        <Answer label="Green flags they value" text={i.greenFlag} />
        <Answer label="Ideal match" text={i.idealMatch} />
        <Answer label="Dealbreakers" text={i.dealbreaker} />
      </div>

      {/* AI summary */}
      <div className="rounded-2xl border border-gold/40 bg-gold-tint/40 p-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-gold">AI summary · English</p>
        <p className="mt-1 text-sm leading-relaxed text-ink">{record.summary.en}</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {record.traits.en.map((t, n) => (
            <span key={n} className="rounded-full bg-surface px-2 py-0.5 text-xs text-ink-soft">
              {t}
            </span>
          ))}
        </div>
        <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-gold">
          AI summary · Bahasa Indonesia
        </p>
        <p className="mt-1 text-sm leading-relaxed text-ink">{record.summary.id}</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {record.traits.id.map((t, n) => (
            <span key={n} className="rounded-full bg-surface px-2 py-0.5 text-xs text-ink-soft">
              {t}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function Badge({ ok, children }: { ok: boolean; children: React.ReactNode }) {
  return (
    <span
      className={`rounded-full px-2.5 py-1 font-medium ${
        ok ? "bg-green-100 text-green-700" : "bg-gold-tint text-gold"
      }`}
    >
      {children}: {ok ? "live" : "mock"}
    </span>
  );
}

function PhotoCard({ label, src }: { label: string; src: string }) {
  return (
    <figure className="overflow-hidden rounded-2xl border border-line bg-surface">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={label} className="aspect-square w-full object-cover" />
      <figcaption className="px-3 py-2 text-xs text-ink-muted">{label}</figcaption>
    </figure>
  );
}

function Answer({ label, text }: { label: string; text: string }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">{label}</p>
      <p className="mt-1 whitespace-pre-wrap text-sm text-ink">{text || "—"}</p>
    </div>
  );
}
