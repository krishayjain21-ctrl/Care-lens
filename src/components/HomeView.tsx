import {
  ArrowRight,
  BookOpen,
  Camera,
  Clock,
  Globe,
  HeartPulse,
  MessageSquare,
  ShieldCheck,
  Stethoscope,
  Sun,
  Users,
} from "lucide-react";
import type { LanguageCode, ViewId } from "@/src/types/careLens";
import { getUiCopy } from "@/src/data/locales";
import { SafeImage } from "@/src/components/SafeImage";

interface HomeViewProps {
  language: LanguageCode;
  geminiConfigured: boolean | null;
  onNavigate: (view: ViewId, prefillPrompt?: string) => void;
}

const HERO_IMG = "/src/assets/images/hero_dubai_skyline_1798552399129.jpg";
const CLIMATE_IMG = "/src/assets/images/dubai_climate_landscape_1798552401095.jpg";
const SCIENCE_IMG = "/src/assets/images/medical_science_visual_1798552400318.jpg";
const COMMUNITY_IMG = "/src/assets/images/dubai_wellness_community_1798552401499.jpg";

export function HomeView({ language, geminiConfigured, onNavigate }: HomeViewProps) {
  const copy = getUiCopy(language);
  const isArabic = language === "ar";

  const quickPrompts = isArabic
    ? [
        "لدي صداع خفيف بعد المشي في الجو الحار، ما الذي قد يفسره؟",
        "اشرح لي كيف ينظم جسم الإنسان درجة الحرارة والتعرق",
        "متى تكون آلام الصدر أو ضيق التنفس حالة طارئة؟",
      ]
    : [
        "I have a mild headache after walking in warm weather — what should I consider?",
        "Explain the science behind how dehydration affects energy and focus",
        "What warning signs mean a skin rash needs prompt medical care?",
      ];

  const allFeatures: Array<{
    num: string;
    title: string;
    description: string;
    target: ViewId;
    meta: string;
    icon: typeof Globe;
  }> = [
    {
      num: "01",
      title: isArabic ? "المساعد الصحي متعدد اللغات" : "Multilingual Health Assistant",
      description: isArabic
        ? "دعم كامل للعربية والإنجليزية مع إمكانية الرد بالهندية والأردية والمالايالامية دون تغيير المعنى الطبي."
        : "English and Arabic interface with live Gemini responses in English, Arabic, Hindi, Urdu, and Malayalam.",
      target: "assistant",
      meta: "Live AI · RTL Support",
      icon: Globe,
    },
    {
      num: "02",
      title: isArabic ? "دليل التعافي الشخصي" : "Personal Recovery Guide",
      description: isArabic
        ? "إرشادات تعليمية منظمة في ٦ مراحل حول فهم الحالة والعناية الآمنة وما يجب مراقبته."
        : "Organised six-stage educational next-step guide covering safe care, monitoring, and warning signs.",
      target: "recovery",
      meta: "6 Stages · Non-prescriptive",
      icon: HeartPulse,
    },
    {
      num: "03",
      title: isArabic ? "وضع صحة ومناخ دبي" : "Dubai Health & Climate Mode",
      description: isArabic
        ? "وعي بالحرارة الصحراوية والرطوبة والترطيب وحماية الشمس عبر خور دبي والساحل وحتا."
        : "Verified live Open-Meteo weather when reachable, paired with desert heat, humidity, UV, and hydration education.",
      target: "climate",
      meta: "Live Weather · Seasonal Guide",
      icon: Sun,
    },
    {
      num: "04",
      title: isArabic ? "تذكيرات صحية ذكية" : "Smart Health Reminders",
      description: isArabic
        ? "تذكيرات اختيارية للترطيب والمراقبة أو متابعة تعليمات طبيبك دون إنشاء جداول أدوية."
        : "User-controlled wellness, hydration, and appointment reminders. Never creates medication schedules.",
      target: "recovery",
      meta: "Optional · Device-local",
      icon: Clock,
    },
    {
      num: "05",
      title: isArabic ? "العلم وراء الأعراض" : "Science Behind Your Symptoms",
      description: isArabic
        ? "شروحات علمية مبسطة حول أجهزة الجسم والعمليات البيولوجية والمصطلحات الطبية."
        : "Switch between Simple, Scientific, and Step-by-step explanations of body systems and biological pathways.",
      target: "assistant",
      meta: "3 Depth Levels",
      icon: BookOpen,
    },
    {
      num: "06",
      title: isArabic ? "إرشادات صحية مجانية للجميع" : "Free Health Guidance for Everyone",
      description: isArabic
        ? "تصميم خفيف وواضح يعمل بسلاسة على الهواتف البسيطة والاتصالات البطيئة."
        : "Accessible, low-clutter interface engineered for everyday smartphones, tablets, and slower connections.",
      target: "about",
      meta: "Accessible Design",
      icon: ShieldCheck,
    },
    {
      num: "07",
      title: isArabic ? "صحة مجتمع دبي" : "Dubai Community Health Mode",
      description: isArabic
        ? "معلومات توعوية عامة مستندة إلى إرشادات منظمة الصحة العالمية والجهات الصحية الرسمية."
        : "Public-health literacy grounded in recognised WHO and UAE health authority principles with clear attribution.",
      target: "climate",
      meta: "Source-transparent",
      icon: Sun,
    },
    {
      num: "08",
      title: isArabic ? "وضع رعاية العائلة" : "Family Care Mode",
      description: isArabic
        ? "تنظيم الملاحظات التعليمية لأفراد العائلة مع إقرار الموافقة وقفل الخصوصية المحلي."
        : "Organise educational notes across consented family profiles with local SHA-256 PIN privacy separation.",
      target: "family",
      meta: "Consent & Privacy Lock",
      icon: Users,
    },
    {
      num: "09",
      title: isArabic ? "التواصل مع الأطباء (مستقبلاً)" : "Doctor Connection",
      description: isArabic
        ? "قسم مخصص للربط المستقبلي مع دليل خدمات صحية موثقة دون أي بيانات وهمية."
        : "Planned integration for verified healthcare directories. No invented doctors, hospitals, or partnerships.",
      target: "family",
      meta: "Future Integration",
      icon: Stethoscope,
    },
    {
      num: "10",
      title: isArabic ? "المساعد الصوتي" : "Voice Assistant",
      description: isArabic
        ? "اطرح سؤالك صوتياً واستمع للإجابة عند دعم المتصفح، مع بديل نصي كامل دائماً."
        : "Browser speech-to-text input and read-aloud audio output inside the assistant, with full text fallback.",
      target: "assistant",
      meta: "Web Speech API",
      icon: MessageSquare,
    },
    {
      num: "11",
      title: isArabic ? "أكاديمية الثقافة الصحية" : "Health Literacy Academy",
      description: isArabic
        ? "دروس تفاعلية مبسطة مع اختبارات سريعة لفهم الجسم والوقاية وعلامات الطوارئ."
        : "Six interactive lessons with body-system terms, Dubai context, and quick self-check questions.",
      target: "academy",
      meta: "6 Lessons · Interactive Quiz",
      icon: Camera,
    },
  ];

  return (
    <div className="space-y-16 lg:space-y-24 pb-12">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl bg-[#0B1D33] text-white min-h-[460px] lg:min-h-[520px] flex items-center">
        <SafeImage
          src={HERO_IMG}
          alt="Dubai skyline and Burj Khalifa overlooking calm turquoise waters at dusk"
          fallbackTitle="Care Lens — Dubai"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-85"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#071322]/95 via-[#0B1D33]/80 to-[#0B1D33]/25"
          aria-hidden="true"
        />

        <div className="relative z-10 w-full max-w-3xl px-6 sm:px-10 lg:px-14 py-12 lg:py-16 space-y-6 animate-fade-rise">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-[#D6B672] tracking-wide">
            <span>Dubai Chambers Innovation Project</span>
            <span aria-hidden="true">·</span>
            <span>Educational AI Companion</span>
          </div>

          <h1 className="text-[clamp(2rem,4vw,3.4rem)] font-bold leading-[1.08] tracking-tight text-white text-balance">
            {copy.heroTitle}
          </h1>

          <p className="text-base sm:text-lg text-slate-200 leading-relaxed max-w-2xl">
            {copy.heroSubtitle}
          </p>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-2">
            <button
              onClick={() => onNavigate("assistant")}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#0E8A8F] hover:bg-[#14A6AB] text-white font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>{copy.heroPrimaryCta}</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>
            <button
              onClick={() => onNavigate("image")}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-white/10 hover:bg-white/20 text-white font-medium text-sm border border-white/25 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Camera className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{copy.heroSecondaryCta}</span>
            </button>
          </div>

          {geminiConfigured === false && (
            <div className="pt-2 text-xs text-amber-200">
              AI service notice: Add GEMINI_API_KEY in Settings &gt; Secrets to activate live Gemini answers.
            </div>
          )}
        </div>
      </section>

      {/* Quick Conversation Starters + Core Disclaimer Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start border-b border-[#E2E8F0] pb-12">
          <div className="lg:col-span-7 space-y-4">
            <h2 className="text-xl sm:text-2xl font-semibold text-[#0B1D33] tracking-tight">
              {isArabic ? "جرّب طرح سؤال صحي حقيقي" : "Ask a real health question"}
            </h2>
            <div className="divide-y divide-[#E2E8F0] border-t border-b border-[#E2E8F0]">
              {quickPrompts.map((prompt) => (
                <button
                  key={prompt}
                  onClick={() => onNavigate("assistant", prompt)}
                  className="w-full py-3.5 px-2 flex items-center justify-between gap-4 text-left hover:bg-[#F0FAFB] transition-colors cursor-pointer group"
                >
                  <span className="text-sm sm:text-[15px] text-[#0B1D33] group-hover:text-[#0B6E73] leading-snug">
                    {prompt}
                  </span>
                  <ArrowRight
                    className="w-4 h-4 text-[#64748B] group-hover:text-[#0E8A8F] shrink-0 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-3">
            <p className="text-xs font-semibold text-[#0B6E73] tracking-wide">
              {copy.disclaimerLabel}
            </p>
            <p className="text-sm text-[#4B5D73] leading-relaxed">{copy.disclaimer}</p>
            <div className="pt-2 border-t border-[#E2E8F0] flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#4B5D73]">
              <span className="tabular-nums font-semibold text-[#0B1D33]">UAE Emergency: 998</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">Police: 999</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">DHA Info: 800 342</span>
            </div>
          </div>
        </div>
      </section>

      {/* Asymmetric Feature Spotlight: Science & Dubai Context */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 bg-white border border-[#E2E8F0] rounded-xl overflow-hidden flex flex-col">
            <div className="aspect-[16/9] w-full overflow-hidden bg-white border-b border-[#E2E8F0]">
              <SafeImage
                src={SCIENCE_IMG}
                alt="Clean architectural medical illustration of human respiratory and circulatory systems"
                fallbackTitle="Science Behind Your Symptoms"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between space-y-4">
              <div className="space-y-2.5">
                <p className="text-xs text-[#64748B]">
                  Body systems · Clear terminology · Interactive lessons
                </p>
                <h2 className="text-2xl font-semibold text-[#0B1D33] tracking-tight">
                  {isArabic ? "افهم العلم وراء جسمك" : "Understand the science behind your symptoms"}
                </h2>
                <p className="text-sm sm:text-[15px] text-[#4B5D73] leading-relaxed max-w-2xl">
                  {isArabic
                    ? "تبديل فوري بين الشرح المبسط، والتفسير العلمي المفصل، والخطوات المنظمة حتى تصبح المعلومات الصحية سهلة الفهم وخالية من التخمين."
                    : "Care Lens turns complex biology into clear, measured explanations—separating what is known from what remains uncertain and helping you prepare smarter questions for a doctor."}
                </p>
              </div>
              <div>
                <button
                  onClick={() => onNavigate("academy")}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#0E8A8F] hover:text-[#0B6E73] transition-colors cursor-pointer"
                >
                  <span>Explore Health Literacy Academy</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden flex-1 flex flex-col">
              <div className="aspect-[16/10] w-full overflow-hidden border-b border-[#E2E8F0]">
                <SafeImage
                  src={CLIMATE_IMG}
                  alt="Aerial view of Dubai coastline, Dubai Creek, desert dunes, and Hatta mountains"
                  fallbackTitle="Dubai Climate Intelligence"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between space-y-3">
                <div className="space-y-2">
                  <p className="text-xs text-[#64748B]">
                    Coastal humidity · Desert interior · Hatta trails
                  </p>
                  <h3 className="text-lg font-semibold text-[#0B1D33]">
                    Dubai Health & Climate Context
                  </h3>
                  <p className="text-sm text-[#4B5D73] leading-relaxed">
                    Contextual heat, UV, hydration, and outdoor timing awareness tailored only when you choose it—never assuming your background or location.
                  </p>
                </div>
                <button
                  onClick={() => onNavigate("climate")}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#0E8A8F] hover:text-[#0B6E73] transition-colors cursor-pointer"
                >
                  <span>Open Dubai Climate View</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Complete 11-Feature Editorial Directory */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E2E8F0] pb-5">
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-[#A67F35]">
              Complete Platform Overview · 11 Core Capabilities
            </p>
            <h2 className="text-2xl sm:text-3xl font-semibold text-[#0B1D33] tracking-tight text-balance">
              Every tool designed around clarity and medical safety
            </h2>
          </div>
          <button
            onClick={() => onNavigate("privacy")}
            className="text-sm font-medium text-[#0B1D33] hover:text-[#0E8A8F] underline underline-offset-4 cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            Read Privacy & Safety
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-0 border-b border-[#E2E8F0]">
          {allFeatures.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.num}
                onClick={() => onNavigate(item.target)}
                className="group text-left py-6 border-t border-[#E2E8F0] flex flex-col justify-between gap-3 hover:bg-white/70 transition-colors px-2 -mx-2 rounded-lg cursor-pointer"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#64748B]">
                    <span className="font-mono tabular-nums text-[#0E8A8F] font-medium">
                      {item.num}.
                    </span>
                    <span className="truncate">{item.meta}</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <Icon
                      className="w-4 h-4 text-[#0B1D33] mt-1 shrink-0 group-hover:text-[#0E8A8F] transition-colors"
                      aria-hidden="true"
                    />
                    <h3 className="text-[16px] font-semibold text-[#0B1D33] group-hover:text-[#0B6E73] leading-snug">
                      {item.title}
                    </h3>
                  </div>
                  <p className="text-sm text-[#4B5D73] leading-relaxed">{item.description}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Community Wellness & Project Mission */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#0B1D33] text-white rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-6 p-8 sm:p-10 lg:p-12 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <p className="text-xs font-medium text-[#D6B672]">
                Dubai Chambers Competition · Project Mission
              </p>
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight leading-snug text-balance">
                Accessible, trustworthy health information for every household.
              </h2>
              <p className="text-sm sm:text-[15px] text-slate-300 leading-relaxed">
                “To make understandable, responsible and accessible health information available to people, helping them understand their concerns and make more informed decisions about their next steps.”
              </p>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-6 border-t border-white/15">
              <div className="text-xs text-slate-300 space-y-1">
                <p className="font-semibold text-white">Team: Krishay · Taksh · Vihaan</p>
                <p>Built for Dubai Chambers Innovation</p>
              </div>
              <button
                onClick={() => onNavigate("about")}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-white text-[#0B1D33] hover:bg-slate-100 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>About Care Lens</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 min-h-[260px] lg:min-h-full relative">
            <SafeImage
              src={COMMUNITY_IMG}
              alt="Peaceful Dubai waterfront promenade with shade canopies and morning walkers"
              fallbackTitle="Community Wellness in Dubai"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
