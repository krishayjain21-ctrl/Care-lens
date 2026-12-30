import { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  ClipboardList,
  Cloud,
  History,
  Loader2,
  LogIn,
  LogOut,
  Mic,
  MicOff,
  Plus,
  Send,
  ShieldAlert,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import type {
  ChatMessage,
  ConversationThread,
  DubaiZoneKey,
  ExplanationLevel,
  FamilyProfile,
  ImageAttachment,
  LanguageCode,
  StructuredAssistantResponse,
} from "@/src/types/careLens";
import { DUBAI_ZONE_OPTIONS } from "@/src/data/academyLessons";
import { getUiCopy, LANGUAGE_OPTIONS } from "@/src/data/locales";
import { sendChatMessage } from "@/src/utils/api";
import { CareLensMark } from "@/src/components/CareLensMark";

interface AssistantViewProps {
  language: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  dubaiMode: boolean;
  onDubaiModeChange: (val: boolean) => void;
  dubaiZone: DubaiZoneKey;
  onDubaiZoneChange: (zone: DubaiZoneKey) => void;
  threads: ConversationThread[];
  activeThreadId: string | null;
  onSelectThread: (id: string) => void;
  onUpsertThread: (thread: ConversationThread, newMessages?: ChatMessage[]) => void;
  onDeleteThread: (id: string) => void;
  onClearAllThreads: () => void;
  saveHistoryEnabled: boolean;
  profiles: FamilyProfile[];
  activeProfileId: string;
  onSelectProfile: (id: string) => void;
  prefillPrompt: string | null;
  onConsumePrefill: () => void;
  onOpenRecoveryGuide: (topic: string, context: string) => void;
  authUserLabel: string | null;
  isCloudSynced: boolean;
  cloudLoading: boolean;
  cloudSyncError: string | null;
  onOpenSignIn: () => void;
  onSignOut: () => void;
}

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);
const MAX_FILE_BYTES = 6 * 1024 * 1024;

