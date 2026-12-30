import type {
  ConversationThread,
  FamilyProfile,
  HealthReminder,
  LanguageCode,
} from "@/src/types/careLens";

const KEYS = {
  threads: "care_lens_threads_v1",
  reminders: "care_lens_reminders_v1",
  profiles: "care_lens_profiles_v1",
  language: "care_lens_language_v1",
  dubaiMode: "care_lens_dubai_mode_v1",
  completedLessons: "care_lens_lessons_v1",
  saveHistory: "care_lens_save_history_v1",
};

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage quota full or unavailable — fail quietly without breaking app
  }
}

export function loadThreads(): ConversationThread[] {
  return readJson<ConversationThread[]>(KEYS.threads, []);
}

export function saveThreads(threads: ConversationThread[]): void {
  // Never store raw image bytes in localStorage
  const sanitized = threads.slice(0, 20).map((t) => ({
    ...t,
    messages: t.messages.slice(-40),
  }));
  writeJson(KEYS.threads, sanitized);
}

export function loadReminders(): HealthReminder[] {
  return readJson<HealthReminder[]>(KEYS.reminders, []);
}

export function saveReminders(reminders: HealthReminder[]): void {
  writeJson(KEYS.reminders, reminders.slice(0, 50));
}

export function loadProfiles(): FamilyProfile[] {
  const existing = readJson<FamilyProfile[]>(KEYS.profiles, []);
  if (existing.length > 0) return existing;
  return [
    {
      id: "self",
      label: "Myself",
      relationship: "Primary user",
      ageGroup: "Adult (18–64)",
      preferredLanguage: "en",
      consentConfirmed: true,
      consentDate: new Date().toISOString().slice(0, 10),
      createdAt: new Date().toISOString(),
    },
  ];
}

export function saveProfiles(profiles: FamilyProfile[]): void {
  writeJson(KEYS.profiles, profiles.slice(0, 12));
}

export function loadLanguage(): LanguageCode {
  const val = readJson<string>(KEYS.language, "en");
  return ["en", "ar", "hi", "ur", "ml"].includes(val) ? (val as LanguageCode) : "en";
}

export function saveLanguage(lang: LanguageCode): void {
  writeJson(KEYS.language, lang);
}

export function loadDubaiMode(): boolean {
  return readJson<boolean>(KEYS.dubaiMode, true);
}

export function saveDubaiMode(enabled: boolean): void {
  writeJson(KEYS.dubaiMode, enabled);
}

export function loadSaveHistoryPref(): boolean {
  return readJson<boolean>(KEYS.saveHistory, true);
}

export function saveSaveHistoryPref(enabled: boolean): void {
  writeJson(KEYS.saveHistory, enabled);
}

export function loadCompletedLessons(): string[] {
  return readJson<string[]>(KEYS.completedLessons, []);
}

export function saveCompletedLessons(ids: string[]): void {
  writeJson(KEYS.completedLessons, ids);
}

export function clearAllCareLensData(): void {
  Object.values(KEYS).forEach((k) => {
    try {
      window.localStorage.removeItem(k);
    } catch {
      // ignore
    }
  });
}

// Privacy PIN hashing (client-side local separation only, never plaintext)
export async function hashProfilePin(pin: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(`carelens-local-v1:${pin}`);
  const buffer = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}
