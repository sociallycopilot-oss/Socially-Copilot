import { GoogleGenerativeAI } from "@google/generative-ai";

const MODEL_NAME = "gemini-2.0-flash";

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured");
  }

  return new GoogleGenerativeAI(apiKey);
}

const TONE_LABELS: Record<string, string> = {
  professional: "professional and polished",
  casual: "casual and conversational",
  friendly: "friendly and warm",
  witty: "witty and playful",
};

function toneInstruction(tone?: string) {
  const label = TONE_LABELS[tone ?? "professional"] ?? TONE_LABELS.professional;
  return `Write in a ${label} tone.`;
}

export async function generateCaption(prompt: string, tone?: string) {
  const genAI = getGeminiClient();
  const model = genAI.getGenerativeModel({ model: MODEL_NAME });

  const result = await model.generateContent(
    `${toneInstruction(tone)} Write a concise social media caption based on this prompt. Return only the caption text, no quotes or labels.\n\nPrompt: ${prompt}`
  );

  const text = result.response.text().trim();

  if (!text) {
    throw new Error("Gemini returned an empty caption");
  }

  return text;
}

export async function generatePostContent(prompt: string, tone?: string) {
  const genAI = getGeminiClient();
  const model = genAI.getGenerativeModel({ model: MODEL_NAME });

  const result = await model.generateContent(
    `${toneInstruction(tone)} Write a complete social media post based on this description. Return only the post text, no quotes or labels.\n\nDescription: ${prompt}`
  );

  const text = result.response.text().trim();

  if (!text) {
    throw new Error("Gemini returned empty post content");
  }

  return text;
}
