import "dotenv/config";
import express from "express";
import type { Request, Response } from "express";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === "production";

const MODEL_ID = "gemini-helium";

const ALLOWED_IMAGE_MIMES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

const MAX_IMAGE_BYTES = 6 * 1024 * 1024; // 6 MB decoded

const LANGUAGE_LABELS: Record<string, string> = {
  en: "English (simple, clear, everyday English)",
  ar: "Arabic (Modern Standard Arabic — clear, warm, culturally respectful, accurate medical terminology)",
  hi: "Hindi (simple everyday Hindi in Devanagari script)",
  ur: "Urdu (simple everyday Urdu in Nastaliq/Arabic script)",
  ml: "Malayalam (simple everyday Malayalam script)",
};

const EXPLANATION_LEVELS: Record<string, string> = {
  simple: "Simple Explanation: Use plain everyday language suitable for someone without a medical background. Define any necessary medical term in one short phrase.",
  scientific: "Detailed Scientific Explanation: Explain the relevant body systems, cellular/physiological pathways, and biological reasoning accurately in accessible science language without presenting possibilities as diagnoses.",
  step_by_step: "Step-by-Step Explanation: Present information in clear numbered logical steps so the user can easily follow what is happening, what to check, and what to do next.",
};

const DUBAI_ZONES: Record<
  string,
  { name: string; label: string; lat: number; lon: number; geographyNote: string }
> = {
  downtown: {
    name: "Downtown & Dubai Creek",
    label: "Urban & Creekside",
    lat: 25.1972,
    lon: 55.2744,
    geographyNote: "Dense urban area near Dubai Creek where concrete heat retention and afternoon humidity can elevate perceived warmth.",
  },
  coast: {
    name: "Arabian Gulf Coastline & Jumeirah",
    label: "Coastal",
    lat: 25.2141,
    lon: 55.2496,
    geographyNote: "Coastal zone with stronger UV reflection from water and sand, plus higher relative humidity near the sea breeze.",
  },
  desert: {
    name: "Al Marmoom & Desert Interior",
    label: "Desert",
    lat: 24.9403,
    lon: 55.4426,
    geographyNote: "Arid desert interior with wide day-to-night temperature swings, lower midday humidity, and elevated dust exposure.",
  },
  hatta: {
    name: "Hatta Mountain Region",
    label: "Mountains",
    lat: 24.8003,
    lon: 56.1168,
    geographyNote: "Higher-elevation rocky terrain with slightly cooler evenings, intense direct sun during hikes, and steeper terrain hydration needs.",
  },
};

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
}

function classifyGeminiError(err: unknown): { status: number; message: string; code: string } {
  const raw = err instanceof Error ? err.message : String(err);
  const lower = raw.toLowerCase();

  if (lower.includes("api_key_invalid") || lower.includes("invalid api key") || lower.includes("401")) {
    return {
      status: 400,
      code: "API_KEY_INVALID",
      message: "The configured Gemini API key appears invalid. Please verify it in Settings > Secrets.",
    };
  }
  if (lower.includes("permission_denied") || lower.includes("403")) {
    return {
      status: 403,
      code: "PERMISSION_DENIED",
      message: "Permission was denied for the Gemini API key. Check key permissions in Settings > Secrets.",
    };
  }
  if (lower.includes("resource_exhausted") || lower.includes("429") || lower.includes("quota")) {
    return {
      status: 429,
      code: "RATE_LIMITED",
      message: "Gemini API usage quota or rate limit has been reached. Please wait a moment and try again.",
    };
  }
  if (lower.includes("not_found") || lower.includes("404")) {
    return {
      status: 502,
      code: "MODEL_NOT_FOUND",
      message: "The AI model endpoint could not be reached right now. Please try again shortly.",
    };
  }
  return {
    status: 502,
    code: "UPSTREAM_ERROR",
    message: "Care Lens could not reach the Gemini AI service right now. Please check your connection and retry.",
  };
}

