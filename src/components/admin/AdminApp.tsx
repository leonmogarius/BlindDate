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
  const [loading, setLoading] = useState(false);

  const loadProfiles = () => {
    setLoading(true);
    fetch("/api/admin/profiles")
      .then((r) => r.json())
      .then((d) => {
        setItems(d.profiles ?? []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    loadProfiles();
  }, []);

  const loadRecord = (id: string) => {
    fetch(`/api/admin/profile/${id}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.ok) setRecord(d.record);
      });
  };

  useEffect(() => {
    if (!selectedId) return;
    loadRecord(selectedId);
  }, [selectedId]);

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to permanently delete this profile and all its files?")) {
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/profile/${id}`, { method: "DELETE" });
      const d = await res.json();
      if (d.ok) {
        setSelectedId(null);
        setRecord(null);
        loadProfiles();
      } else {
        alert("Failed to delete: " + (d.error || "Unknown error"));
      }
    } catch (e) {
      alert("Error deleting profile: " + String(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-cream">
      <header className="sticky top-0 z-10 border-b border-line bg-surface/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div>
            <p className="font-display text-lg text-ink">Blind Date · Admin Control Panel</p>
            <p className="text-xs text-ink-muted">
              {items ? `${items.length} registration${items.length === 1 ? "" : "s"}` : "Loading…"}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={loadProfiles}
              disabled={loading}
              className="rounded-full border border-line px-3 py-1 text-xs font-medium text-ink hover:border-gold"
            >
              🔄 Refresh
            </button>
            <Link href="/" className="text-sm font-medium text-gold hover:text-gold-hover">
              View site →
            </Link>
          </div>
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
                    {lbl(it.gender)} · {it.phone}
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
              Select a registration to view details or perform admin actions.
            </p>
          ) : !record ? (
            <p className="text-sm text-ink-muted">Loading profile details…</p>
          ) : (
            <Detail
              record={record}
              onReload={() => {
                loadRecord(selectedId);
                loadProfiles();
              }}
              onDelete={() => handleDelete(selectedId)}
            />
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

function Detail({
  record,
  onReload,
  onDelete,
}: {
  record: ProfileRecord;
  onReload: () => void;
  onDelete: () => void;
}) {
  const i = record.input;
  const [regenerating, setRegenerating] = useState(false);
  const [editing, setEditing] = useState(false);
  const [newFullName, setNewFullName] = useState(i.fullName);
  const [newNickName, setNewNickName] = useState(i.nickName);
  const [newPhone, setNewPhone] = useState(i.phone);
  const [newPhoto, setNewPhoto] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  const [sendingWhatsapp, setSendingWhatsapp] = useState(false);

  useEffect(() => {
    setNewFullName(i.fullName);
    setNewNickName(i.nickName);
    setNewPhone(i.phone);
    setNewPhoto(null);
  }, [record]);

  const handleRegeneratePhoto = async () => {
    setRegenerating(true);
    try {
      const res = await fetch(`/api/admin/profile/${record.id}/regenerate`, { method: "POST" });
      const d = await res.json();
      if (d.ok) {
        alert("✨ Disney cartoon avatar regenerated successfully!");
        onReload();
      } else {
        alert("Failed to regenerate: " + (d.error || "Unknown error"));
      }
    } catch (e) {
      alert("Error regenerating photo: " + String(e));
    } finally {
      setRegenerating(false);
    }
  };

  const handleSaveEdit = async () => {
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append("fullName", newFullName);
      fd.append("nickName", newNickName);
      fd.append("phone", newPhone);
      if (newPhoto) fd.append("photo", newPhoto);

      const res = await fetch(`/api/admin/profile/${record.id}`, { method: "PUT", body: fd });
      const d = await res.json();
      if (d.ok) {
        alert("Profile details updated!");
        setEditing(false);
        onReload();
      } else {
        alert("Failed to update: " + (d.error || "Unknown error"));
      }
    } catch (e) {
      alert("Error updating profile: " + String(e));
    } finally {
      setSaving(false);
    }
  };

  const handleResummarise = async () => {
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/profile/${record.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const d = await res.json();
      if (d.ok) {
        alert("✨ Profile re-summarised with Kie.ai Gemini 3 Flash!");
        onReload();
      } else {
        alert("Failed to resummarise: " + (d.error || "Unknown error"));
      }
    } catch (e) {
      alert("Error resummarising profile: " + String(e));
    } finally {
      setSaving(false);
    }
  };

  const handleResendWhatsapp = async () => {
    setSendingWhatsapp(true);
    try {
      const res = await fetch(`/api/admin/profile/${record.id}/send-whatsapp`, { method: "POST" });
      const d = await res.json();
      if (d.ok) {
        alert("📲 Profile PDF successfully sent to WhatsApp (" + record.input.phone + ")!");
        onReload();
      } else {
        alert("Failed to send WhatsApp: " + (d.error || "Unknown error"));
      }
    } catch (e) {
      alert("Error sending WhatsApp: " + String(e));
    } finally {
      setSendingWhatsapp(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Top Admin Action Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gold bg-gold/10 p-4">
        <div>
          <p className="font-semibold text-ink">Admin Quick Actions</p>
          <p className="text-xs text-ink-muted">Regenerate Disney avatar, resummarise via Gemini 3 Flash, send WhatsApp, edit details, or delete.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleRegeneratePhoto}
            disabled={regenerating}
            className="flex items-center gap-1.5 rounded-full bg-berry px-4 py-2 text-xs font-semibold text-cream hover:bg-berry-deep disabled:opacity-50"
          >
            {regenerating ? "🎨 Generating Avatar…" : "✨ Regenerate Disney Photo"}
          </button>
          <button
            onClick={handleResummarise}
            disabled={saving}
            className="flex items-center gap-1.5 rounded-full bg-gold px-4 py-2 text-xs font-semibold text-ink hover:bg-gold-hover disabled:opacity-50"
          >
            {saving ? "⏳ Resummarising…" : "🧠 Resummarise (Gemini 3 Flash)"}
          </button>
          <button
            onClick={handleResendWhatsapp}
            disabled={sendingWhatsapp}
            className="flex items-center gap-1.5 rounded-full bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
          >
            {sendingWhatsapp ? "📲 Sending WhatsApp…" : "📲 Resend WhatsApp"}
          </button>
          <button
            onClick={() => setEditing(!editing)}
            className="rounded-full border border-line bg-surface px-4 py-2 text-xs font-semibold text-ink hover:border-gold"
          >
            {editing ? "Cancel Edit" : "✏️ Edit Info & Photo"}
          </button>
          <button
            onClick={onDelete}
            className="rounded-full bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700"
          >
            🗑️ Delete Profile
          </button>
        </div>
      </div>

      {/* Inline Edit Form */}
      {editing && (
        <div className="space-y-4 rounded-2xl border border-gold bg-surface p-5 shadow-lg">
          <h3 className="font-display text-lg text-ink">Edit Profile Info & Replace Photo</h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase text-ink-muted">Full Name</label>
              <input
                type="text"
                value={newFullName}
                onChange={(e) => setNewFullName(e.target.value)}
                className="mt-1 w-full rounded-xl border border-line bg-cream px-3 py-2 text-sm text-ink outline-none focus:border-coral"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-ink-muted">Nick Name</label>
              <input
                type="text"
                value={newNickName}
                onChange={(e) => setNewNickName(e.target.value)}
                className="mt-1 w-full rounded-xl border border-line bg-cream px-3 py-2 text-sm text-ink outline-none focus:border-coral"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-ink-muted">WhatsApp Phone Number</label>
              <input
                type="text"
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value)}
                placeholder="08… or 62…"
                className="mt-1 w-full rounded-xl border border-line bg-cream px-3 py-2 text-sm text-ink outline-none focus:border-coral"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-ink-muted">Replace Original Selfie Photo</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setNewPhoto(e.target.files?.[0] ?? null)}
                className="mt-1 text-xs text-ink-muted"
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button
              onClick={() => setEditing(false)}
              className="rounded-full border border-line px-4 py-2 text-xs font-medium text-ink hover:border-gold"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveEdit}
              disabled={saving}
              className="rounded-full bg-berry px-5 py-2 text-xs font-semibold text-cream hover:bg-berry-deep disabled:opacity-50"
            >
              {saving ? "Saving…" : "Save Changes"}
            </button>
          </div>
        </div>
      )}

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
        <PhotoCard label="Public avatar (masked Disney cartoon)" src={record.avatarPath} />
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
