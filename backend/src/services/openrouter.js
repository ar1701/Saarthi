const { env } = require("../config/env");

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

function ensureApiKey() {
  if (!env.OPENROUTER_API_KEY) {
    const err = new Error(
      "OpenRouter API key is not configured. Please set OPENROUTER_API_KEY in your environment variables."
    );
    err.statusCode = 503;
    throw err;
  }
}

function getHeaders() {
  return {
    Authorization: `Bearer ${env.OPENROUTER_API_KEY}`,
    "Content-Type": "application/json",
    "HTTP-Referer": env.OPENROUTER_SITE_URL,
    "X-Title": env.OPENROUTER_APP_NAME,
  };
}

function languageInstruction(language = "English") {
  if (!language || language === "English") {
    return "Respond clearly in English. Format ALL math strictly with $...$ for inline math and $$...$$ for display math (never use \\( \\) or \\[ \\]).";
  }
  if (language === "Hinglish") {
    return "CRITICAL LANGUAGE REQUIREMENT: You MUST write your ENTIRE response in natural Hinglish (Hindi written in Latin/English script mixed with standard English technical terms). Do NOT respond only in English. Format ALL math strictly with $...$ for inline math and $$...$$ for display math (never use \\( \\) or \\[ \\]).";
  }
  return `CRITICAL LANGUAGE REQUIREMENT: You MUST write your ENTIRE response (all headings, explanations, labels, and conclusions) in ${language}. Keep only mathematical formulas, code syntax, and standard proper nouns in their original form. Do NOT reply in English. Format ALL math strictly with $...$ for inline math and $$...$$ for display math (never use \\( \\) or \\[ \\]).`;
}

async function chatCompletion({
  messages,
  model = env.OPENROUTER_MODEL,
  temperature = 0.6,
  maxTokens = 2048,
}) {
  ensureApiKey();

  const maxRetries = 2;
  let lastError;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const response = await fetch(OPENROUTER_URL, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({
          model,
          messages,
          temperature,
          max_tokens: maxTokens,
        }),
      });

      if (!response.ok) {
        const errorBody = await response.text().catch(() => "");
        const err = new Error(
          `OpenRouter API error (${response.status}): ${errorBody.slice(0, 240)}`
        );
        err.statusCode = response.status === 429 ? 429 : 502;
        throw err;
      }

      const data = await response.json();
      const content = data?.choices?.[0]?.message?.content;
      if (!content) {
        throw new Error("OpenRouter returned an empty response.");
      }
      return content;
    } catch (err) {
      lastError = err;
      if (attempt < maxRetries && (err.statusCode === 429 || err.statusCode === 502)) {
        await new Promise((r) => setTimeout(r, (attempt + 1) * 1000));
        continue;
      }
      throw err;
    }
  }

  throw lastError;
}

async function streamChatCompletion({
  messages,
  model = env.OPENROUTER_MODEL,
  temperature = 0.6,
  maxTokens = 2048,
  onChunk,
}) {
  ensureApiKey();

  const response = await fetch(OPENROUTER_URL, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify({
      model,
      messages,
      temperature,
      max_tokens: maxTokens,
      stream: true,
    }),
  });

  if (!response.ok || !response.body) {
    const errorBody = await response.text().catch(() => "");
    const err = new Error(
      `OpenRouter streaming error (${response.status}): ${errorBody.slice(0, 240)}`
    );
    err.statusCode = response.status === 429 ? 429 : 502;
    throw err;
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder("utf-8");
  let buffer = "";
  let fullText = "";

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() || "";

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed.startsWith("data:")) continue;
      const dataStr = trimmed.slice(5).trim();
      if (!dataStr || dataStr === "[DONE]") continue;

      try {
        const parsed = JSON.parse(dataStr);
        const delta = parsed?.choices?.[0]?.delta?.content;
        if (delta) {
          fullText += delta;
          if (onChunk) onChunk(delta);
        }
      } catch {
        // Ignore malformed SSE keep-alive chunks
      }
    }
  }

  return fullText;
}

function parseJsonFromLLM(text) {
  try {
    return JSON.parse(text);
  } catch {
    const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (fenced) {
      return JSON.parse(fenced[1].trim());
    }
    const objMatch = text.match(/\{[\s\S]*\}/);
    if (objMatch) {
      return JSON.parse(objMatch[0]);
    }
    throw new Error("Could not parse structured JSON from AI response.");
  }
}

async function visionCompletion({ prompt, buffer, mimeType, language = "English" }) {
  const base64 = buffer.toString("base64");
  const dataUrl = `data:${mimeType};base64,${base64}`;
  const langReminder =
    language && language !== "English"
      ? `\n\nIMPORTANT: Write your ENTIRE solution in ${language}.`
      : "";

  return chatCompletion({
    model: env.OPENROUTER_VISION_MODEL,
    messages: [
      {
        role: "system",
        content: `You are Saarthi, an expert visual tutor. Analyze the uploaded problem/image carefully, break it down step by step using Markdown, and format ALL mathematical equations strictly using $...$ for inline math and $$...$$ for block math (NEVER use \\( \\) or \\[ \\]). Highlight the final answer clearly. ${languageInstruction(language)}`,
      },
      {
        role: "user",
        content: [
          { type: "text", text: `${prompt}${langReminder}` },
          { type: "image_url", image_url: { url: dataUrl } },
        ],
      },
    ],
    temperature: 0.3,
    maxTokens: 2048,
  });
}

module.exports = {
  chatCompletion,
  streamChatCompletion,
  visionCompletion,
  parseJsonFromLLM,
  languageInstruction,
};