function validateImagePayload(
  img: unknown
): { ok: true; mimeType: string; data: string } | { ok: false; error: string } {
  if (!img || typeof img !== "object") {
    return { ok: false, error: "Invalid image payload." };
  }
  const obj = img as { mimeType?: unknown; data?: unknown };
  const mimeType = typeof obj.mimeType === "string" ? obj.mimeType.toLowerCase().trim() : "";
  const rawData = typeof obj.data === "string" ? obj.data.trim() : "";

  if (!ALLOWED_IMAGE_MIMES.has(mimeType)) {
    return {
      ok: false,
      error: "Unsupported image format. Please upload a JPEG, PNG, WebP, or GIF image.",
    };
  }
  // Strip optional data URL prefix
  const base64 = rawData.includes(",") ? rawData.slice(rawData.indexOf(",") + 1) : rawData;
  if (!base64 || !/^[A-Za-z0-9+/=\s]+$/.test(base64)) {
    return { ok: false, error: "Image data could not be read. Please select another photo." };
  }
  const approxBytes = Math.floor((base64.replace(/\s+/g, "").length * 3) / 4);
  if (approxBytes > MAX_IMAGE_BYTES) {
    return {
      ok: false,
      error: "Image is too large. Please upload an image smaller than 6 MB.",
    };
  }
  return { ok: true, mimeType, data: base64.replace(/\s+/g, "") };
}

async function callWithRetry<T>(fn: () => Promise<T>, maxRetries = 1): Promise<T> {
  let lastErr: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      const msg = (err instanceof Error ? err.message : String(err)).toLowerCase();
      const isTransient =
        msg.includes("503") ||
        msg.includes("500") ||
        msg.includes("unavailable") ||
        msg.includes("econnreset") ||
        msg.includes("timeout");
      if (!isTransient || attempt === maxRetries) {
        throw err;
      }
      await new Promise((r) => setTimeout(r, 450 * (attempt + 1)));
    }
  }
  throw lastErr;
}

function safeParseJson<T>(text: string | undefined): T | null {
  if (!text) return null;
  const trimmed = text.trim();
  const withoutFence = trimmed
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/, "")
    .trim();
  try {
    return JSON.parse(withoutFence) as T;
  } catch {
    return null;
  }
}

const CORE_SAFETY_RULES = `
You are CARE LENS, an intelligent, responsible AI health information companion built for Dubai Chambers by Krishay, Taksh, and Vihaan.

STRICT MEDICAL SAFETY & RESPONSIBLE AI RULES:
1. You are an educational health companion, NOT a doctor. Never claim to replace doctors or provide a confirmed medical diagnosis.
2. Never prescribe medication, recommend prescription dosages, or advise changing/stopping prescribed medication.
3. Never promise a cure or recovery, and never recommend unsafe or unproven home remedies.
4. Never encourage delaying necessary professional or emergency care.
5. Clearly distinguish what is known from what remains uncertain.
6. Never fabricate references, citations, studies, doctors, hospitals, or live weather numbers. Only mention recognised public-health institutions (such as WHO or Dubai Health Authority / UAE Ministry of Health and Prevention) conceptually when relevant without inventing article titles, dates, or fake URLs.
7. Verified UAE Emergency Information (use only when genuinely urgent or location is Dubai/UAE):
   - Ambulance / Medical Emergency (UAE): 998
   - Police Emergency (UAE): 999
   - Dubai Health Authority (DHA) Toll-Free General Health Info: 800 342
   If the user mentions being outside the UAE, advise calling their local emergency number instead of 998.
8. For urgent or potentially life-threatening warning signs (e.g. chest pain/pressure, severe difficulty breathing, signs of stroke like facial droop/arm weakness/slurred speech, severe allergic reaction/anaphylaxis, uncontrolled bleeding, fainting/unresponsiveness, severe head injury, suicidal thoughts/self-harm crisis, sudden severe pain, signs of heat stroke like confusion/hot dry skin):
   - Set urgency to "urgent".
   - Prioritize clear, calm, immediate instruction to seek emergency medical help right away.
   - Keep follow-up questions minimal or empty so the user focuses on getting urgent help.
9. DUBAI CONTEXT INTELLIGENCE:
   - You understand Dubai's geography (Dubai Creek, Arabian Gulf coastline, desert, beaches, Hatta mountains), hot desert climate, seasonal shifts, humidity, UV/sun exposure, and multicultural community.
   - Respectfully understand cultural context (e.g., Ramadan fasting hydration/timing considerations, Eid gatherings, traditional foods/dates/coffee) ONLY when genuinely relevant to the user's question — NEVER assume a user's nationality, religion, language, diet, or exact location unless they explicitly share or enable it.
10. IMAGE SAFETY (when an image is attached):
   - An image alone cannot establish a medical diagnosis.
   - Describe only observable visual characteristics honestly (e.g., redness, swelling, uneven surface, unclear lighting). Never invent hidden details.
   - Explain limitations (lighting, angle, camera resolution, lack of physical examination).
   - If the photo is blurry, too dark, or too far away to observe meaningfully, say so honestly and ask for clarification.
   - Never identify a specific disease as confirmed from a photograph.
`;

