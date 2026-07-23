import { config } from "./config";

/**
 * Evolution API — sends the generated PDF to the participant's WhatsApp.
 *
 * endpoint: POST {baseUrl}{sendPath}/{instance}   (sendPath default "/message/send-media")
 *   header: apikey: <global apikey>
 *   body:   { number, mediatype: "document", mimetype, media: <base64>,
 *             fileName, caption, delay }
 *
 * `number` is the phone in international format, digits only (no +, no @c.us).
 * Evolution v2 uses "/chat/send-media" instead — set EVOLUTION_SEND_PATH if so.
 */

/** Normalise a phone to international digits only. */
export function normalisePhone(raw: string): string {
  return raw.replace(/[^\d]/g, "");
}

export async function sendDocument(input: {
  phone: string;
  pdf: Buffer;
  fileName: string;
  caption: string;
}): Promise<{ ok: boolean; response?: unknown }> {
  const number = normalisePhone(input.phone);
  if (number.length < 8) {
    throw new Error(`Invalid phone number: ${input.phone}`);
  }

  const url = `${config.evolution.baseUrl}${config.evolution.sendPath}/${config.evolution.instance}`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      apikey: config.evolution.apiKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      number,
      mediatype: "document",
      mimetype: "application/pdf",
      media: input.pdf.toString("base64"),
      fileName: input.fileName,
      caption: input.caption,
      delay: 1200,
    }),
  });

  const responseText = await res.text();
  let response: unknown = responseText;
  try {
    response = JSON.parse(responseText);
  } catch {
    /* keep raw text */
  }

  if (!res.ok) {
    throw new Error(`Evolution send failed (${res.status}): ${responseText.slice(0, 300)}`);
  }

  return { ok: true, response };
}
