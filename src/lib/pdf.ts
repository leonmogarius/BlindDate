import PDFDocument from "pdfkit";
import type { Gender, InterestPill, Localized } from "./types";

/**
 * Builds the single-page participant profile PDF — Warm Connection luxury card style.
 *
 * Layout (A4 portrait): warm cream ground, luxury header (Bona Ventura Skybar),
 * circular masked avatar with dual gold/berry accent rings, nickname, badge strip,
 * clean non-broken interest pills (bullet vector accents), and an expanded bilingual
 * personality summary card (English + Bahasa Indonesia).
 *
 * PRIVACY: public-safe. NEVER contains full name, DOB, phone, ethnicity
 * preferences, dealbreakers, or ideal-match text.
 */

const PAGE = { w: 595.28, h: 841.89 };
const M = 54; // side margin
const CONTENT_W = PAGE.w - M * 2;

const C = {
  cream: "#faf6f0",
  surfaceCard: "#f5eee4",
  berry: "#8e2d45",
  berryDeep: "#6a1f32",
  gold: "#c89214",
  goldSoft: "#d4af37",
  goldTint: "#f5ebd7",
  goldLine: "#e0c480",
  ink: "#1d1916",
  inkSoft: "#59524a",
  inkMuted: "#8c8276",
  line: "#e3d8c8",
};

type Doc = InstanceType<typeof PDFDocument>;

export interface ProfilePdfInput {
  avatarBuffer: Buffer | null;
  nickName: string;
  age: number;
  gender: Gender;
  personality: string;
  summary: Localized;
  interests: InterestPill[];
}

export async function buildProfilePdf(input: ProfilePdfInput): Promise<Buffer> {
  const doc = new PDFDocument({ size: [PAGE.w, PAGE.h], margin: 0 });
  const chunks: Buffer[] = [];
  doc.on("data", (c: Buffer) => chunks.push(c));
  const done = new Promise<Buffer>((resolve) =>
    doc.on("end", () => resolve(Buffer.concat(chunks))),
  );

  const cx = PAGE.w / 2;

  // Ground
  doc.rect(0, 0, PAGE.w, PAGE.h).fill(C.cream);

  // ── Header Letterhead ───────────────────────────────────────────────────
  doc.fillColor(C.berry).font("Times-Bold").fontSize(22).text("Bona Ventura", M, 38, {
    width: 300,
    align: "left",
  });
  doc
    .fillColor(C.gold)
    .font("Helvetica-Bold")
    .fontSize(8)
    .text("SKYBAR  ·  TANJUNG PINANG", M, 64, { width: 300, align: "left", characterSpacing: 2.5 });

  doc
    .fillColor(C.gold)
    .font("Helvetica-Bold")
    .fontSize(8)
    .text("CURATED PROFILE", M, 42, { width: CONTENT_W, align: "right", characterSpacing: 2.5 });
  doc
    .fillColor(C.berry)
    .font("Times-Italic")
    .fontSize(12)
    .text("Blind Date Dinner", M, 57, { width: CONTENT_W, align: "right" });

  // Double accent rules
  doc.rect(M, 88, CONTENT_W, 1.5).fill(C.berry);
  doc.rect(M, 91.5, CONTENT_W, 0.8).fillColor(C.goldSoft).fill(C.goldSoft);

  // ── Avatar ──────────────────────────────────────────────────────────────
  const ar = 58;
  const ay = 162;
  if (input.avatarBuffer) {
    doc.save();
    doc.circle(cx, ay, ar).clip();
    doc.image(input.avatarBuffer, cx - ar, ay - ar, {
      width: ar * 2,
      height: ar * 2,
      fit: [ar * 2, ar * 2],
    });
    doc.restore();
    doc.lineWidth(2.5).circle(cx, ay, ar + 3).strokeColor(C.gold).stroke();
    doc.lineWidth(1).circle(cx, ay, ar + 7).strokeColor(C.berry).stroke();
  } else {
    doc.lineWidth(2.5).circle(cx, ay, ar).strokeColor(C.gold).stroke();
    doc.lineWidth(1).circle(cx, ay, ar - 6).strokeColor(C.berry).stroke();
    doc
      .fillColor(C.berry)
      .font("Times-Bold")
      .fontSize(32)
      .text("BV", 0, ay - 16, { align: "center", width: PAGE.w });
  }

  // ── Nick Name ───────────────────────────────────────────────────────────
  let y = ay + ar + 18;
  if (input.nickName.trim()) {
    doc
      .fillColor(C.ink)
      .font("Times-Bold")
      .fontSize(23)
      .text(input.nickName.trim(), 0, y, { align: "center", width: PAGE.w });
    y += 28;
  }

  // ── Age · Gender · Personality Tag Strip ────────────────────────────────
  const genderLabel = input.gender.charAt(0).toUpperCase() + input.gender.slice(1);
  const parts = [`AGE ${input.age}`, genderLabel.toUpperCase()];
  if (input.personality) parts.push(input.personality.toUpperCase());

  doc
    .fillColor(C.gold)
    .font("Helvetica-Bold")
    .fontSize(10.5)
    .text(parts.join("    ·    "), 0, y, { align: "center", width: PAGE.w, characterSpacing: 1.5 });
  y += 22;

  // ── Passions & Interests (Clean Pills, No Broken Emojis) ─────────────────
  if (input.interests.length > 0) {
    doc
      .fillColor(C.berry)
      .font("Helvetica-Bold")
      .fontSize(7.5)
      .text("PASSIONS & INTERESTS", 0, y + 2, { align: "center", width: PAGE.w, characterSpacing: 2 });
    y += 16;
    const rows = drawInterestPills(doc, input.interests, cx, y + 2);
    y += rows * 24 + 12;
  }

  // ── Bilingual Personality Summary Card ──────────────────────────────────
  const cardX = M;
  const cardW = CONTENT_W;
  const cardY = Math.max(y + 4, 330);
  const innerPad = 20;

  // Measure exact text heights including lineGap
  doc.font("Times-Roman").fontSize(9.5);
  const enHeight = doc.heightOfString(input.summary.en, {
    width: cardW - innerPad * 2,
    align: "left",
    lineGap: 2,
  });

  doc.font("Times-Italic").fontSize(9.5);
  const idHeight = doc.heightOfString(input.summary.id, {
    width: cardW - innerPad * 2,
    align: "left",
    lineGap: 2,
  });

  const cardH = innerPad + 12 + enHeight + 12 + 1 + 12 + 12 + idHeight + innerPad;

  doc.roundedRect(cardX, cardY, cardW, cardH, 10).fill(C.surfaceCard);
  doc.roundedRect(cardX, cardY, cardW, cardH, 10).strokeColor(C.line).lineWidth(1).stroke();
  doc.roundedRect(cardX + 3, cardY + 3, cardW - 6, cardH - 6, 8).strokeColor(C.goldLine).lineWidth(0.5).stroke();

  let cy = cardY + innerPad;
  doc
    .fillColor(C.berry)
    .font("Helvetica-Bold")
    .fontSize(8)
    .text("ABOUT PARTICIPANT  (AI EVALUATED)", cardX + innerPad, cy, { align: "left", characterSpacing: 1.5 });
  cy += 14;

  doc
    .fillColor(C.ink)
    .font("Times-Roman")
    .fontSize(9.5)
    .lineGap(2)
    .text(input.summary.en, cardX + innerPad, cy, {
      width: cardW - innerPad * 2,
      align: "left",
    });
  cy += enHeight + 12;

  // Gold accent divider
  doc.rect(cardX + innerPad, cy, cardW - innerPad * 2, 0.8).fill(C.goldSoft);
  cy += 12;

  doc
    .fillColor(C.gold)
    .font("Helvetica-Bold")
    .fontSize(8)
    .text("TENTANG PESERTA  (EVALUASI AI)", cardX + innerPad, cy, { align: "left", characterSpacing: 1.5 });
  cy += 14;

  doc
    .fillColor(C.inkSoft)
    .font("Times-Italic")
    .fontSize(9.5)
    .lineGap(2)
    .text(input.summary.id, cardX + innerPad, cy, {
      width: cardW - innerPad * 2,
      align: "left",
    });

  // ── Footer ───────────────────────────────────────────────────────────────
  const footY = PAGE.h - 54;
  doc.rect(M, footY, CONTENT_W, 0.8).fill(C.line);
  doc.rect(M, footY + 1.8, CONTENT_W, 0.4).fill(C.goldSoft);

  doc
    .fillColor(C.berry)
    .font("Helvetica-Bold")
    .fontSize(8)
    .text("Bona Ventura Skybar  ·  Tanjung Pinang", 0, footY + 10, {
      align: "center",
      width: PAGE.w,
      characterSpacing: 1.5,
    });
  doc
    .fillColor(C.inkMuted)
    .font("Helvetica")
    .fontSize(7)
    .text("Matchmaking Profile Card  ·  Identity Verified In Person", 0, footY + 23, {
      align: "center",
      width: PAGE.w,
    });

  doc.end();
  return done;
}