interface BrowserSpeechRecognition {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

function getSpeechRecognitionCtor(): (new () => BrowserSpeechRecognition) | null {
  const w = window as unknown as {
    SpeechRecognition?: new () => BrowserSpeechRecognition;
    webkitSpeechRecognition?: new () => BrowserSpeechRecognition;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

export function AssistantView({
  language,
  onLanguageChange,
  dubaiMode,
  onDubaiModeChange,
  dubaiZone,
  onDubaiZoneChange,
  threads,
  activeThreadId,
  onSelectThread,
  onUpsertThread,
  onDeleteThread,
  onClearAllThreads,
  saveHistoryEnabled,
  profiles,
  activeProfileId,
  onSelectProfile,
  prefillPrompt,
  onConsumePrefill,
  onOpenRecoveryGuide,
  authUserLabel,
  isCloudSynced,
  cloudLoading,
  cloudSyncError,
  onOpenSignIn,
  onSignOut,
}: AssistantViewProps) {
  const copy = getUiCopy(language);
  const [input, setInput] = useState("");
  const [explanationLevel, setExplanationLevel] = useState<ExplanationLevel>("simple");
  const [attachment, setAttachment] = useState<ImageAttachment | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [showHistoryDrawer, setShowHistoryDrawer] = useState(false);
  const [listening, setListening] = useState(false);
  const [voiceNote, setVoiceNote] = useState<string | null>(null);
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);

  const activeThread = threads.find((t) => t.id === activeThreadId) || null;
  const visibleThreads = threads.filter((t) => t.profileId === activeProfileId);
  const activeProfile = profiles.find((p) => p.id === activeProfileId) || profiles[0];
  const messages = activeThread?.messages || [];

  useEffect(() => {
    if (prefillPrompt) {
      setInput(prefillPrompt);
      onConsumePrefill();
    }
  }, [prefillPrompt, onConsumePrefill]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, sending]);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  const handleFileSelected = (file: File | undefined) => {
    setImageError(null);
    if (!file) return;
    if (!ALLOWED_TYPES.has(file.type)) {
      setImageError("Unsupported format. Please select a JPEG, PNG, WebP, or GIF image.");
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setImageError("File exceeds 6 MB. Please choose a smaller photograph.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || "");
      const commaIdx = result.indexOf(",");
      const base64 = commaIdx >= 0 ? result.slice(commaIdx + 1) : result;
      setAttachment({
        mimeType: file.type,
        data: base64,
        previewUrl: result,
        fileName: file.name,
        sizeBytes: file.size,
      });
    };
    reader.onerror = () => {
      setImageError("Could not read this file. Please try another photo.");
    };
    reader.readAsDataURL(file);
  };

  const handleStartNewChat = () => {
    setInput("");
    setAttachment(null);
    setImageError(null);
    const id = `thread_${Date.now()}`;
    onUpsertThread(
      {
        id,
        title: language === "ar" ? "محادثة جديدة" : "New Conversation",
        updatedAt: new Date().toISOString(),
        language,
        profileId: activeProfileId,
        messages: [],
      },
      []
    );
    onSelectThread(id);
    setShowHistoryDrawer(false);
  };

  const handleSend = async (overrideText?: string) => {
    const promptText = (overrideText ?? input).trim();
    if ((!promptText && !attachment) || sending) return;

    const finalUserText =
      promptText ||
      "Please examine this attached image for general visual context and explain any limitations honestly.";

    const currentAttachment = attachment;
    const threadId = activeThread?.id || `thread_${Date.now()}`;
    const existingMessages = activeThread?.messages || [];

    const userMsg: ChatMessage = {
      id: `msg_${Date.now()}_u`,
      role: "user",
      text: finalUserText,
      timestamp: new Date().toISOString(),
      hasImage: Boolean(currentAttachment),
      imageFileName: currentAttachment?.fileName,
      profileId: activeProfileId,
    };

    const nextMessages = [...existingMessages, userMsg];
    const threadTitle =
      existingMessages.length === 0
        ? finalUserText.slice(0, 48) + (finalUserText.length > 48 ? "…" : "")
        : activeThread?.title || finalUserText.slice(0, 48);

    const updatedThread: ConversationThread = {
      id: threadId,
      title: threadTitle,
      updatedAt: new Date().toISOString(),
      language,
      profileId: activeProfileId,
      messages: nextMessages,
    };

    onUpsertThread(updatedThread, [userMsg]);
    onSelectThread(threadId);
    setInput("");
    setAttachment(null);
    setImageError(null);
    setSending(true);

    const historyPayload = nextMessages
      .filter((m) => !m.error)
      .slice(-12)
      .map((m) => ({
        role: m.role,
        text: m.text,
        hasImage: m.hasImage,
      }));

    const result = await sendChatMessage({
      messages: historyPayload,
      currentImage: currentAttachment
        ? { mimeType: currentAttachment.mimeType, data: currentAttachment.data }
        : null,
      language,
      explanationLevel,
      dubaiMode,
      dubaiZone,
      profileContext:
        activeProfile && activeProfile.consentConfirmed
          ? { label: activeProfile.label, ageGroup: activeProfile.ageGroup }
          : null,
    });

    setSending(false);

    if (!result.ok) {
      const errorMsg: ChatMessage = {
        id: `msg_${Date.now()}_e`,
        role: "assistant",
        text: result.error,
        timestamp: new Date().toISOString(),
        error: result.code || "ERROR",
        profileId: activeProfileId,
      };
      onUpsertThread(
        {
          ...updatedThread,
          updatedAt: new Date().toISOString(),
          messages: [...nextMessages, errorMsg],
        },
        [errorMsg]
      );
      return;
    }

    const aiMsg: ChatMessage = {
      id: `msg_${Date.now()}_a`,
      role: "assistant",
      text: result.response.summary || result.response.sections.whatIUnderstand,
      timestamp: new Date().toISOString(),
      structured: result.response,
      profileId: activeProfileId,
    };

    onUpsertThread(
      {
        ...updatedThread,
        updatedAt: new Date().toISOString(),
        messages: [...nextMessages, aiMsg],
      },
      [aiMsg]
    );
  };

  const toggleVoiceInput = () => {
    setVoiceNote(null);
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setVoiceNote(
        "Voice dictation is not supported in this browser. You can type your question directly below."
      );
      return;
    }
    try {
      const recognition = new Ctor();
      recognition.lang =
        language === "ar"
          ? "ar-AE"
          : language === "hi"
            ? "hi-IN"
            : language === "ur"
              ? "ur-PK"
              : language === "ml"
                ? "ml-IN"
                : "en-US";
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript;
        if (transcript) {
          setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
        }
      };
      recognition.onerror = () => {
        setVoiceNote("Microphone access was unavailable or timed out. Please type your message instead.");
        setListening(false);
      };
      recognition.onend = () => {
        setListening(false);
      };
      recognitionRef.current = recognition;
      setListening(true);
      recognition.start();
    } catch {
      setVoiceNote("Could not start microphone input. Please use text input.");
      setListening(false);
    }
  };

