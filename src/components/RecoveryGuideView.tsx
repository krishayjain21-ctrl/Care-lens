import { useEffect, useState } from "react";
import {
  Bell,
  Check,
  ClipboardList,
  Loader2,
  Plus,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import type {
  FamilyProfile,
  HealthReminder,
  LanguageCode,
  RecoveryGuide,
} from "@/src/types/careLens";
import { generateRecoveryGuide } from "@/src/utils/api";

interface RecoveryGuideViewProps {
  language: LanguageCode;
  dubaiMode: boolean;
  initialTopic: string | null;
  initialContext: string | null;
  onConsumeInitial: () => void;
  reminders: HealthReminder[];
  onAddReminder: (reminder: HealthReminder) => void;
  onToggleReminder: (id: string) => void;
  onDeleteReminder: (id: string) => void;
  profiles: FamilyProfile[];
  activeProfileId: string;
}

const SAMPLE_TOPICS = [
  "Mild heat fatigue after spending time outdoors",
  "Minor dry cough or throat irritation in air-conditioned rooms",
  "Minor scraped knee recovery and monitoring",
  "General post-exercise muscle soreness",
];

export function RecoveryGuideView({
  language,
  dubaiMode,
  initialTopic,
  initialContext,
  onConsumeInitial,
  reminders,
  onAddReminder,
  onToggleReminder,
  onDeleteReminder,
  profiles,
  activeProfileId,
}: RecoveryGuideViewProps) {
  const [topic, setTopic] = useState("");
  const [context, setContext] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [guide, setGuide] = useState<RecoveryGuide | null>(null);
  const [addedTitles, setAddedTitles] = useState<Set<string>>(new Set());

  // Smart Health Reminder form
  const [remTitle, setRemTitle] = useState("");
  const [remNote, setRemNote] = useState("");
  const [remTime, setRemTime] = useState("09:00");
  const [remFreq, setRemFreq] = useState<HealthReminder["frequency"]>("Daily");
  const [remCat, setRemCat] = useState<HealthReminder["category"]>("Hydration & Wellness");
  const [remFeedback, setRemFeedback] = useState<string | null>(null);

  const activeProfile = profiles.find((p) => p.id === activeProfileId) || profiles[0];
  const profileReminders = reminders.filter((r) => r.profileId === activeProfileId);

  const runGenerate = async (targetTopic: string, targetContext: string) => {
    if (!targetTopic.trim()) return;
    setError(null);
    setLoading(true);
    setAddedTitles(new Set());
    const res = await generateRecoveryGuide({
      topic: targetTopic.trim(),
      context: targetContext.trim(),
      language,
      dubaiMode,
    });
    setLoading(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setGuide(res.guide);
  };

  useEffect(() => {
    if (initialTopic) {
      setTopic(initialTopic);
      setContext(initialContext || "");
      void runGenerate(initialTopic, initialContext || "");
      onConsumeInitial();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialTopic]);

  const handleCreateCustomReminder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!remTitle.trim()) return;
    const item: HealthReminder = {
      id: `rem_${Date.now()}`,
      title: remTitle.trim(),
      note: remNote.trim() || "Optional general wellness reminder.",
      time: remTime,
      frequency: remFreq,
      category: remCat,
      enabled: true,
      profileId: activeProfileId,
      createdAt: new Date().toISOString(),
    };
    onAddReminder(item);
    setRemTitle("");
    setRemNote("");
    setRemFeedback("Reminder saved locally on this device.");
    setTimeout(() => setRemFeedback(null), 3000);
  };

  const handleAddSuggestedReminder = (item: {
    title: string;
    note: string;
    frequencyLabel: string;
  }) => {
    onAddReminder({
      id: `rem_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      title: item.title,
      note: `${item.note} (${item.frequencyLabel})`,
      time: "10:00",
      frequency: "Daily",
      category: "Observation Check-in",
      enabled: true,
      profileId: activeProfileId,
      createdAt: new Date().toISOString(),
    });
    setAddedTitles((prev) => new Set(prev).add(item.title));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Header */}
      <div className="border-b border-[#E2E8F0] pb-6 space-y-2 max-w-3xl">
        <p className="text-xs font-medium text-[#0B6E73]">
          Feature 02 & Feature 04 · Educational Guidance & Optional Reminders
        </p>
        <h1 className="text-2xl sm:text-3xl font-semibold text-[#0B1D33] tracking-tight">
          Personal Recovery Guide & Smart Health Reminders
        </h1>
        <p className="text-sm text-[#4B5D73] leading-relaxed">
          Organised, educational next-step guidance generated with Gemini for general awareness. Care Lens never promises recovery, never prescribes medication, and never builds automatic medication schedules.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Personal Recovery Guide Generator */}
        <section className="lg:col-span-7 space-y-6">
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-4">
            <div className="flex items-center gap-2">
              <ClipboardList className="w-5 h-5 text-[#0E8A8F]" aria-hidden="true" />
              <h2 className="text-lg font-semibold text-[#0B1D33]">
                Build an Educational Recovery Guide
              </h2>
            </div>

            <div className="space-y-3">
              <div>
                <label htmlFor="recovery-topic" className="text-xs font-medium text-[#0B1D33] block mb-1">
                  Health concern or topic
                </label>
                <input
                  id="recovery-topic"
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="e.g., Mild headache after warm outdoor walk"
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#CBD5E1] bg-white text-[#0B1D33] focus:outline-none focus:ring-2 focus:ring-[#0E8A8F]"
                />
              </div>

              <div>
                <label htmlFor="recovery-context" className="text-xs font-medium text-[#0B1D33] block mb-1">
                  Optional context
                </label>
                <textarea
                  id="recovery-context"
                  rows={2}
                  value={context}
                  onChange={(e) => setContext(e.target.value)}
                  placeholder="Duration, comfort level, or questions you want to prepare for a doctor..."
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#CBD5E1] bg-white text-[#0B1D33] focus:outline-none focus:ring-2 focus:ring-[#0E8A8F]"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                {SAMPLE_TOPICS.map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => setTopic(sample)}
                    className="text-xs px-2.5 py-1.5 rounded-md border border-[#E2E8F0] hover:border-[#0E8A8F] hover:bg-[#F0FAFB] text-[#4B5D73] hover:text-[#0B1D33] cursor-pointer transition-colors"
                  >
                    {sample}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => runGenerate(topic, context)}
                disabled={!topic.trim() || loading}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0E8A8F] hover:bg-[#0B6E73] disabled:bg-[#94A3B8] text-white text-sm font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    <span>Preparing 6-stage educational guide...</span>
                  </>
                ) : (
                  <span>Generate Educational Guide</span>
                )}
              </button>
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900" role="alert">
              <p className="font-semibold mb-1">Could not generate guide</p>
              <p>{error}</p>
            </div>
          )}

          {guide && (
            <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-6 animate-fade-rise">
              <div className="pb-4 border-b border-[#E2E8F0] space-y-1">
                <p className="text-xs text-[#64748B]">
                  {guide.bodySystem} · Educational 6-Stage Guide · Non-prescriptive
                </p>
                <h3 className="text-xl font-semibold text-[#0B1D33]">{guide.topicTitle}</h3>
              </div>

              <div className="divide-y divide-[#E2E8F0]">
                {guide.stages.map((stage) => (
                  <div key={stage.stageNumber} className="py-4 first:pt-0 space-y-2">
                    <h4 className="text-sm sm:text-[15px] font-semibold text-[#0B1D33]">
                      <span className="font-mono tabular-nums text-[#0E8A8F] mr-2">
                        {stage.stageNumber}.
                      </span>
                      {stage.title}
                    </h4>
                    <p className="text-sm text-[#4B5D73] leading-relaxed">{stage.overview}</p>
                    {stage.points.length > 0 && (
                      <ul className="list-disc pl-5 text-sm text-[#334155] space-y-1">
                        {stage.points.map((pt, i) => (
                          <li key={i}>{pt}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>

              {guide.dubaiTip && (
                <div className="rounded-lg bg-[#F0FAFB] border border-[#CBEAEC] p-4 text-sm text-[#0B4F53]">
                  <strong className="font-semibold">Dubai environment note: </strong>
                  {guide.dubaiTip}
                </div>
              )}

              {/* Suggested optional wellness reminders */}
              {guide.suggestedReminders.length > 0 && (
                <div className="pt-4 border-t border-[#E2E8F0] space-y-3">
                  <p className="text-xs font-semibold text-[#0B1D33]">
                    Optional wellness reminders you may choose to add (no medications):
                  </p>
                  <div className="space-y-2">
                    {guide.suggestedReminders.map((rem) => {
                      const alreadyAdded = addedTitles.has(rem.title);
                      return (
                        <div
                          key={rem.title}
                          className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]"
                        >
                          <div className="space-y-0.5">
                            <p className="text-sm font-medium text-[#0B1D33]">{rem.title}</p>
                            <p className="text-xs text-[#64748B]">
                              {rem.note} · {rem.frequencyLabel}
                            </p>
                          </div>
                          <button
                            onClick={() => handleAddSuggestedReminder(rem)}
                            disabled={alreadyAdded}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer shrink-0 whitespace-nowrap ${
                              alreadyAdded
                                ? "bg-emerald-50 text-emerald-800 border border-emerald-200 cursor-default"
                                : "bg-white border border-[#CBD5E1] hover:border-[#0E8A8F] text-[#0B1D33]"
                            }`}
                          >
                            {alreadyAdded ? (
                              <>
                                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Added</span>
                              </>
                            ) : (
                              <>
                                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Add Reminder</span>
                              </>
                            )}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <p className="text-xs text-[#64748B] pt-2 border-t border-[#E2E8F0]">
                {guide.disclaimer}
              </p>
            </div>
          )}
        </section>

        {/* Right: Smart Health Reminders */}
        <aside className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Bell className="w-5 h-5 text-[#A67F35]" aria-hidden="true" />
                <h2 className="text-lg font-semibold text-[#0B1D33]">Smart Health Reminders</h2>
              </div>
              <span className="text-xs text-[#64748B]">{activeProfile?.label}</span>
            </div>

            <p className="text-xs text-[#4B5D73] leading-relaxed">
              User-controlled reminders for general wellness habits (hydration, rest, monitoring notes) or following existing doctor instructions. Saved only on this device.
            </p>

            <form onSubmit={handleCreateCustomReminder} className="space-y-3 pt-2 border-t border-[#E2E8F0]">
              <div>
                <label htmlFor="rem-title" className="text-xs font-medium text-[#0B1D33] block mb-1">
                  Reminder title
                </label>
                <input
                  id="rem-title"
                  type="text"
                  required
                  value={remTitle}
                  onChange={(e) => setRemTitle(e.target.value)}
                  placeholder="e.g., Afternoon water check-in"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-[#CBD5E1] focus:outline-none focus:ring-2 focus:ring-[#0E8A8F]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="rem-time" className="text-xs font-medium text-[#0B1D33] block mb-1">
                    Time
                  </label>
                  <input
                    id="rem-time"
                    type="time"
                    value={remTime}
                    onChange={(e) => setRemTime(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#CBD5E1] tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="rem-freq" className="text-xs font-medium text-[#0B1D33] block mb-1">
                    Frequency
                  </label>
                  <select
                    id="rem-freq"
                    value={remFreq}
                    onChange={(e) => setRemFreq(e.target.value as HealthReminder["frequency"])}
                    className="w-full px-2.5 py-2 text-sm rounded-lg border border-[#CBD5E1] bg-white"
                  >
                    <option value="Once">Once</option>
                    <option value="Daily">Daily</option>
                    <option value="Twice Daily">Twice Daily</option>
                    <option value="Weekly">Weekly</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="rem-cat" className="text-xs font-medium text-[#0B1D33] block mb-1">
                  Category
                </label>
                <select
                  id="rem-cat"
                  value={remCat}
                  onChange={(e) => setRemCat(e.target.value as HealthReminder["category"])}
                  className="w-full px-2.5 py-2 text-sm rounded-lg border border-[#CBD5E1] bg-white"
                >
                  <option value="Hydration & Wellness">Hydration & Wellness</option>
                  <option value="Observation Check-in">Observation Check-in</option>
                  <option value="Professional Follow-up">Professional Follow-up</option>
                </select>
              </div>

              <div>
                <label htmlFor="rem-note" className="text-xs font-medium text-[#0B1D33] block mb-1">
                  Optional note
                </label>
                <input
                  id="rem-note"
                  type="text"
                  value={remNote}
                  onChange={(e) => setRemNote(e.target.value)}
                  placeholder="e.g., Prepare questions for clinic visit"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-[#CBD5E1]"
                />
              </div>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#0B1D33] hover:bg-[#132B47] text-white text-sm font-medium cursor-pointer transition-colors"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Save Reminder</span>
              </button>
              {remFeedback && <p className="text-xs text-[#0B6E73]">{remFeedback}</p>}
            </form>

            {/* Saved Reminders List */}
            <div className="pt-4 border-t border-[#E2E8F0] space-y-2.5">
              <p className="text-xs font-medium text-[#64748B]">
                Your saved reminders ({profileReminders.length})
              </p>
              {profileReminders.length === 0 ? (
                <p className="text-xs text-[#64748B] py-3">
                  No reminders saved yet. Add a general wellness check-in above or import one from a generated recovery guide.
                </p>
              ) : (
                <div className="space-y-2">
                  {profileReminders.map((r) => (
                    <div
                      key={r.id}
                      className={`p-3 rounded-lg border flex items-start justify-between gap-3 ${
                        r.enabled
                          ? "bg-white border-[#CBD5E1]"
                          : "bg-[#F8FAFC] border-[#E2E8F0] opacity-70"
                      }`}
                    >
                      <div className="space-y-0.5 min-w-0">
                        <p className="text-sm font-medium text-[#0B1D33] truncate">{r.title}</p>
                        <p className="text-xs text-[#64748B] tabular-nums">
                          {r.time} · {r.frequency} · {r.category}
                        </p>
                        {r.note && <p className="text-xs text-[#4B5D73]">{r.note}</p>}
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          onClick={() => onToggleReminder(r.id)}
                          className={`px-2 py-1 rounded text-xs font-medium cursor-pointer border ${
                            r.enabled
                              ? "border-[#0E8A8F] text-[#0B6E73] bg-[#F0FAFB]"
                              : "border-[#CBD5E1] text-[#64748B] bg-white"
                          }`}
                        >
                          {r.enabled ? "On" : "Paused"}
                        </button>
                        <button
                          onClick={() => onDeleteReminder(r.id)}
                          aria-label="Delete reminder"
                          className="p-1.5 text-[#94A3B8] hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] p-3 flex items-start gap-2 text-xs text-[#4B5D73]">
              <ShieldCheck className="w-4 h-4 text-[#0E8A8F] shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Note: Browser-local reminders are stored on this device and do not send background push notifications while the tab is closed.
              </span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
