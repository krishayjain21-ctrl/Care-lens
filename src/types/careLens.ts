export type ViewId =
  | "home"
  | "assistant"
  | "image"
  | "recovery"
  | "climate"
  | "academy"
  | "family"
  | "about"
  | "privacy";

export type LanguageCode = "en" | "ar" | "hi" | "ur" | "ml";

export type ExplanationLevel = "simple" | "scientific" | "step_by_step";

export type UrgencyLevel = "routine" | "soon" | "urgent";

export type DubaiZoneKey = "downtown" | "coast" | "desert" | "hatta";

export interface ImageAttachment {
  mimeType: string;
  data: string; // base64 without prefix
  previewUrl: string;
  fileName: string;
  sizeBytes: number;
}

export interface StructuredAssistantResponse {
  urgency: UrgencyLevel;
  urgencyBanner: string;
  mainConcern: string;
  sections: {
    whatIUnderstand: string;
    whatThisCouldMean: string;
    scientificExplanation: string;
    generalNextSteps: string;
    whatToMonitor: string;
    whenToSeekHelp: string;
  };
  summary: string;
  imageObservation: {
    imageProvided: boolean;
    isClear: boolean;
    visibleDetails: string;
    limitations: string;
  };
  bodySystem: string;
  dubaiRelevanceNote: string;
  followUpQuestions: string[];
  sourceNotes: string[];
  canBuildRecoveryGuide: boolean;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  timestamp: string;
  hasImage?: boolean;
  imageFileName?: string;
  structured?: StructuredAssistantResponse;
  error?: string;
  profileId?: string;
}

export interface ConversationThread {
  id: string;
  title: string;
  updatedAt: string;
  language: LanguageCode;
  profileId: string;
  messages: ChatMessage[];
}

export interface ImageAnalysisResult {
  clarityStatus: "clear" | "partial" | "unclear";
  clarityNote: string;
  visibleObservations: string[];
  possibleGeneralExplanations: string[];
  limitations: string[];
  whatToMonitor: string[];
  followUpQuestions: string[];
  urgency: UrgencyLevel;
  whenToSeeProfessional: string;
  summary: string;
}

export interface RecoveryStage {
  stageNumber: string;
  title: string;
  overview: string;
  points: string[];
}

export interface RecoveryGuide {
  topicTitle: string;
  bodySystem: string;
  urgency: UrgencyLevel;
  stages: RecoveryStage[];
  suggestedReminders: Array<{
    title: string;
    note: string;
    frequencyLabel: string;
  }>;
  dubaiTip: string;
  disclaimer: string;
}

export interface HealthReminder {
  id: string;
  title: string;
  note: string;
  time: string;
  frequency: "Once" | "Daily" | "Twice Daily" | "Weekly";
  category: "Hydration & Wellness" | "Observation Check-in" | "Professional Follow-up";
  enabled: boolean;
  profileId: string;
  createdAt: string;
}

export interface FamilyProfile {
  id: string;
  label: string;
  relationship: string;
  ageGroup: "Child (under 12)" | "Teen (12–17)" | "Adult (18–64)" | "Older Adult (65+)";
  preferredLanguage: LanguageCode;
  consentConfirmed: boolean;
  consentDate: string;
  pinHash?: string; // SHA-256 hex digest stored locally for privacy separation
  createdAt: string;
}

export interface DubaiWeatherResponse {
  available: boolean;
  zoneKey: DubaiZoneKey;
  zoneName: string;
  zoneLabel: string;
  geographyNote: string;
  sourceName?: string;
  sourceUrl?: string;
  observedAt?: string;
  temperatureC?: number;
  apparentTemperatureC?: number | null;
  humidityPercent?: number | null;
  windSpeedKmh?: number | null;
  uvIndex?: number | null;
  weatherCode?: number | null;
  message?: string;
}

export interface AcademyLesson {
  id: string;
  number: string;
  category: "Body Systems" | "Prevention" | "Health Literacy" | "Emergency Readiness" | "Medical Terms";
  title: string;
  summary: string;
  readTime: string;
  bodySystem: string;
  keyConcepts: Array<{ term: string; explanation: string }>;
  content: string[];
  dubaiNote: string;
  whenToSeekCare: string;
  quiz: {
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  };
}