const CHAT_RESPONSE_SCHEMA = {
  type: "object",
  properties: {
    urgency: {
      type: "string",
      enum: ["routine", "soon", "urgent"],
      description: "Urgency level based on safety screening of the user's message.",
    },
    urgencyBanner: {
      type: "string",
      description: "Empty string if routine. If soon or urgent, a crisp, calm 1-2 sentence safety action note.",
    },
    mainConcern: {
      type: "string",
      description: "Brief 3-8 word title summarizing the user's primary concern.",
    },
    sections: {
      type: "object",
      properties: {
        whatIUnderstand: {
          type: "string",
          description: "Section 1: Summarize what the user shared, known context, and what remains uncertain.",
        },
        whatThisCouldMean: {
          type: "string",
          description: "Section 2: Possible general reasons in simple, non-diagnostic language. Empty string if not applicable (e.g., pure anatomy question or urgent emergency).",
        },
        scientificExplanation: {
          type: "string",
          description: "Section 3: Relevant body systems, biological processes, and simple definitions of any medical terms used.",
        },
        generalNextSteps: {
          type: "string",
          description: "Section 4: Safe, low-risk general educational next steps (non-prescriptive). Empty string if not needed.",
        },
        whatToMonitor: {
          type: "string",
          description: "Section 5: Specific observations the user can safely track (duration, changes, comfort, hydration, etc.).",
        },
        whenToSeekHelp: {
          type: "string",
          description: "Section 6: Clear warning signs and when to contact a qualified healthcare professional or emergency services.",
        },
      },
      required: [
        "whatIUnderstand",
        "whatThisCouldMean",
        "scientificExplanation",
        "generalNextSteps",
        "whatToMonitor",
        "whenToSeekHelp",
      ],
    },
    summary: {
      type: "string",
      description: "Short, easy-to-remember 1-2 sentence recap of the guidance.",
    },
    imageObservation: {
      type: "object",
      properties: {
        imageProvided: { type: "boolean" },
        isClear: { type: "boolean" },
        visibleDetails: { type: "string" },
        limitations: { type: "string" },
      },
      required: ["imageProvided", "isClear", "visibleDetails", "limitations"],
    },
    bodySystem: {
      type: "string",
      description: "Primary body system involved (e.g. Respiratory, Skin & Integumentary, Nervous, Digestive, Cardiovascular, Musculoskeletal, Immune, General Wellness).",
    },
    dubaiRelevanceNote: {
      type: "string",
      description: "Optional brief note ONLY when Dubai climate/context is genuinely relevant and requested or obvious; otherwise empty string.",
    },
    followUpQuestions: {
      type: "array",
      items: { type: "string" },
      description: "0 to 3 targeted, relevant follow-up questions tailored strictly to this user's concern (never generic canned questions). Return empty array if urgent or no more questions needed.",
    },
    sourceNotes: {
      type: "array",
      items: { type: "string" },
      description: "1 to 3 honest, non-fabricated general public-health reference notes (e.g. 'World Health Organization (WHO) general public-health guidance on hydration'). Never invent specific article titles, years, or URLs you did not access.",
    },
    canBuildRecoveryGuide: {
      type: "boolean",
      description: "True if this concern would benefit from a structured educational Personal Recovery Guide.",
    },
  },
  required: [
    "urgency",
    "urgencyBanner",
    "mainConcern",
    "sections",
    "summary",
    "imageObservation",
    "bodySystem",
    "dubaiRelevanceNote",
    "followUpQuestions",
    "sourceNotes",
    "canBuildRecoveryGuide",
  ],
};

