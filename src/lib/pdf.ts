import PDFDocument from "pdfkit";
import type { Gender, InterestPill, Localized } from "./types";

/**
 * Builds the single-page participant profile PDF — professional letterhead style.
 *
 * Layout (A4 portrait): cream ground, compact letterhead (wordmark + gold rule),
 * circular masked avatar, nick name, "Age · Gender · Personality", interest pills,
 * then a bilingual summary card (English + Bahasa Indonesia).
 *
 * PRIVACY: public-safe. NEVER contains full name, DOB, phone, ethnicity
 * preferences, dealbreakers, or ideal-match text. The summary is the AI's own
 * prose (never a recap of the user's raw answers).
 *
 * pdfkit centers text within [x, x+width]; full-page centered text uses x=0.
 */

const PAGE = { w: 595.28, h: 841.89 };
const M = 64; // side margin
const CONTENT_W = PAGE.w - M * 2;

const C = {
  cream: "#faf8f5",
  surfaceAlt: "#f5f0ea",
  forest: "#1e3923",
  forestDeep: "#16291a",
  gold: "#c89214",
  goldSoft: "#d4af37",
  goldTint: "#f3e6c4",
  ink: "#1a1814",
  inkSoft: "#6b6560",
  inkMuted: "#9c958d",
  line: "#e8e3dc",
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

  // ── Letterhead (compact) ────────────────────────────────────────────────
  doc.fillColor(C.forest).font("Times-Bold").fontSize(20).text("Bona Ventura", M, 42, {
    width: 300,
    align: "left",
  });
  doc
    .fillColor(C.gold)
    .font("Helvetica-Bold")
    .fontSize(7.5)
    .text("SKYBAR  ·  TANJUNG PINANG", M, 66, { width: 300, align: "left", characterSpacing: 3 });

  doc
    .fillColor(C.gold)
    .font("Helvetica-Bold")
    .fontSize(7.5)
    .text("CURATED  PROFILE", M, 46, { width: CONTENT_W, align: "right", characterSpacing: 3 });
  doc
    .fillColor(C.inkSoft)
    .font("Times-Italic")
    .fontSize(11)
    .text("Blind Date", M, 60, { width: CONTENT_W, align: "right" });

  // double gold rule
  doc.rect(M, 92, CONTENT_W, 1).fill(C.gold);
  doc.rect(M, 95.5, CONTENT_W, 0.5).fillColor(C.goldSoft).fill(C.goldSoft);

  // ── Avatar ──────────────────────────────────────────────────────────────
  const ar = 60;
  const ay = 168;
  if (input.avatarBuffer) {
    doc.save();
    doc.circle(cx, ay, ar).clip();
    doc.image(input.avatarBuffer, cx - ar, ay - ar, {
      width: ar * 2,
      height: ar * 2,
      fit: [ar * 2, ar * 2],
    });
    doc.restore();
    doc.lineWidth(2.5).circle(cx, ay, ar + 4).strokeColor(C.gold).stroke();
  } else {
    doc.lineWidth(2).circle(cx, ay, ar).strokeColor(C.gold).stroke();
    doc.lineWidth(0.8).circle(cx, ay, ar - 7).strokeColor(C.goldSoft).stroke();
    doc
      .fillColor(C.gold)
      .font("Times-Bold")
      .fontSize(34)
      .text("BV", 0, ay - 18, { align: "center", width: PAGE.w });
  }

  // ── Nick name ───────────────────────────────────────────────────────────
  let y = ay + ar + 16;
  if (input.nickName.trim()) {
    doc
      .fillColor(C.ink)
      .font("Times-Bold")
      .fontSize(22)
      .text(input.nickName.trim(), 0, y, { align: "center", width: PAGE.w });
    y += 27;
  }

  // ── Age · Gender · Personality ──────────────────────────────────────────
  const genderLabel = input.gender.charAt(0).toUpperCase() + input.gender.slice(1);
  const parts = [`Age ${input.age}`, genderLabel];
  if (input.personality) parts.push(input.personality.charAt(0).toUpperCase() + input.personality.slice(1));
  doc
    .fillColor(C.gold)
    .font("Helvetica-Bold")
    .fontSize(12)
    .text(parts.join("    ·    "), 0, y, { align: "center", width: PAGE.w, characterSpacing: 1 });
  y += 24;

  // ── Interest pills ──────────────────────────────────────────────────────
  if (input.interests.length > 0) {
    const rows = drawInterestPills(doc, input.interests, cx, y + 4);
    y += rows * 26 + 10;
  }

  // ── Summary card (bilingual) ────────────────────────────────────────────
  const cardX = M;
  const cardW = CONTENT_W;
  const cardY = Math.max(y + 6, 360);
  const innerPad = 26;

  // measure both paragraphs to size the card
  doc.font("Times-Roman").fontSize(11.5);
  const enHeight = doc.heightOfString(input.summary.en, { width: cardW - innerPad * 2, align: "left" });
  const idHeight = doc.heightOfString(input.summary.id, { width: cardW - innerPad * 2, align: "left" });
  const cardH = innerPad + 16 + enHeight + 24 + 0.8 + 16 + idHeight + innerPad;

  doc.roundedRect(cardX, cardY, cardW, cardH, 8).fill(C.surfaceAlt);
  doc.roundedRect(cardX, cardY, cardW, cardH, 8).strokeColor(C.line).lineWidth(1).stroke();

  let cy = cardY + innerPad;
  doc
    .fillColor(C.gold)
    .font("Helvetica-Bold")
    .fontSize(8)
    .text("ABOUT", cardX + innerPad, cy, { align: "left", characterSpacing: 2 });
  cy += 14;
  doc
    .fillColor(C.ink)
    .font("Times-Roman")
    .fontSize(11.5)
    .lineGap(2)
    .text(input.summary.en, cardX + innerPad, cy, { width: cardW - innerPad * 2, align: "left" });
  cy += enHeight + 16;

  // divider
  doc.rect(cardX + innerPad, cy, cardW - innerPad * 2, 0.8).fill(C.line);
  cy += 16;

  doc
    .fillColor(C.gold)
    .font("Helvetica-Bold")
    .fontSize(8)
    .text("TENTANG", cardX + innerPad, cy, { align: "left", characterSpacing: 2 });
  cy += 14;
  doc
    .fillColor(C.inkSoft)
    .font("Times-Italic")
    .fontSize(11.5)
    .lineGap(2)
    .text(input.summary.id, cardX + innerPad, cy, { width: cardW - innerPad * 2, align: "left" });

  // ── Footer ───────────────────────────────────────────────────────────────
  const footY = PAGE.h - 58;
  doc.rect(M, footY, CONTENT_W, 0.6).fill(C.line);
  doc
    .fillColor(C.inkMuted)
    .font("Helvetica")
    .fontSize(7.5)
    .text("Bona Ventura Skybar  ·  Tanjung Pinang", 0, footY + 9, {
      align: "center",
      width: PAGE.w,
      characterSpacing: 1,
    });
  doc
    .fillColor(C.inkMuted)
    .fontSize(7)
    .text("Your details are kept private. Identity is verified in person.", 0, footY + 23, {
      align: "center",
      width: PAGE.w,
    });

  doc.end();
  return done;
}

