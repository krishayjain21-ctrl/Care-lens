import type { LanguageCode } from "@/src/types/careLens";

export const CORE_DISCLAIMER_EN =
  "Care Lens provides educational health information and general guidance. It does not provide a medical diagnosis or replace a qualified healthcare professional. Always seek professional medical advice for personal health concerns.";

export const CORE_DISCLAIMER_AR =
  "تقدم كير لينس معلومات صحية تعليمية وإرشادات عامة. وهي لا تقدم تشخيصاً طبياً ولا تحل محل اختصاصي الرعاية الصحية المؤهل. اطلب دائماً المشورة الطبية المهنية للمخاوف الصحية الشخصية.";

export const LANGUAGE_OPTIONS: Array<{
  code: LanguageCode;
  nativeLabel: string;
  englishLabel: string;
  dir: "ltr" | "rtl";
  uiTier: "full" | "ai_beta";
}> = [
  { code: "en", nativeLabel: "English", englishLabel: "English", dir: "ltr", uiTier: "full" },
  { code: "ar", nativeLabel: "العربية", englishLabel: "Arabic", dir: "rtl", uiTier: "full" },
  { code: "hi", nativeLabel: "हिन्दी", englishLabel: "Hindi (AI replies)", dir: "ltr", uiTier: "ai_beta" },
  { code: "ur", nativeLabel: "اردو", englishLabel: "Urdu (AI replies)", dir: "rtl", uiTier: "ai_beta" },
  { code: "ml", nativeLabel: "മലയാളം", englishLabel: "Malayalam (AI replies)", dir: "ltr", uiTier: "ai_beta" },
];

export const UI_COPY = {
  en: {
    navHome: "Home",
    navAssistant: "Assistant",
    navClimate: "Climate",
    navAcademy: "Academy",
    navFamily: "Family",
    navCta: "Ask Care Lens",
    heroTitle: "Clear health knowledge, built for everyday decisions.",
    heroSubtitle:
      "An AI health information companion for Dubai Chambers. Describe symptoms, explore visual context, understand the science behind your body, and know when to seek professional care.",
    heroPrimaryCta: "Start Health Conversation",
    heroSecondaryCta: "Upload Photo for Context",
    disclaimerLabel: "Educational Notice",
    disclaimer: CORE_DISCLAIMER_EN,
    chatPlaceholder: "Describe a symptom or ask a health question...",
    send: "Send",
    clearChat: "New Chat",
    listening: "Listening...",
    voiceStart: "Speak",
    voiceStop: "Stop",
    readAloud: "Listen",
    stopReading: "Stop Audio",
    attachImage: "Attach Image",
    levelSimple: "Simple",
    levelScientific: "Scientific",
    levelSteps: "Step-by-step",
    dubaiModeOn: "Dubai Context On",
    dubaiModeOff: "Dubai Context Off",
  },
  ar: {
    navHome: "الرئيسية",
    navAssistant: "المساعد",
    navClimate: "المناخ",
    navAcademy: "الأكاديمية",
    navFamily: "العائلة",
    navCta: "اسأل كير لينس",
    heroTitle: "معرفة صحية واضحة لقرارات يومية واعية.",
    heroSubtitle:
      "مساعد معلومات صحية ذكي مقدم لمشروع غرف دبي. اشرح الأعراض، وأضف سياقاً بصرياً، وتعلّم الأساس العلمي لجسمك، واعرف متى تحتاج لاستشارة طبية مختصة.",
    heroPrimaryCta: "ابدأ محادثة صحية",
    heroSecondaryCta: "رفع صورة للسياق البصري",
    disclaimerLabel: "تنويه تعليمي",
    disclaimer: CORE_DISCLAIMER_AR,
    chatPlaceholder: "اشرح عرضاً أو اطرح سؤالاً صحياً...",
    send: "إرسال",
    clearChat: "محادثة جديدة",
    listening: "جارٍ الاستماع...",
    voiceStart: "تحدث",
    voiceStop: "إيقاف",
    readAloud: "استماع",
    stopReading: "إيقاف الصوت",
    attachImage: "إرفاق صورة",
    levelSimple: "مبسط",
    levelScientific: "علمي",
    levelSteps: "خطوة بخطوة",
    dubaiModeOn: "سياق دبي مفعّل",
    dubaiModeOff: "سياق دبي متوقف",
  },
};

export function getUiCopy(lang: LanguageCode) {
  return lang === "ar" ? UI_COPY.ar : UI_COPY.en;
}

export function getDirection(lang: LanguageCode): "ltr" | "rtl" {
  return lang === "ar" || lang === "ur" ? "rtl" : "ltr";
}