  const toggleReadAloud = (msgId: string, structured: StructuredAssistantResponse) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setVoiceNote("Audio playback is not supported in this browser.");
      return;
    }
    if (speakingMsgId === msgId) {
      window.speechSynthesis.cancel();
      setSpeakingMsgId(null);
      return;
    }
    window.speechSynthesis.cancel();
    const parts = [
      structured.urgencyBanner,
      structured.sections.whatIUnderstand,
      structured.sections.whatThisCouldMean,
      structured.sections.generalNextSteps,
      structured.sections.whatToMonitor,
      structured.sections.whenToSeekHelp,
      structured.summary,
    ].filter(Boolean);
    const utterance = new SpeechSynthesisUtterance(parts.join(". "));
    utterance.lang =
      language === "ar"
        ? "ar-AE"
        : language === "hi"
          ? "hi-IN"
          : language === "ur"
            ? "ur-PK"
            : language === "ml"
              ? "ml-IN"
              : "en-US";
    utterance.onend = () => setSpeakingMsgId(null);
    utterance.onerror = () => setSpeakingMsgId(null);
    setSpeakingMsgId(msgId);
    window.speechSynthesis.speak(utterance);
  };

  const renderStructuredResponse = (msgId: string, data: StructuredAssistantResponse) => {
    const isUrgent = data.urgency === "urgent";
    const isSoon = data.urgency === "soon";

    const sectionEntries: Array<{ num: string; label: string; body: string }> = [
      { num: "01", label: "What I understand", body: data.sections.whatIUnderstand },
      { num: "02", label: "What this could mean", body: data.sections.whatThisCouldMean },
      { num: "03", label: "Scientific explanation", body: data.sections.scientificExplanation },
      { num: "04", label: "General next steps", body: data.sections.generalNextSteps },
      { num: "05", label: "What to monitor", body: data.sections.whatToMonitor },
      { num: "06", label: "When to seek medical help", body: data.sections.whenToSeekHelp },
    ].filter((s) => Boolean(s.body && s.body.trim()));

    return (
      <div className="space-y-5">
        {(isUrgent || isSoon) && (
          <div
            className={`rounded-xl border p-4 flex items-start gap-3 ${
              isUrgent
                ? "bg-red-50 border-red-200 text-red-950"
                : "bg-amber-50 border-amber-200 text-amber-950"
            }`}
            role="alert"
          >
            {isUrgent ? (
              <ShieldAlert className="w-5 h-5 text-red-700 shrink-0 mt-0.5" aria-hidden="true" />
            ) : (
              <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
            )}
            <div className="space-y-1 text-sm">
              <p className="font-semibold">
                {isUrgent
                  ? "Urgent Warning Sign — Seek Immediate Medical Help"
                  : "Prompt Professional Advice Recommended"}
              </p>
              <p className="leading-relaxed">{data.urgencyBanner}</p>
              {isUrgent && (
                <p className="text-xs font-medium pt-1 tabular-nums">
                  Verified UAE Emergency Numbers: Ambulance 998 · Police 999 · Call your local emergency line if outside the UAE.
                </p>
              )}
            </div>
          </div>
        )}

        {/* Header Row */}
        <div className="flex flex-wrap items-start justify-between gap-3 pb-3.5 border-b border-[#E2E8F0]">
          <div className="space-y-0.5">
            <p className="text-xs text-[#64748B]">
              {data.bodySystem} ·{" "}
              {data.urgency === "urgent"
                ? "Urgent guidance"
                : data.urgency === "soon"
                  ? "See clinician soon"
                  : "General education"}
            </p>
            <h3 className="text-lg font-semibold text-[#0B1D33] tracking-tight">
              {data.mainConcern}
            </h3>
          </div>
          <button
            onClick={() => toggleReadAloud(msgId, data)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#0B1D33] bg-[#F1F5F9] hover:bg-[#E2E8F0] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {speakingMsgId === msgId ? (
              <>
                <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{copy.stopReading}</span>
              </>
            ) : (
              <>
                <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{copy.readAloud}</span>
              </>
            )}
          </button>
        </div>

        {/* Visual Context Block */}
        {data.imageObservation?.imageProvided && (
          <div className="rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] p-4 space-y-1.5 text-sm">
            <p className="text-xs font-semibold text-[#0B6E73]">
              Visual Context · {data.imageObservation.isClear ? "Observable details" : "Image unclear"}
            </p>
            <p className="text-[#0B1D33] leading-relaxed">{data.imageObservation.visibleDetails}</p>
            <p className="text-xs text-[#4B5D73] leading-relaxed">
              Limitations: {data.imageObservation.limitations}
            </p>
          </div>
        )}

        {/* Editorial Numbered Sections */}
        <div className="divide-y divide-[#F1F5F9]">
          {sectionEntries.map((sec) => (
            <div key={sec.num} className="py-3 first:pt-0 last:pb-0 grid grid-cols-1 sm:grid-cols-12 gap-1.5 sm:gap-4">
              <h4 className="sm:col-span-4 text-xs sm:text-[13px] font-semibold text-[#0B1D33] pt-0.5">
                <span className="font-mono text-[#0E8A8F] mr-1.5 tabular-nums">{sec.num}.</span>
                {sec.label}
              </h4>
              <p className="sm:col-span-8 text-sm text-[#334155] leading-relaxed whitespace-pre-line">
                {sec.body}
              </p>
            </div>
          ))}
        </div>

        {/* Optional Dubai Context Note */}
        {data.dubaiRelevanceNote && data.dubaiRelevanceNote.trim().length > 0 && (
          <div className="rounded-xl bg-[#F0FAFB] border border-[#CBEAEC] p-4 text-sm text-[#0B4F53] leading-relaxed">
            <span className="font-semibold">Dubai context note: </span>
            {data.dubaiRelevanceNote}
          </div>
        )}

        {/* Summary Recap */}
        {data.summary && (
          <div className="pt-3.5 border-t border-[#E2E8F0] text-sm text-[#0B1D33] leading-relaxed">
            <span className="font-semibold text-[#0B6E73]">Key takeaway: </span>
            {data.summary}
          </div>
        )}

        {/* Reference Transparency */}
        {data.sourceNotes && data.sourceNotes.length > 0 && (
          <div className="text-xs text-[#64748B] space-y-1">
            <p className="font-medium text-[#4B5D73]">Reference context:</p>
            <ul className="list-disc pl-4 space-y-0.5">
              {data.sourceNotes.map((note, idx) => (
                <li key={idx}>{note}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Recovery Guide Action */}
        {data.canBuildRecoveryGuide && !isUrgent && (
          <div className="pt-1 flex flex-wrap items-center gap-2">
            <button
              onClick={() =>
                onOpenRecoveryGuide(data.mainConcern, data.summary || data.sections.whatIUnderstand)
              }
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0B1D33] hover:bg-[#132B47] text-white text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <ClipboardList className="w-3.5 h-3.5 text-[#D6B672]" aria-hidden="true" />
              <span>Open in Personal Recovery Guide</span>
            </button>
          </div>
        )}

        {/* Tailored Follow-Up Questions */}
        {data.followUpQuestions && data.followUpQuestions.length > 0 && !isUrgent && (
          <div className="pt-4 border-t border-[#E2E8F0] space-y-2">
            <p className="text-xs font-medium text-[#64748B]">Suggested follow-up questions:</p>
            <div className="grid grid-cols-1 gap-1.5">
              {data.followUpQuestions.map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(q)}
                  disabled={sending}
                  className="text-left text-xs sm:text-[13px] px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] hover:border-[#0E8A8F] hover:bg-[#F0FAFB] text-[#0B1D33] transition-colors cursor-pointer disabled:opacity-50"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  const starterSuggestions = [
    {
      title: "Heat & hydration",
      text: "Why do I feel tired and dizzy after standing in warm weather?",
    },
    {
      title: "Science of healing",
      text: "Explain how the immune system reacts to a minor skin cut",
    },
    {
      title: "Everyday symptom",
      text: "I have had a mild sore throat for two days with no fever",
    },
    {
      title: "Emergency awareness",
      text: "Which warning signs mean a headache needs urgent medical care?",
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[calc(100vh-12rem)]">
        {/* Sidebar: Account Sync + History */}
        <aside
          className={`lg:col-span-3 bg-white border border-[#E2E8F0] rounded-2xl p-4 flex flex-col gap-4 shadow-xs ${
            showHistoryDrawer ? "block" : "hidden lg:flex"
          }`}
        >
          {/* Account / Guest Status Card */}
          <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3 space-y-2">
            {isCloudSynced && authUserLabel ? (
              <>
                <div className="flex items-center gap-2 text-xs font-semibold text-[#0B6E73]">
                  <Cloud className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">Chats saved to account</span>
                </div>
                <p className="text-xs text-[#0B1D33] font-medium truncate tabular-nums">
                  {authUserLabel}
                </p>
                <button
                  onClick={onSignOut}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-[#4B5D73] hover:text-red-700 cursor-pointer"
                >
                  <LogOut className="w-3 h-3" aria-hidden="true" />
                  <span>Sign out</span>
                </button>
              </>
            ) : (
              <>
                <p className="text-xs font-semibold text-[#0B1D33]">Guest Session</p>
                <p className="text-[11px] text-[#64748B] leading-snug">
                  Sign in with phone OTP or Google to save your past chats across visits.
                </p>
                <button
                  onClick={onOpenSignIn}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B1D33] hover:bg-[#0E8A8F] text-white text-xs font-medium transition-colors cursor-pointer"
                >
                  <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Sign in to save chats</span>
                </button>
              </>
            )}
          </div>

          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-[#0B1D33]">Past Chats</h2>
            <button
              onClick={handleStartNewChat}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-white bg-[#0E8A8F] hover:bg-[#0B6E73] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{copy.clearChat}</span>
            </button>
          </div>

          {/* Active Family Care Profile Picker */}
          <div className="space-y-1.5 pb-3 border-b border-[#E2E8F0]">
            <label htmlFor="chat-profile-select" className="text-xs text-[#64748B] block">
              Organising notes for
            </label>
            <select
              id="chat-profile-select"
              value={activeProfileId}
              onChange={(e) => onSelectProfile(e.target.value)}
              className="w-full text-xs sm:text-sm px-2.5 py-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-[#0B1D33] focus:outline-none focus:ring-2 focus:ring-[#0E8A8F]"
            >
              {profiles.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label} ({p.ageGroup})
                </option>
              ))}
            </select>
          </div>

          {/* Thread List */}
          <div className="flex-1 overflow-y-auto space-y-1 max-h-[340px] lg:max-h-[420px]">
            {cloudLoading ? (
              <div className="py-6 flex items-center gap-2 text-xs text-[#64748B]">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#0E8A8F]" aria-hidden="true" />
                <span>Loading saved chats...</span>
              </div>
            ) : visibleThreads.length === 0 ? (
              <p className="text-xs text-[#64748B] py-4 leading-relaxed">
                No conversations saved yet. Start a health question to begin.
              </p>
            ) : (
              visibleThreads.map((t) => {
                const isActive = t.id === activeThread?.id;
                return (
                  <div
                    key={t.id}
                    className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg transition-colors ${
                      isActive
                        ? "bg-[#F0FAFB] text-[#0B6E73] font-medium"
                        : "text-[#334155] hover:bg-[#F8FAFC]"
                    }`}
                  >
                    <button
                      onClick={() => {
                        onSelectThread(t.id);
                        setShowHistoryDrawer(false);
                      }}
                      className="flex-1 text-left truncate cursor-pointer text-xs sm:text-[13px]"
                    >
                      {t.title}
                    </button>
                    <button
                      onClick={() => onDeleteThread(t.id)}
                      aria-label="Delete conversation"
                      className="p-1 text-[#94A3B8] hover:text-red-600 cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                );
              })
            )}
          </div>

          {cloudSyncError && (
            <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-2 leading-snug">
              {cloudSyncError}
            </p>
          )}

          <div className="pt-3 border-t border-[#E2E8F0] space-y-2">
            <p className="text-[11px] text-[#64748B] leading-snug">
              {isCloudSynced
                ? "Conversation text syncs privately to your signed-in account. Images are never stored."
                : saveHistoryEnabled
                  ? "Guest chats stay on this device only. Images are never saved."
                  : "Local history saving is turned off in Privacy & Safety."}
            </p>
            {threads.length > 0 && !isCloudSynced && (
              <button
                onClick={onClearAllThreads}
                className="text-xs text-red-700 hover:underline cursor-pointer"
              >
                Clear device conversations
              </button>
            )}
          </div>
        </aside>

        {/* Main Polished AI Chat Canvas */}
        <section className="lg:col-span-9 flex flex-col bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden shadow-xs">
          {/* Refined AI Identity Header */}
          <div className="px-4 sm:px-6 py-3.5 border-b border-[#E2E8F0] bg-gradient-to-r from-[#0B1D33] via-[#102944] to-[#0B1D33] text-white flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <CareLensMark className="w-8 h-8 shrink-0" />
              <div className="leading-tight">
                <p className="font-display text-sm font-semibold text-white">
                  Care Lens AI Companion
                </p>
                <p className="text-[11px] text-slate-300">
                  Educational health guidance · {explanationLevel === "scientific" ? "Scientific depth" : explanationLevel === "step_by_step" ? "Step-by-step" : "Plain language"}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setShowHistoryDrawer((v) => !v)}
                className="lg:hidden inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium text-white cursor-pointer"
              >
                <History className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Chats</span>
              </button>

              <select
                aria-label="Response language"
                value={language}
                onChange={(e) => onLanguageChange(e.target.value as LanguageCode)}
                className="text-xs font-medium px-2.5 py-1.5 rounded-lg bg-white/10 border border-white/20 text-white focus:outline-none focus:ring-2 focus:ring-[#14A6AB] cursor-pointer"
              >
                {LANGUAGE_OPTIONS.map((opt) => (
                  <option key={opt.code} value={opt.code} className="text-[#0B1D33]">
                    {opt.nativeLabel} {opt.uiTier === "ai_beta" ? "(AI)" : ""}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Secondary Mode Toolbar */}
          <div className="px-4 sm:px-6 py-2.5 border-b border-[#E2E8F0] bg-[#F8FAFC] flex flex-wrap items-center justify-between gap-2.5">
            <div
              className="inline-flex items-center bg-[#E2E8F0]/75 p-0.5 rounded-lg"
              role="tablist"
              aria-label="Explanation depth"
            >
              {(
                [
                  { id: "simple", label: copy.levelSimple },
                  { id: "scientific", label: copy.levelScientific },
                  { id: "step_by_step", label: copy.levelSteps },
                ] as const
              ).map((lvl) => (
                <button
                  key={lvl.id}
                  role="tab"
                  aria-selected={explanationLevel === lvl.id}
                  onClick={() => setExplanationLevel(lvl.id)}
                  className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    explanationLevel === lvl.id
                      ? "bg-white text-[#0B1D33] shadow-xs"
                      : "text-[#4B5D73] hover:text-[#0B1D33]"
                  }`}
                >
                  {lvl.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => onDubaiModeChange(!dubaiMode)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  dubaiMode
                    ? "bg-[#F0FAFB] border-[#0E8A8F] text-[#0B6E73]"
                    : "bg-white border-[#E2E8F0] text-[#4B5D73] hover:text-[#0B1D33]"
                }`}
              >
                {dubaiMode ? copy.dubaiModeOn : copy.dubaiModeOff}
              </button>

              {dubaiMode && (
                <select
                  aria-label="Dubai area context"
                  value={dubaiZone}
                  onChange={(e) => onDubaiZoneChange(e.target.value as DubaiZoneKey)}
                  className="text-xs px-2 py-1 rounded-lg border border-[#E2E8F0] bg-white text-[#0B1D33] cursor-pointer"
                >
                  {DUBAI_ZONE_OPTIONS.map((z) => (
                    <option key={z.key} value={z.key}>
                      {z.label}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          {/* Messages Viewport */}
          <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 space-y-6 min-h-[380px] max-h-[600px] bg-gradient-to-b from-[#F8FAFC]/50 to-white">
            {messages.length === 0 ? (
              <div className="py-6 sm:py-10 max-w-2xl mx-auto space-y-8 animate-fade-rise">
                <div className="text-center space-y-3">
                  <CareLensMark className="w-12 h-12 mx-auto" />
                  <h2 className="text-2xl font-semibold text-[#0B1D33] tracking-tight text-balance">
                    What health question can I help clarify today?
                  </h2>
                  <p className="text-sm text-[#4B5D73] leading-relaxed max-w-lg mx-auto">
                    Ask in natural language, switch explanation depth anytime, use voice input, or attach a photograph for careful non-diagnostic visual context.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {starterSuggestions.map((item) => (
                    <button
                      key={item.text}
                      onClick={() => handleSend(item.text)}
                      className="text-left p-4 rounded-xl border border-[#E2E8F0] bg-white hover:border-[#0E8A8F] hover:bg-[#F0FAFB]/70 transition-colors cursor-pointer space-y-1 group"
                    >
                      <p className="text-xs font-semibold text-[#0E8A8F]">{item.title}</p>
                      <p className="text-sm text-[#0B1D33] group-hover:text-[#0B6E73] leading-snug">
                        {item.text}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  {msg.role === "assistant" && (
                    <CareLensMark className="w-7 h-7 shrink-0 mt-1 hidden sm:block" />
                  )}

                  {msg.role === "user" ? (
                    <div className="max-w-[85%] sm:max-w-[72%] rounded-2xl rounded-br-sm bg-[#0B1D33] text-white px-4 py-3 space-y-1.5 shadow-xs">
                      {msg.hasImage && (
                        <div className="inline-flex items-center gap-1.5 text-xs text-[#D6B672]">
                          <Camera className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Photo attached (not saved): {msg.imageFileName || "Image"}</span>
                        </div>
                      )}
                      <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                    </div>
                  ) : msg.error ? (
                    <div
                      className="w-full max-w-2xl rounded-xl border border-red-200 bg-red-50 px-4 py-3.5 text-sm text-red-900 space-y-1"
                      role="alert"
                    >
                      <p className="font-semibold">Unable to complete request</p>
                      <p className="leading-relaxed">{msg.text}</p>
                      {msg.error === "API_KEY_MISSING" && (
                        <p className="text-xs text-red-800 pt-1">
                          To enable live Gemini responses, configure GEMINI_API_KEY in Settings &gt; Secrets.
                        </p>
                      )}
                    </div>
                  ) : (
                    <div className="w-full max-w-3xl rounded-2xl rounded-tl-sm bg-white border border-[#E2E8F0] px-5 py-5 shadow-xs">
                      {msg.structured ? (
                        renderStructuredResponse(msg.id, msg.structured)
                      ) : (
                        <p className="text-sm text-[#0B1D33] leading-relaxed">{msg.text}</p>
                      )}
                    </div>
                  )}
                </div>
              ))
            )}

            {sending && (
              <div className="flex items-start gap-3 justify-start">
                <CareLensMark className="w-7 h-7 shrink-0 mt-0.5 hidden sm:block" />
                <div className="rounded-2xl border border-[#E2E8F0] bg-white px-4 py-3.5 inline-flex items-center gap-2.5 text-sm text-[#4B5D73] shadow-xs">
                  <Loader2 className="w-4 h-4 animate-spin text-[#0E8A8F]" aria-hidden="true" />
                  <span>Care Lens is thinking through your question...</span>
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Elevated Composer */}
          <div className="p-3.5 sm:p-4 border-t border-[#E2E8F0] bg-white space-y-2.5">
            {imageError && (
              <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2 flex items-center justify-between gap-2">
                <span>{imageError}</span>
                <button
                  onClick={() => setImageError(null)}
                  className="text-red-800 hover:text-red-950 cursor-pointer"
                  aria-label="Dismiss image error"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            )}

            {voiceNote && (
              <div className="text-xs text-[#4B5D73] bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-3 py-2 flex items-center justify-between gap-2">
                <span>{voiceNote}</span>
                <button
                  onClick={() => setVoiceNote(null)}
                  className="cursor-pointer"
                  aria-label="Dismiss voice note"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            )}

            {attachment && (
              <div className="flex items-center gap-3 p-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
                <img
                  src={attachment.previewUrl}
                  alt="Attached preview for visual context"
                  className="w-12 h-12 rounded-lg object-cover border border-[#E2E8F0]"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-[#0B1D33] truncate">
                    {attachment.fileName}
                  </p>
                  <p className="text-xs text-[#64748B] tabular-nums">
                    {(attachment.sizeBytes / 1024).toFixed(0)} KB · Single-turn visual review (never stored)
                  </p>
                </div>
                <button
                  onClick={() => setAttachment(null)}
                  className="p-1.5 text-[#64748B] hover:text-red-600 cursor-pointer"
                  aria-label="Remove attached image"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            )}

            <div className="flex items-end gap-2 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] p-1.5 focus-within:ring-2 focus-within:ring-[#0E8A8F] focus-within:border-[#0E8A8F] focus-within:bg-white transition-all">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="hidden"
                onChange={(e) => {
                  handleFileSelected(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                title={copy.attachImage}
                aria-label={copy.attachImage}
                className="p-2.5 rounded-lg hover:bg-[#E2E8F0]/70 text-[#4B5D73] hover:text-[#0B1D33] transition-colors cursor-pointer shrink-0"
              >
                <Camera className="w-5 h-5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={toggleVoiceInput}
                title={listening ? copy.voiceStop : copy.voiceStart}
                aria-label={listening ? copy.voiceStop : copy.voiceStart}
                className={`p-2.5 rounded-lg transition-colors cursor-pointer shrink-0 ${
                  listening
                    ? "bg-red-50 text-red-700"
                    : "hover:bg-[#E2E8F0]/70 text-[#4B5D73] hover:text-[#0B1D33]"
                }`}
              >
                {listening ? (
                  <MicOff className="w-5 h-5" aria-hidden="true" />
                ) : (
                  <Mic className="w-5 h-5" aria-hidden="true" />
                )}
              </button>

              <textarea
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder={listening ? copy.listening : copy.chatPlaceholder}
                className="flex-1 resize-none bg-transparent px-2 py-2.5 text-sm text-[#0B1D33] placeholder:text-[#64748B] focus:outline-none min-h-[40px] max-h-32"
              />

              <button
                type="button"
                onClick={() => handleSend()}
                disabled={sending || (!input.trim() && !attachment)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#0E8A8F] hover:bg-[#0B6E73] disabled:bg-[#CBD5E1] text-white text-sm font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap shrink-0"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
                <span className="hidden sm:inline">{copy.send}</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#64748B] px-1">
              <span>
                <CheckCircle2 className="w-3 h-3 inline mr-1 text-[#0E8A8F]" aria-hidden="true" />
                Care Lens provides educational health information, not a diagnosis.
              </span>
              <span className="tabular-nums">Emergency (UAE): 998</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