/** Draws interest pills, wrapping to multiple centered rows if too wide. Returns row count. */
function drawInterestPills(doc: Doc, interests: InterestPill[], cx: number, startY: number): number {
  const list = interests.slice(0, 5);
  doc.font("Helvetica-Bold").fontSize(8.5);
  const gap = 6;
  const padInner = 16;
  const maxRowW = CONTENT_W;
  const widths = list.map((i) => doc.widthOfString(`${i.emoji}  ${i.label}`) + padInner);

  const rows: { it: InterestPill; w: number }[][] = [];
  let row: { it: InterestPill; w: number }[] = [];
  let rowW = 0;
  list.forEach((it, i) => {
    const w = widths[i];
    const addW = w + (row.length ? gap : 0);
    if (row.length && rowW + addW > maxRowW) {
      rows.push(row);
      row = [];
      rowW = 0;
    }
    row.push({ it, w });
    rowW += addW;
  });
  if (row.length) rows.push(row);

  const rowH = 18;
  const rowGap = 7;
  rows.forEach((r, ri) => {
    const totalW = r.reduce((a, x) => a + x.w, 0) + gap * (r.length - 1);
    let x = cx - totalW / 2;
    const y = startY + ri * (rowH + rowGap);
    r.forEach(({ it, w }) => {
      doc
        .roundedRect(x, y - rowH / 2, w, rowH, rowH / 2)
        .fill(C.goldTint)
        .strokeColor(C.gold)
        .lineWidth(0.7)
        .stroke();
      doc
        .fillColor(C.forest)
        .font("Helvetica-Bold")
        .fontSize(8.5)
        .text(`${it.emoji}  ${it.label}`, x, y - 3, { width: w, align: "center" });
      x += w + gap;
    });
  });

  return rows.length;
}