const RECOVERY_GUIDE_SCHEMA = {
  type: "object",
  properties: {
    topicTitle: { type: "string" },
    bodySystem: { type: "string" },
    urgency: { type: "string", enum: ["routine", "soon", "urgent"] },
    stages: {
      type: "array",
      items: {
        type: "object",
        properties: {
          stageNumber: { type: "string" },
          title: { type: "string" },
          overview: { type: "string" },
          points: { type: "array", items: { type: "string" } },
        },
        required: ["stageNumber", "title", "overview", "points"],
      },
    },
    suggestedReminders: {
      type: "array",
      items: {
        type: "object",
        properties: {
          title: { type: "string" },
          note: { type: "string" },
          frequencyLabel: { type: "string" },
        },
        required: ["title", "note", "frequencyLabel"],
      },
    },
    dubaiTip: { type: "string" },
    disclaimer: { type: "string" },
  },
  required: [
    "topicTitle",
    "bodySystem",
    "urgency",
    "stages",
    "suggestedReminders",
    "dubaiTip",
    "disclaimer",
  ],
};

const IMAGE_ANALYSIS_SCHEMA = {
  type: "object",
  properties: {
    clarityStatus: {
      type: "string",
      enum: ["clear", "partial", "unclear"],
    },
    clarityNote: { type: "string" },
    visibleObservations: {
      type: "array",
      items: { type: "string" },
    },
    possibleGeneralExplanations: {
      type: "array",
      items: { type: "string" },
    },
    limitations: {
      type: "array",
      items: { type: "string" },
    },
    whatToMonitor: {
      type: "array",
      items: { type: "string" },
    },
    followUpQuestions: {
      type: "array",
      items: { type: "string" },
    },
    urgency: {
      type: "string",
      enum: ["routine", "soon", "urgent"],
    },
    whenToSeeProfessional: { type: "string" },
    summary: { type: "string" },
  },
  required: [
    "clarityStatus",
    "clarityNote",
    "visibleObservations",
    "possibleGeneralExplanations",
    "limitations",
    "whatToMonitor",
    "followUpQuestions",
    "urgency",
    "whenToSeeProfessional",
    "summary",
  ],
};

const app = express();

app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "no-referrer");
  next();
});

app.use(express.json({ limit: "10mb" }));

// Health check (never returns API key or secrets)
app.get("/api/health", (_req: Request, res: Response) => {
  const configured = Boolean(
    process.env.GEMINI_API_KEY?.trim() &&
      process.env.GEMINI_API_KEY.trim() !== "MY_GEMINI_API_KEY"
  );
  res.json({ ok: true, geminiConfigured: configured });
});

// Verified Dubai Weather via Open-Meteo (free, no API key required)
app.get("/api/dubai-weather", async (req: Request, res: Response) => {
  const zoneKey = typeof req.query.zone === "string" ? req.query.zone.toLowerCase() : "downtown";
  const zone = DUBAI_ZONES[zoneKey] || DUBAI_ZONES.downtown;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);
    const url = new URL("https://api.open-meteo.com/v1/forecast");
    url.searchParams.set("latitude", String(zone.lat));
    url.searchParams.set("longitude", String(zone.lon));
    url.searchParams.set(
      "current",
      "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,uv_index"
    );
    url.searchParams.set("timezone", "Asia/Dubai");

    const response = await fetch(url.toString(), { signal: controller.signal });
    clearTimeout(timer);

    if (!response.ok) {
      throw new Error(`Weather API responded with status ${response.status}`);
    }

    const data = (await response.json()) as {
      current?: {
        time?: string;
        temperature_2m?: number;
        relative_humidity_2m?: number;
        apparent_temperature?: number;
        weather_code?: number;
        wind_speed_10m?: number;
        uv_index?: number;
      };
    };

    if (!data.current || typeof data.current.temperature_2m !== "number") {
      throw new Error("Weather payload missing current observations.");
    }

    res.json({
      available: true,
      zoneKey: Object.prototype.hasOwnProperty.call(DUBAI_ZONES, zoneKey) ? zoneKey : "downtown",
      zoneName: zone.name,
      zoneLabel: zone.label,
      geographyNote: zone.geographyNote,
      sourceName: "Open-Meteo Weather Service",
      sourceUrl: "https://open-meteo.com/",
      observedAt: data.current.time || new Date().toISOString(),
      temperatureC: data.current.temperature_2m,
      apparentTemperatureC: data.current.apparent_temperature ?? null,
      humidityPercent: data.current.relative_humidity_2m ?? null,
      windSpeedKmh: data.current.wind_speed_10m ?? null,
      uvIndex: data.current.uv_index ?? null,
      weatherCode: data.current.weather_code ?? null,
    });
  } catch {
    res.json({
      available: false,
      zoneKey: Object.prototype.hasOwnProperty.call(DUBAI_ZONES, zoneKey) ? zoneKey : "downtown",
      zoneName: zone.name,
      zoneLabel: zone.label,
      geographyNote: zone.geographyNote,
      message:
        "Live weather data could not be retrieved right now. Care Lens does not invent live readings; please review general Dubai seasonal guidance below.",
    });
  }
});

