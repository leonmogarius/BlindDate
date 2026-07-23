import { randomUUID } from "crypto";
import { config, kieMock, geminiMock, evolutionMock } from "./config";
import { INTERESTS, PERSONALITIES } from "./formConfig";
import {
  ensureDirs,
  saveOriginalPhoto,
  publishTemp,
  unpublishTemp,
  saveProfileAsset,
  writeRecord,
  fetchToBuffer,
  placeholderAvatarSvg,
  rasterExt,
} from "./storage";
import { generateAvatar } from "./kie";
import { summarise, mockSummary, type SummaryResult } from "./summary";
import { sendDocument } from "./evolution";
import { buildProfilePdf } from "./pdf";
import { ageFromDob } from "./types";
import type {
  RegistrationInput,
  ProfileRecord,
  ProfilePreview,
  ProfileStatus,
  InterestPill,
} from "./types";

const WHATSAPP_CAPTION =
  "Here's your curated Blind Date profile from Bona Ventura ✨\n\n" +
  "Keep it somewhere safe — your full name, photo, and personal details stay " +
  "private with us, and your identity is verified only in person. We can't wait " +
  "to welcome you to the Skybar.";

function photoExt(mime: string, name: string): string {
  if (mime.includes("png")) return "png";
  if (mime.includes("webp")) return "webp";
  if (mime.includes("gif")) return "gif";
  if (name.toLowerCase().endsWith(".png")) return "png";
  return "jpg";
}

function interestPills(ids: string[]): InterestPill[] {
  return ids
    .map((id) => INTERESTS.find((i) => i.id === id))
    .filter((i): i is (typeof INTERESTS)[number] => Boolean(i))
    .map((i) => ({ emoji: i.emoji ?? "•", label: i.label }));
}

function personalityLabel(id: string): string {
  return PERSONALITIES.find((p) => p.id === id)?.label ?? "";
}

export async function runPipeline(
  input: RegistrationInput,
): Promise<{ record: ProfileRecord; preview: ProfilePreview }> {
  await ensureDirs();
  const id = randomUUID();
  const ext = photoExt(input.photo.type, input.photo.name);
  const age = ageFromDob(input.dob);
  const pills = interestPills(input.interests);
  const personality = personalityLabel(input.personality);

  // 1. Original photo — private (KYC only)
  const originalPhotoPath = await saveOriginalPhoto(id, input.photo.buffer, ext);

  // 2. Masked avatar via kie.ai (degrades to mock on failure / missing key)
  let avatarBuffer: Buffer | null = null;
  let avatarUrlPath = "";
  let avatarExt = "svg";
  let avatarStep: "live" | "mock" = "mock";

  if (!kieMock()) {
    const temp = await publishTemp(id, input.photo.buffer, ext, config.publicBaseUrl);
    try {
      const { imageUrl } = await generateAvatar(temp.publicUrl);
      const fetched = await fetchToBuffer(imageUrl);
      avatarExt = rasterExt(fetched.contentType, "jpg");
      avatarBuffer = fetched.buffer;
      const saved = await saveProfileAsset(id, `avatar.${avatarExt}`, fetched.buffer);
      avatarUrlPath = saved.urlPath;
      avatarStep = "live";
    } catch (err) {
      console.error("[pipeline] kie avatar failed, falling back to mock:", err);
    } finally {
      await unpublishTemp(temp.absPath);
    }
  }
  if (avatarStep === "mock") {
    const svg = Buffer.from(placeholderAvatarSvg());
    const saved = await saveProfileAsset(id, "avatar.svg", svg);
    avatarUrlPath = saved.urlPath;
  }

  // 3. AI summary (degrades to template on failure / missing key)
  let summary: SummaryResult;
  let summaryStep: "live" | "mock" = "live";
  if (!geminiMock()) {
    try {
      summary = await summarise(input);
    } catch (err) {
      console.error("[pipeline] Gemini summary failed, falling back to mock:", err);
      summary = mockSummary(input);
      summaryStep = "mock";
    }
  } else {
    summary = mockSummary(input);
    summaryStep = "mock";
  }

  // 4. Build PDF (pdfkit can't embed webp — placeholder in that rare case)
  const pdfAvatar = avatarExt === "webp" ? null : avatarBuffer;
  const pdf = await buildProfilePdf({
    avatarBuffer: pdfAvatar,
    nickName: input.nickName,
    age,
    gender: input.gender,
    personality,
    summary: summary.summary,
    interests: pills,
  });
  const pdfSaved = await saveProfileAsset(id, "profile.pdf", pdf);

  // 5. Deliver via WhatsApp (Evolution). Failure is recorded, not fatal.
  let whatsappSent = false;
  let whatsappStep: "live" | "mock" = "mock";
  if (!evolutionMock()) {
    try {
      const res = await sendDocument({
        phone: input.phone,
        pdf,
        fileName: "BonaVentura-BlindDate-Profile.pdf",
        caption: WHATSAPP_CAPTION,
      });
      whatsappSent = res.ok;
      whatsappStep = "live";
    } catch (err) {
      console.error("[pipeline] Evolution send failed:", err);
      whatsappSent = false;
      whatsappStep = "live";
    }
  }

  const status: ProfileStatus =
    avatarStep === "mock" && summaryStep === "mock" && whatsappStep === "mock"
      ? "mocked"
      : "completed";

  const { photo, ...inputWithoutPhoto } = input;
  const record: ProfileRecord = {
    id,
    createdAt: new Date().toISOString(),
    input: { ...inputWithoutPhoto, photoName: photo.name },
    age,
    summary: summary.summary,
    traits: summary.traits,
    avatarPath: avatarUrlPath,
    originalPhotoPath,
    pdfPath: pdfSaved.urlPath,
    status,
    steps: { avatar: avatarStep, summary: summaryStep, whatsapp: whatsappStep },
  };
  await writeRecord(record);

  const preview: ProfilePreview = {
    profileId: id,
    nickName: input.nickName,
    age,
    gender: input.gender,
    summary: summary.summary,
    traits: summary.traits,
    interests: pills,
    personality: input.personality,
    avatarUrl: avatarUrlPath,
    pdfUrl: pdfSaved.urlPath,
    status,
    whatsappSent,
  };

  return { record, preview };
}
