import type {
  DubaiWeatherResponse,
  DubaiZoneKey,
  ExplanationLevel,
  ImageAnalysisResult,
  LanguageCode,
  RecoveryGuide,
  StructuredAssistantResponse,
} from "@/src/types/careLens";

export interface ApiErrorResult {
  ok: false;
  error: string;
  code?: string;
}

export async function checkServerHealth(): Promise<{ ok: boolean; geminiConfigured: boolean }> {
  try {
    const res = await fetch("/api/health");
    if (!res.ok) return { ok: false, geminiConfigured: false };
    return (await res.json()) as { ok: boolean; geminiConfigured: boolean };
  } catch {
    return { ok: false, geminiConfigured: false };
  }
}

export async function sendChatMessage(payload: {
  messages: Array<{ role: "user" | "assistant"; text: string; hasImage?: boolean }>;
  currentImage?: { mimeType: string; data: string } | null;
  language: LanguageCode;
  explanationLevel: ExplanationLevel;
  dubaiMode: boolean;
  dubaiZone: DubaiZoneKey;
  profileContext?: { label: string; ageGroup: string } | null;
}): Promise<{ ok: true; response: StructuredAssistantResponse } | ApiErrorResult> {
  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      return {
        ok: false,
        code: data.code,
        error: data.error || "Unable to get a response from Care Lens right now.",
      };
    }
    return { ok: true, response: data.response as StructuredAssistantResponse };
  } catch {
    return {
      ok: false,
      code: "NETWORK_ERROR",
      error: "Connection interrupted. Please check your internet connection and try again.",
    };
  }
}

export async function analyzeHealthImage(payload: {
  image: { mimeType: string; data: string };
  note?: string;
  language: LanguageCode;
  explanationLevel: ExplanationLevel;
}): Promise<{ ok: true; analysis: ImageAnalysisResult } | ApiErrorResult> {
  try {
    const res = await fetch("/api/image-analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      return {
        ok: false,
        code: data.code,
        error: data.error || "Image analysis could not be completed right now.",
      };
    }
    return { ok: true, analysis: data.analysis as ImageAnalysisResult };
  } catch {
    return {
      ok: false,
      code: "NETWORK_ERROR",
      error: "Connection interrupted while sending the photo. Please check your network and retry.",
    };
  }
}

export async function generateRecoveryGuide(payload: {
  topic: string;
  context?: string;
  language: LanguageCode;
  dubaiMode: boolean;
}): Promise<{ ok: true; guide: RecoveryGuide } | ApiErrorResult> {
  try {
    const res = await fetch("/api/recovery-guide", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      return {
        ok: false,
        code: data.code,
        error: data.error || "Could not generate the Personal Recovery Guide.",
      };
    }
    return { ok: true, guide: data.guide as RecoveryGuide };
  } catch {
    return {
      ok: false,
      code: "NETWORK_ERROR",
      error: "Network error while generating the guide. Please try again.",
    };
  }
}

export async function fetchDubaiWeather(zone: DubaiZoneKey): Promise<DubaiWeatherResponse> {
  try {
    const res = await fetch(`/api/dubai-weather?zone=${encodeURIComponent(zone)}`);
    if (!res.ok) {
      throw new Error("Weather request failed");
    }
    return (await res.json()) as DubaiWeatherResponse;
  } catch {
    return {
      available: false,
      zoneKey: zone,
      zoneName: "Dubai",
      zoneLabel: "Regional Climate",
      geographyNote: "Hot desert climate with coastal humidity variation.",
      message: "Could not reach the live weather service. Showing general seasonal guidance only.",
    };
  }
}