// Main AI Health Companion Chat (multi-turn context + optional image)
app.post("/api/chat", async (req: Request, res: Response) => {
  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      code: "API_KEY_MISSING",
      error:
        "Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets (or your local .env file) to activate live AI responses.",
    });
    return;
  }

  const body = req.body as {
    messages?: Array<{ role?: string; text?: string; hasImage?: boolean }>;
    currentImage?: unknown;
    language?: string;
    explanationLevel?: string;
    dubaiMode?: boolean;
    dubaiZone?: string;
    profileContext?: { label?: string; ageGroup?: string; notes?: string } | null;
  };

  if (!Array.isArray(body.messages) || body.messages.length === 0) {
    res.status(400).json({ error: "Please provide a message to start the conversation." });
    return;
  }

  const sanitizedMessages = body.messages
    .slice(-14)
    .filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.text === "string" && m.text.trim().length > 0)
    .map((m) => ({
      role: m.role as "user" | "assistant",
      text: m.text!.slice(0, 4000).trim(),
      hasImage: Boolean(m.hasImage),
    }));

  if (sanitizedMessages.length === 0 || sanitizedMessages[sanitizedMessages.length - 1].role !== "user") {
    res.status(400).json({ error: "Latest message must be a non-empty user message." });
    return;
  }

  let validatedImage: { mimeType: string; data: string } | null = null;
  if (body.currentImage) {
    const check = validateImagePayload(body.currentImage);
    if (!check.ok) {
      res.status(400).json({ error: check.error });
      return;
    }
    validatedImage = { mimeType: check.mimeType, data: check.data };
  }

  const language = LANGUAGE_LABELS[body.language || "en"] ? body.language || "en" : "en";
  const level = EXPLANATION_LEVELS[body.explanationLevel || "simple"]
    ? body.explanationLevel || "simple"
    : "simple";

  const dubaiContextLines: string[] = [];
  if (body.dubaiMode) {
    const zone = DUBAI_ZONES[body.dubaiZone || "downtown"] || DUBAI_ZONES.downtown;
    dubaiContextLines.push(
      `The user has explicitly enabled Dubai Health & Climate Mode (area context: ${zone.name} — ${zone.geographyNote}). Include dubaiRelevanceNote ONLY if relevant to their concern (hydration, heat, sun, humidity, dust, seasonal transition, outdoor timing). Never assume nationality, religion, or diet.`
    );
  } else {
    dubaiContextLines.push(
      `Dubai mode is not forced on for this query. Do not assume the user is currently in Dubai unless their message mentions it.`
    );
  }

  if (body.profileContext && typeof body.profileContext.label === "string" && body.profileContext.label.trim()) {
    const safeLabel = body.profileContext.label.trim().slice(0, 40);
    const safeAge =
      typeof body.profileContext.ageGroup === "string"
        ? body.profileContext.ageGroup.trim().slice(0, 30)
        : "unspecified";
    dubaiContextLines.push(
      `Family Care Mode context (consented): The user is organizing educational information for "${safeLabel}" (age group: ${safeAge}). Keep explanations appropriate for that age group without storing or requesting sensitive identifiers.`
    );
  }

  const systemInstruction = `
${CORE_SAFETY_RULES}

LANGUAGE REQUIREMENT:
Write ALL human-readable JSON field values strictly in: ${LANGUAGE_LABELS[language]}.
Preserve accurate medical meaning. Keep JSON keys exactly in English as specified in the schema.

EXPLANATION LEVEL:
${EXPLANATION_LEVELS[level]}

CONTEXT NOTES:
${dubaiContextLines.join("\n")}

CONVERSATION QUALITY:
- Maintain memory of earlier messages in the conversation so the user does not repeat themselves.
- Ask 1–3 smart, specific follow-up questions tailored ONLY to the concern (leave empty if urgent or if enough info was given).
- Keep prose calm, empathetic, structured, and easy to scan on a smartphone. Avoid cluttering walls of text.
- If a section does not genuinely apply to the question (e.g., general nutrition question), keep that section concise or empty string.
`.trim();

  // Build stateless conversation transcript + optional image block
  const historyTranscript = sanitizedMessages
    .slice(0, -1)
    .map((m) => `${m.role === "user" ? "User" : "Care Lens"}: ${m.text}${m.hasImage ? " [image attached earlier]" : ""}`)
    .join("\n\n");

  const latestUserText = sanitizedMessages[sanitizedMessages.length - 1].text;

  const combinedPrompt = historyTranscript
    ? `Earlier conversation context:\n${historyTranscript}\n\nLatest user message:\n${latestUserText}`
    : latestUserText;

  const inputPayload = validatedImage
    ? [
        {
          type: "image" as const,
          mime_type: validatedImage.mimeType,
          data: validatedImage.data,
        },
        {
          type: "text" as const,
          text: `${combinedPrompt}\n\n(Note: An image is attached by the user for visual context. Follow all image safety rules carefully: describe only what is visible, never diagnose, mention limitations, and state honestly if unclear.)`,
        },
      ]
    : combinedPrompt;

  try {
    const interaction = await callWithRetry(() =>
      ai.interactions.create({
        model: MODEL_ID,
        input: inputPayload,
        system_instruction: systemInstruction,
        generation_config: {
          thinking_level: level === "scientific" ? "medium" : "low",
        },
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: CHAT_RESPONSE_SCHEMA,
        },
        store: false,
      })
    );

    const parsed = safeParseJson<Record<string, unknown>>(interaction.output_text);
    if (!parsed) {
      res.status(502).json({
        code: "INVALID_MODEL_FORMAT",
        error: "Care Lens received an incomplete structured response. Please try asking again.",
      });
      return;
    }

    res.json({ ok: true, response: parsed });
  } catch (err) {
    const info = classifyGeminiError(err);
    res.status(info.status).json({ code: info.code, error: info.message });
  }
});