/** Draws clean interest pills wrapping to multiple rows. Strips raw emojis to avoid PDF font glyph corruption. */
function drawInterestPills(doc: Doc, interests: InterestPill[], cx: number, startY: number): number {
  const list = interests.slice(0, 6);
  doc.font("Helvetica-Bold").fontSize(8.5);
  const gap = 8;
  const padInner = 20;
  const maxRowW = CONTENT_W;

  // Clean label without emojis
  const cleanItems = list.map((it) => {
    const cleanLabel = it.label.replace(/[\u{1F300}-\u{1F9FF}]/gu, "").trim();
    return cleanLabel || it.label;
  });

  const widths = cleanItems.map((lbl) => doc.widthOfString(`•  ${lbl}`) + padInner);

  const rows: { label: string; w: number }[][] = [];
  let row: { label: string; w: number }[] = [];
  let rowW = 0;
  cleanItems.forEach((label, i) => {
    const w = widths[i];
    const addW = w + (row.length ? gap : 0);
    if (row.length && rowW + addW > maxRowW) {
      rows.push(row);
      row = [];
      rowW = 0;
    }
    row.push({ label, w });
    rowW += addW;
  });
  if (row.length) rows.push(row);

  const rowH = 18;
  const rowGap = 6;
  rows.forEach((r, ri) => {
    const totalW = r.reduce((a, x) => a + x.w, 0) + gap * (r.length - 1);
    let x = cx - totalW / 2;
    const y = startY + ri * (rowH + rowGap);
    r.forEach(({ label, w }) => {
      // Rounded pill ground & border
      doc
        .roundedRect(x, y - rowH / 2, w, rowH, rowH / 2)
        .fill(C.goldTint)
        .strokeColor(C.gold)
        .lineWidth(0.8)
        .stroke();

      // Clean label
      doc
        .fillColor(C.berry)
        .font("Helvetica-Bold")
        .fontSize(8)
        .text(`•  ${label}`, x, y - 3, { width: w, align: "center" });
      x += w + gap;
    });
  });

  return rows.length;
}
