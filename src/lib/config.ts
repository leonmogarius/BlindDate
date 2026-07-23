/**
 * Central runtime configuration.
 *
 * Two kie.ai services power the pipeline:
 *   - Flux Kontext (image gen) — turns the photo into a masked cartoon avatar.
 *   - Gemini 3 Flash (chat) — writes the personality summary.
 * Both share one kie.ai API key. Each service degrades to a built-in "mock"
 * when its key is absent, so the app runs end-to-end with zero configuration.
 *
 * Privacy: never expose any of these to the client. This module is server-only.
 */

function bool(value: string | undefined, fallback = false): boolean {
  if (value === undefined) return fallback;
  return value === "1" || value.toLowerCase() === "true";
}

export const config = {
  /** Public base URL of THIS app (kie fetches a temporarily-hosted photo from it). */
  publicBaseUrl: process.env.PUBLIC_BASE_URL ?? "http://localhost:3000",

  kie: {
    apiKey: process.env.KIE_API_KEY ?? "",
    baseUrl: process.env.KIE_BASE_URL ?? "https://api.kie.ai",
    /** Flux Kontext model: "flux-kontext-pro" (standard) | "flux-kontext-max" (higher quality). */
    imageModel: process.env.KIE_IMAGE_MODEL ?? "flux-kontext-pro",
    forceMock: bool(process.env.KIE_MOCK),
  },

  gemini: {
    /** Defaults to the shared kie key if GEMINI_API_KEY is blank/missing. */
    apiKey: process.env.GEMINI_API_KEY || process.env.KIE_API_KEY || "",
    baseUrl: process.env.GEMINI_BASE_URL ?? "https://api.kie.ai",
    /** Model segment used in the path (.../models/<model>:streamGenerateContent). */
    model: process.env.GEMINI_MODEL ?? "gemini-3-flash-v1beta",
    forceMock: bool(process.env.GEMINI_MOCK),
  },

  evolution: {
    /** e.g. https://evolution.example.com */
    baseUrl: process.env.EVOLUTION_BASE_URL ?? "",
    apiKey: process.env.EVOLUTION_API_KEY ?? "",
    /** WhatsApp instance name, as configured in Evolution. */
    instance: process.env.EVOLUTION_INSTANCE ?? "",
    /**
     * Send-media path prefix (instance is appended). Evolution v2 uses
     * "/chat/send-media"; the common self-hosted v1.x build uses
     * "/message/send-media" (the default, which matches the 404 we saw).
     */
    sendPath: process.env.EVOLUTION_SEND_PATH ?? "/message/send-media",
    forceMock: bool(process.env.EVOLUTION_MOCK),
  },
};

export const kieMock = (): boolean =>
  config.kie.forceMock || config.kie.apiKey.length === 0;

export const geminiMock = (): boolean =>
  config.gemini.forceMock || config.gemini.apiKey.length === 0;

export const evolutionMock = (): boolean =>
  config.evolution.forceMock ||
  config.evolution.baseUrl.length === 0 ||
  config.evolution.instance.length === 0 ||
  config.evolution.apiKey.length === 0;

/** True when every step is mocked (full demo mode). */
export const fullyMocked = (): boolean =>
  kieMock() && geminiMock() && evolutionMock();