// Dedicated Image Visual Context Analysis (does NOT persist image)
app.post("/api/image-analyze", async (req: Request, res: Response) => {
  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      code: "API_KEY_MISSING",
      error:
        "Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets to enable image analysis.",
    });
    return;
  }

  const body = req.body as {
    image?: unknown;
    note?: string;
    language?: string;
    explanationLevel?: string;
  };

  const check = validateImagePayload(body.image);
  if (!check.ok) {
    res.status(400).json({ error: check.error });
    return;
  }

  const language = LANGUAGE_LABELS[body.language || "en"] ? body.language || "en" : "en";
  const level = EXPLANATION_LEVELS[body.explanationLevel || "simple"]
    ? body.explanationLevel || "simple"
    : "simple";
  const note = typeof body.note === "string" ? body.note.slice(0, 1200).trim() : "";

  const systemInstruction = `
${CORE_SAFETY_RULES}

You are performing a careful, non-diagnostic visual context review of a user-uploaded photograph.
- Write ALL human-readable values strictly in ${LANGUAGE_LABELS[language]}.
- ${EXPLANATION_LEVELS[level]}
- An image alone CANNOT establish a medical diagnosis. Never identify diseases as confirmed.
- Only describe what is genuinely visible in the pixels. Do not invent textures, temperatures, symptoms, or history.
- If the image is blurry, dark, occluded, too far away, or non-medical/uninterpretable, set clarityStatus to "unclear", explain why in clarityNote, and politely ask for a clearer angle or description.
- Always list concrete limitations (e.g., lack of physical exam, lighting/color balance differences, no depth/pain information).
- Provide general monitoring observations and appropriate professional guidance.
`.trim();

  try {
    const interaction = await callWithRetry(() =>
      ai.interactions.create({
        model: MODEL_ID,
        input: [
          {
            type: "image",
            mime_type: check.mimeType,
            data: check.data,
          },
          {
            type: "text",
            text: note
              ? `User context accompanying the image: ${note}`
              : "Please describe relevant visible information safely, note clarity and limitations, and suggest educational next steps and monitoring.",
          },
        ],
        system_instruction: systemInstruction,
        generation_config: { thinking_level: "low" },
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: IMAGE_ANALYSIS_SCHEMA,
        },
        store: false,
      })
    );

    const parsed = safeParseJson<Record<string, unknown>>(interaction.output_text);
    if (!parsed) {
      res.status(502).json({
        code: "INVALID_MODEL_FORMAT",
        error: "Could not parse the visual context response. Please try again.",
      });
      return;
    }

    res.json({ ok: true, analysis: parsed });
  } catch (err) {
    const info = classifyGeminiError(err);
    res.status(info.status).json({ code: info.code, error: info.message });
  }
});

