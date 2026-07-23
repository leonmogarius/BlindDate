import { config } from "./config";

/**
 * kie.ai — Flux Kontext image-editing client.
 *
 * Docs (OpenAPI provided):
 *   POST {baseUrl}/api/v1/flux/kontext/generate
 *     body: { prompt, inputImage, aspectRatio, model, outputFormat,
 *             enableTranslation, promptUpsampling, safetyTolerance }
 *     resp: { code: 200, msg, data: { taskId } }
 *   GET  {baseUrl}/api/v1/flux/kontext/record-info?taskId=<id>
 *     resp: { code: 200, data: { successFlag, response: { resultImageUrl,
 *             originImageUrl }, errorMessage, errorCode } }
 *       successFlag: 0 GENERATING · 1 SUCCESS · 2 CREATE_TASK_FAILED · 3 GENERATE_FAILED
 *
 * `inputImage` MUST be a publicly reachable URL (see storage.publishTemp).
 * We request outputFormat "jpeg" so pdfkit can embed the result.
 */

const GENERATE_PATH = "/api/v1/flux/kontext/generate";
const RECORD_PATH = "/api/v1/flux/kontext/record-info";

const AVATAR_PROMPT =
  "Transform this person into a warm, friendly 3D Disney/Pixar-style animated " +
  "character portrait. Keep their general hairstyle, build, and mood, but render " +
  "fully stylised and non-photorealistic: soft cinematic lighting, smooth shading, " +
  "head-and-shoulders composition, plain warm neutral background. The result should " +
  "be a charming cartoon avatar that masks their true identity.";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

interface GenerateResponse {
  code?: number;
  msg?: string;
  data?: { taskId?: string };
}

interface RecordResponse {
  code?: number;
  msg?: string;
  data?: {
    successFlag?: number;
    response?: { resultImageUrl?: string; originImageUrl?: string };
    errorMessage?: string;
    errorCode?: number;
  };
}

export async function generateAvatar(
  photoUrl: string,
): Promise<{ imageUrl: string; taskId: string }> {
  const res = await fetch(`${config.kie.baseUrl}${GENERATE_PATH}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.kie.apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      prompt: AVATAR_PROMPT,
      inputImage: photoUrl,
      aspectRatio: "1:1",
      model: config.kie.imageModel,
      outputFormat: "jpeg",
      enableTranslation: false,
      promptUpsampling: false,
      safetyTolerance: 2,
    }),
  });

  if (!res.ok) {
    throw new Error(`kie generate failed (${res.status}): ${await res.text()}`);
  }

  const json = (await res.json()) as GenerateResponse;
  if (json.code !== 200) {
    throw new Error(`kie generate rejected: ${json.msg ?? JSON.stringify(json)}`);
  }
  const taskId = json.data?.taskId;
  if (!taskId) {
    throw new Error(`kie generate returned no taskId: ${JSON.stringify(json)}`);
  }

  const imageUrl = await pollForImage(taskId);
  return { imageUrl, taskId };
}

async function pollForImage(
  taskId: string,
  timeoutMs = 180_000,
  intervalMs = 4_000,
): Promise<string> {
  const deadline = Date.now() + timeoutMs;

  while (Date.now() < deadline) {
    await sleep(intervalMs);
    const url = `${config.kie.baseUrl}${RECORD_PATH}?taskId=${encodeURIComponent(taskId)}`;
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${config.kie.apiKey}` },
    });
    if (!res.ok) continue;

    const json = (await res.json()) as RecordResponse;
    if (json.code === 200 && json.data) {
      const flag = json.data.successFlag;
      if (flag === 1 && json.data.response?.resultImageUrl) {
        return json.data.response.resultImageUrl;
      }
      if (flag === 2 || flag === 3) {
        throw new Error(
          `kie task ${taskId} failed (flag ${flag}): ${json.data.errorMessage ?? "no message"}`,
        );
      }
      // flag 0 → still generating, keep polling
    }
  }

  throw new Error(`kie task ${taskId} timed out after ${timeoutMs / 1000}s`);
}
