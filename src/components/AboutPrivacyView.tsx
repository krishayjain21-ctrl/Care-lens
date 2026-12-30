import { ShieldCheck, Trash2, Lock, HeartHandshake } from "lucide-react";
import { CORE_DISCLAIMER_EN, CORE_DISCLAIMER_AR } from "@/src/data/locales";
import { VERIFIED_UAE_CONTACTS } from "@/src/data/academyLessons";

interface AboutPrivacyViewProps {
  mode: "about" | "privacy";
  saveHistoryEnabled: boolean;
  onToggleSaveHistory: (enabled: boolean) => void;
  onClearAllData: () => void;
  clearedNotice: boolean;
  geminiConfigured: boolean | null;
}

export function AboutPrivacyView({
  mode,
  saveHistoryEnabled,
  onToggleSaveHistory,
  onClearAllData,
  clearedNotice,
  geminiConfigured,
}: AboutPrivacyViewProps) {
  if (mode === "about") {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
        <div className="border-b border-[#E2E8F0] pb-6 space-y-3">
          <p className="text-xs font-medium text-[#A67F35]">
            Dubai Chambers Innovation Project
          </p>
          <h1 className="text-3xl font-semibold text-[#0B1D33] tracking-tight">
            About Care Lens
          </h1>
          <p className="text-base text-[#4B5D73] leading-relaxed max-w-3xl">
            “To make understandable, responsible and accessible health information available to people, helping them understand their concerns and make more informed decisions about their next steps.”
          </p>
        </div>

        {/* Project Team */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { name: "Krishay", role: "Project Team · Dubai Chambers" },
            { name: "Taksh", role: "Project Team · Dubai Chambers" },
            { name: "Vihaan", role: "Project Team · Dubai Chambers" },
          ].map((member) => (
            <div key={member.name} className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-1">
              <h2 className="text-lg font-semibold text-[#0B1D33]">{member.name}</h2>
              <p className="text-xs text-[#64748B]">{member.role}</p>
            </div>
          ))}
        </section>

        {/* Feature 6: Free Health Guidance for Everyone */}
        <section className="bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-2">
            <HeartHandshake className="w-5 h-5 text-[#0E8A8F]" aria-hidden="true" />
            <h2 className="text-xl font-semibold text-[#0B1D33]">
              Free Health Guidance for Everyone
            </h2>
          </div>
          <p className="text-sm text-[#4B5D73] leading-relaxed">
            Care Lens is designed to run smoothly on basic smartphones, tablets, and slower internet connections using clear language, high contrast typography, and lightweight page structure.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-3 border-t border-[#E2E8F0]">
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-[#0B1D33]">
                Included as free core educational goals
              </h3>
              <ul className="list-disc pl-5 text-sm text-[#334155] space-y-1">
                <li>Health Literacy Academy lessons & quizzes</li>
                <li>Dubai seasonal heat, UV, and hydration education</li>
                <li>Smart Health Reminders (local device storage)</li>
                <li>Family Care consent-based local profile notes</li>
                <li>Structured guidance templates & safety screening</li>
              </ul>
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-[#0B1D33]">
                External services that may involve quotas or future partnerships
              </h3>
              <ul className="list-disc pl-5 text-sm text-[#334155] space-y-1">
                <li>Gemini API live reasoning & image context (requires GEMINI_API_KEY)</li>
                <li>SMS OTP delivery quotas for Phone Sign-In (Firebase Auth Phone provider)</li>
                <li>Verified Doctor Connection directory (future authorised healthcare API)</li>
                <li>Push / SMS reminder delivery (external gateway)</li>
              </ul>
            </div>
          </div>
        </section>

        {/* System Status Transparency (Plain language) */}
        <section className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-6 space-y-3">
          <h2 className="text-base font-semibold text-[#0B1D33]">Honest Integration Status</h2>
          <ul className="text-sm text-[#4B5D73] space-y-1.5">
            <li>
              · <strong>Gemini AI Backend:</strong>{" "}
              {geminiConfigured === true
                ? "Connected via protected server-side environment variable."
                : geminiConfigured === false
                  ? "API key not yet configured on server (set GEMINI_API_KEY in Settings > Secrets)."
                  : "Checking server configuration..."}
            </li>
            <li>
              · <strong>Live Dubai Weather:</strong> Connects to the free public Open-Meteo weather API when online; never invents readings.
            </li>
            <li>
              · <strong>Doctor Connection Directory:</strong> Clearly marked as a future integration.
            </li>
          </ul>
        </section>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      <div className="border-b border-[#E2E8F0] pb-6 space-y-2">
        <p className="text-xs font-medium text-[#0B6E73]">Responsible AI & User Safeguards</p>
        <h1 className="text-3xl font-semibold text-[#0B1D33] tracking-tight">
          Privacy & Safety
        </h1>
        <p className="text-sm text-[#4B5D73] leading-relaxed">
          Care Lens prioritises transparent limits, emergency readiness, minimal data retention, and server-side protection of AI credentials.
        </p>
      </div>

      {/* Mandatory Disclaimer */}
      <section className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-[#0E8A8F]" aria-hidden="true" />
          <h2 className="text-lg font-semibold text-[#0B1D33]">Medical Disclaimer</h2>
        </div>
        <p className="text-sm text-[#0B1D33] leading-relaxed font-medium">{CORE_DISCLAIMER_EN}</p>
        <p className="text-sm text-[#4B5D73] leading-relaxed pt-2 border-t border-[#E2E8F0]" dir="rtl">
          {CORE_DISCLAIMER_AR}
        </p>
      </section>

      {/* Privacy Controls */}
      <section className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-5">
        <div className="flex items-center gap-2">
          <Lock className="w-5 h-5 text-[#0B1D33]" aria-hidden="true" />
          <h2 className="text-lg font-semibold text-[#0B1D33]">Your Local Data Controls</h2>
        </div>

        <label className="flex items-start justify-between gap-4 py-3 border-b border-[#E2E8F0] cursor-pointer">
          <div className="space-y-0.5">
            <p className="text-sm font-medium text-[#0B1D33]">Save text conversation history on this device</p>
            <p className="text-xs text-[#64748B]">
              When disabled, Care Lens stops saving new chats to browser local storage.
            </p>
          </div>
          <input
            type="checkbox"
            checked={saveHistoryEnabled}
            onChange={(e) => onToggleSaveHistory(e.target.checked)}
            className="mt-1 w-4 h-4 accent-[#0E8A8F]"
          />
        </label>

        <div className="space-y-2 text-sm text-[#4B5D73]">
          <p>
            · <strong>Uploaded Photos:</strong> Images are validated for format and size, sent straight to the protected backend route with <code>store: false</code> for single-turn review, and are <strong>never saved</strong> to local storage or server disk.
          </p>
          <p>
            · <strong>AI Credentials:</strong> The Gemini API key is kept strictly in server-side environment configuration (<code>process.env.GEMINI_API_KEY</code>) and is never placed in browser source code or printed in logs.
          </p>
        </div>

        <div className="pt-3 flex flex-wrap items-center gap-3">
          <button
            onClick={onClearAllData}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-800 text-xs font-semibold cursor-pointer transition-colors"
          >
            <Trash2 className="w-4 h-4" aria-hidden="true" />
            <span>Clear All Saved Local Data</span>
          </button>
          {clearedNotice && (
            <span className="text-xs text-[#0B6E73] font-medium">
              All local conversations, reminders, and extra profiles have been cleared.
            </span>
          )}
        </div>
      </section>

      {/* Emergency Contacts */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-[#0B1D33]">Verified UAE Emergency & Health Contacts</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {VERIFIED_UAE_CONTACTS.map((c) => (
            <div key={c.number} className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-1">
              <p className="text-2xl font-semibold text-[#0B1D33] font-mono tabular-nums">{c.number}</p>
              <p className="text-sm font-medium text-[#0B1D33]">{c.label}</p>
              <p className="text-xs text-[#64748B]">{c.description}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