// Dedicated Personal Recovery Guide Generator (educational, non-prescriptive)
app.post("/api/recovery-guide", async (req: Request, res: Response) => {
  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      code: "API_KEY_MISSING",
      error:
        "Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets to generate custom recovery guides.",
    });
    return;
  }

  const body = req.body as {
    topic?: string;
    context?: string;
    language?: string;
    dubaiMode?: boolean;
  };

  const topic = typeof body.topic === "string" ? body.topic.trim().slice(0, 300) : "";
  const context = typeof body.context === "string" ? body.context.trim().slice(0, 1200) : "";

  if (!topic) {
    res.status(400).json({ error: "Please enter a health topic or concern to build an educational guide." });
    return;
  }

  const language = LANGUAGE_LABELS[body.language || "en"] ? body.language || "en" : "en";

  const systemInstruction = `
${CORE_SAFETY_RULES}

Generate a Personal Recovery Guide — strictly educational next-step guidance organized in these EXACT 6 stages in order:
01. Understanding the concern
02. General care information
03. Suitable low-risk steps
04. What to monitor
05. Warning signs requiring professional attention
06. When to seek follow-up medical advice

- Write ALL human-readable values strictly in ${LANGUAGE_LABELS[language]}.
- Never promise recovery, never create a personalized medical treatment plan, and never prescribe medications or dosages.
- suggestedReminders must contain 2 to 4 OPTIONAL, general wellness reminders (e.g., hydration check-in, rest reminder, symptom note, follow-up appointment question) — NEVER automatic medication schedules or doses.
- If dubaiMode is true, include one practical dubaiTip relevant to climate/hydration/indoor-outdoor comfort; otherwise keep dubaiTip brief or general.
`.trim();

  try {
    const interaction = await callWithRetry(() =>
      ai.interactions.create({
        model: MODEL_ID,
        input: `Topic: ${topic}\nAdditional context: ${context || "None provided"}\nDubai climate context enabled: ${body.dubaiMode ? "yes" : "no"}`,
        system_instruction: systemInstruction,
        generation_config: { thinking_level: "low" },
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: RECOVERY_GUIDE_SCHEMA,
        },
        store: false,
      })
    );

    const parsed = safeParseJson<Record<string, unknown>>(interaction.output_text);
    if (!parsed) {
      res.status(502).json({
        code: "INVALID_MODEL_FORMAT",
        error: "Could not format the Personal Recovery Guide. Please try again.",
      });
      return;
    }

    res.json({ ok: true, guide: parsed });
  } catch (err) {
    const info = classifyGeminiError(err);
    res.status(info.status).json({ code: info.code, error: info.message });
  }
});

// Mount Vite middleware in dev, static dist in production
async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get("*", (_req: Request, res: Response) => {
        res.sendFile(path.join(distPath, "index.html"));
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Care Lens server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start Care Lens server:", err);
  process.exit(1);
});
