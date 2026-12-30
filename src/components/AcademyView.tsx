import { useState } from "react";
import { ArrowRight, CheckCircle2, BookOpen } from "lucide-react";
import { ACADEMY_LESSONS } from "@/src/data/academyLessons";
import type { AcademyLesson } from "@/src/types/careLens";

interface AcademyViewProps {
  completedIds: string[];
  onToggleComplete: (id: string) => void;
  onAskAboutLesson: (prompt: string) => void;
}

const CATEGORIES: Array<"All" | AcademyLesson["category"]> = [
  "All",
  "Body Systems",
  "Prevention",
  "Health Literacy",
  "Emergency Readiness",
  "Medical Terms",
];

export function AcademyView({
  completedIds,
  onToggleComplete,
  onAskAboutLesson,
}: AcademyViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<"All" | AcademyLesson["category"]>("All");
  const [activeLessonId, setActiveLessonId] = useState<string>(ACADEMY_LESSONS[0].id);
  const [quizSelection, setQuizSelection] = useState<Record<string, number>>({});

  const filtered =
    selectedCategory === "All"
      ? ACADEMY_LESSONS
      : ACADEMY_LESSONS.filter((l) => l.category === selectedCategory);

  const activeLesson =
    ACADEMY_LESSONS.find((l) => l.id === activeLessonId) || filtered[0] || ACADEMY_LESSONS[0];

  const chosenAnswer = quizSelection[activeLesson.id];
  const hasAnswered = chosenAnswer !== undefined;
  const isCorrect = hasAnswered && chosenAnswer === activeLesson.quiz.correctIndex;
  const isDone = completedIds.includes(activeLesson.id);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E2E8F0] pb-6">
        <div className="space-y-1.5 max-w-2xl">
          <p className="text-xs font-medium text-[#0B6E73]">
            Feature 11 · Interactive Health Education
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold text-[#0B1D33] tracking-tight">
            Health Literacy Academy
          </h1>
          <p className="text-sm text-[#4B5D73] leading-relaxed">
            Explore plain-language lessons covering human body systems, everyday medical terms, reliable sources, and emergency readiness.
          </p>
        </div>

        <div className="text-sm text-[#4B5D73] tabular-nums shrink-0">
          Completed:{" "}
          <strong className="text-[#0B1D33]">
            {completedIds.length} / {ACADEMY_LESSONS.length}
          </strong>{" "}
          lessons
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap items-center gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              selectedCategory === cat
                ? "bg-[#0B1D33] text-white"
                : "bg-white border border-[#E2E8F0] text-[#4B5D73] hover:border-[#0E8A8F] hover:text-[#0B1D33]"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Lesson List */}
        <aside className="lg:col-span-4 space-y-2">
          {filtered.map((lesson) => {
            const active = lesson.id === activeLesson.id;
            const done = completedIds.includes(lesson.id);
            return (
              <button
                key={lesson.id}
                onClick={() => setActiveLessonId(lesson.id)}
                className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer space-y-1.5 ${
                  active
                    ? "bg-[#F0FAFB] border-[#0E8A8F]"
                    : "bg-white border-[#E2E8F0] hover:border-[#CBD5E1]"
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs text-[#64748B]">
                  <span className="font-mono tabular-nums text-[#0E8A8F] font-medium">
                    {lesson.number}. {lesson.category}
                  </span>
                  {done && (
                    <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      Done
                    </span>
                  )}
                </div>
                <h2 className="text-sm font-semibold text-[#0B1D33] leading-snug">
                  {lesson.title}
                </h2>
                <p className="text-xs text-[#64748B]">{lesson.readTime}</p>
              </button>
            );
          })}
        </aside>

        {/* Active Lesson Reader */}
        <article className="lg:col-span-8 bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-8 space-y-6">
          <div className="pb-5 border-b border-[#E2E8F0] flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="space-y-2">
              <p className="text-xs text-[#64748B]">
                Lesson {activeLesson.number} · {activeLesson.bodySystem} · {activeLesson.readTime}
              </p>
              <h2 className="text-2xl font-semibold text-[#0B1D33] tracking-tight">
                {activeLesson.title}
              </h2>
              <p className="text-sm text-[#4B5D73] leading-relaxed">{activeLesson.summary}</p>
            </div>
            <button
              onClick={() => onToggleComplete(activeLesson.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border cursor-pointer shrink-0 whitespace-nowrap ${
                isDone
                  ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                  : "bg-white border-[#CBD5E1] text-[#0B1D33] hover:border-[#0E8A8F]"
              }`}
            >
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              <span>{isDone ? "Completed" : "Mark Complete"}</span>
            </button>
          </div>

          {/* Core Content */}
          <div className="space-y-4">
            {activeLesson.content.map((para, i) => (
              <p key={i} className="text-[15px] text-[#334155] leading-relaxed max-w-[70ch]">
                {para}
              </p>
            ))}
          </div>

          {/* Key Terms Glossary */}
          <div className="space-y-3 pt-2">
            <h3 className="text-sm font-semibold text-[#0B1D33]">Key terms in plain language</h3>
            <div className="divide-y divide-[#E2E8F0] border-t border-b border-[#E2E8F0]">
              {activeLesson.keyConcepts.map((kc) => (
                <div key={kc.term} className="py-3 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4">
                  <dt className="sm:col-span-4 text-sm font-semibold text-[#0B1D33]">{kc.term}</dt>
                  <dd className="sm:col-span-8 text-sm text-[#4B5D73] leading-relaxed">
                    {kc.explanation}
                  </dd>
                </div>
              ))}
            </div>
          </div>

          {/* Dubai Context & When to Seek Care */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-lg bg-[#F0FAFB] border border-[#CBEAEC] p-4 space-y-1">
              <p className="text-xs font-semibold text-[#0B6E73]">Local Dubai relevance</p>
              <p className="text-xs sm:text-sm text-[#0B4F53] leading-relaxed">
                {activeLesson.dubaiNote}
              </p>
            </div>
            <div className="rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] p-4 space-y-1">
              <p className="text-xs font-semibold text-[#0B1D33]">When to seek professional care</p>
              <p className="text-xs sm:text-sm text-[#4B5D73] leading-relaxed">
                {activeLesson.whenToSeekCare}
              </p>
            </div>
          </div>

          {/* Interactive Quiz */}
          <div className="pt-5 border-t border-[#E2E8F0] space-y-3">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#A67F35]" aria-hidden="true" />
              <h3 className="text-sm font-semibold text-[#0B1D33]">Quick understanding check</h3>
            </div>
            <p className="text-sm text-[#0B1D33] font-medium">{activeLesson.quiz.question}</p>
            <div className="space-y-2">
              {activeLesson.quiz.options.map((opt, idx) => {
                const selected = chosenAnswer === idx;
                const isRightOption = idx === activeLesson.quiz.correctIndex;
                let style = "border-[#E2E8F0] bg-white hover:border-[#0E8A8F] text-[#0B1D33]";
                if (hasAnswered) {
                  if (isRightOption) {
                    style = "border-emerald-300 bg-emerald-50 text-emerald-950";
                  } else if (selected) {
                    style = "border-red-300 bg-red-50 text-red-950";
                  } else {
                    style = "border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B]";
                  }
                }
                return (
                  <button
                    key={idx}
                    onClick={() => {
                      setQuizSelection((prev) => ({ ...prev, [activeLesson.id]: idx }));
                      if (idx === activeLesson.quiz.correctIndex && !completedIds.includes(activeLesson.id)) {
                        onToggleComplete(activeLesson.id);
                      }
                    }}
                    className={`w-full text-left px-4 py-2.5 rounded-lg border text-sm transition-colors cursor-pointer ${style}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            {hasAnswered && (
              <p
                className={`text-sm leading-relaxed ${
                  isCorrect ? "text-emerald-800" : "text-[#4B5D73]"
                }`}
              >
                <strong>{isCorrect ? "Correct — " : "Good try — "}</strong>
                {activeLesson.quiz.explanation}
              </p>
            )}
          </div>

          <div className="pt-4 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-[#64748B]">Have a follow-up question about this lesson?</p>
            <button
              onClick={() =>
                onAskAboutLesson(
                  `I just read the Health Literacy Academy lesson "${activeLesson.title}". Can you explain one real-life example in simple terms?`
                )
              }
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0E8A8F] hover:bg-[#0B6E73] text-white text-xs font-semibold cursor-pointer"
            >
              <span>Discuss with AI Assistant</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </article>
      </div>
    </div>
  );
}
