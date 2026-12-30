import { useRef, useState } from "react";
import {
  AlertTriangle,
  Camera,
  Loader2,
  MessageSquare,
  ShieldAlert,
  ShieldCheck,
  Upload,
  X,
} from "lucide-react";
import type {
  ExplanationLevel,
  ImageAnalysisResult,
  ImageAttachment,
  LanguageCode,
} from "@/src/types/careLens";
import { analyzeHealthImage } from "@/src/utils/api";
import { LANGUAGE_OPTIONS } from "@/src/data/locales";

interface ImageUploadViewProps {
  language: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  onContinueInChat: (prompt: string) => void;
}

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);
const MAX_BYTES = 6 * 1024 * 1024;

export function ImageUploadView({
  language,
  onLanguageChange,
  onContinueInChat,
}: ImageUploadViewProps) {
  const [attachment, setAttachment] = useState<ImageAttachment | null>(null);
  const [note, setNote] = useState("");
  const [level, setLevel] = useState<ExplanationLevel>("simple");
  const [dragActive, setDragActive] = useState(false);
  const [progress, setProgress] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<ImageAnalysisResult | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const loadFile = (file: File | undefined) => {
    setError(null);
    setResult(null);
    if (!file) return;
    if (!ALLOWED_TYPES.has(file.type)) {
      setError("Unsupported file format. Please choose a JPEG, PNG, WebP, or GIF photograph.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setError("This image is larger than 6 MB. Please pick a smaller image or compress it first.");
      return;
    }

    setProgress(20);
    const reader = new FileReader();
    reader.onprogress = (ev) => {
      if (ev.lengthComputable) {
        setProgress(Math.min(90, Math.round((ev.loaded / ev.total) * 90)));
      }
    };
    reader.onload = () => {
      const dataUrl = String(reader.result || "");
      const idx = dataUrl.indexOf(",");
      setAttachment({
        mimeType: file.type,
        data: idx >= 0 ? dataUrl.slice(idx + 1) : dataUrl,
        previewUrl: dataUrl,
        fileName: file.name,
        sizeBytes: file.size,
      });
      setProgress(100);
    };
    reader.onerror = () => {
      setProgress(0);
      setError("Could not read this file. Please try again.");
    };
    reader.readAsDataURL(file);
  };

  const handleAnalyze = async () => {
    if (!attachment || analyzing) return;
    setError(null);
    setAnalyzing(true);
    setResult(null);
    const res = await analyzeHealthImage({
      image: { mimeType: attachment.mimeType, data: attachment.data },
      note: note.trim(),
      language,
      explanationLevel: level,
    });
    setAnalyzing(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setResult(res.analysis);
  };

  const handleClear = () => {
    setAttachment(null);
    setNote("");
    setResult(null);
    setError(null);
    setProgress(0);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E2E8F0] pb-6">
        <div className="space-y-1.5 max-w-2xl">
          <p className="text-xs font-medium text-[#0B6E73]">
            Multimodal Visual Context · Non-Diagnostic Review
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold text-[#0B1D33] tracking-tight">
            Upload a photograph for general context
          </h1>
          <p className="text-sm text-[#4B5D73] leading-relaxed">
            Share a clear photo of a visible skin concern, mild swelling, minor scrape, or health-related object. Care Lens describes only observable details and clearly explains what a photograph cannot confirm.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <select
            aria-label="Analysis language"
            value={language}
            onChange={(e) => onLanguageChange(e.target.value as LanguageCode)}
            className="text-xs font-medium px-3 py-2 rounded-lg border border-[#E2E8F0] bg-white text-[#0B1D33]"
          >
            {LANGUAGE_OPTIONS.map((opt) => (
              <option key={opt.code} value={opt.code}>
                {opt.nativeLabel}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Upload Panel */}
        <div className="lg:col-span-5 space-y-4">
          {!attachment ? (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragActive(false);
                loadFile(e.dataTransfer.files?.[0]);
              }}
              onClick={() => inputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors cursor-pointer space-y-3 ${
                dragActive
                  ? "border-[#0E8A8F] bg-[#F0FAFB]"
                  : "border-[#CBD5E1] bg-white hover:border-[#0E8A8F] hover:bg-[#F8FAFC]"
              }`}
            >
              <Upload className="w-8 h-8 text-[#0E8A8F] mx-auto" aria-hidden="true" />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-[#0B1D33]">
                  Drop an image here or click to browse
                </p>
                <p className="text-xs text-[#64748B]">
                  Supports JPEG, PNG, WebP, GIF · Max 6 MB
                </p>
              </div>
              <input
                ref={inputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="hidden"
                onChange={(e) => {
                  loadFile(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
            </div>
          ) : (
            <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
              <div className="relative bg-[#0B1D33]">
                <img
                  src={attachment.previewUrl}
                  alt="Uploaded health context preview"
                  className="w-full max-h-72 object-contain mx-auto"
                />
                <button
                  onClick={handleClear}
                  aria-label="Remove uploaded photo"
                  className="absolute top-3 right-3 p-1.5 rounded-full bg-black/65 hover:bg-black/85 text-white cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
              <div className="p-4 space-y-2">
                <div className="flex items-center justify-between text-xs text-[#4B5D73]">
                  <span className="truncate font-medium text-[#0B1D33]">{attachment.fileName}</span>
                  <span className="tabular-nums shrink-0 ml-2">
                    {(attachment.sizeBytes / 1024).toFixed(0)} KB
                  </span>
                </div>
                {progress > 0 && progress < 100 && (
                  <div className="w-full bg-[#E2E8F0] rounded-full h-1.5 overflow-hidden">
                    <div
                      className="bg-[#0E8A8F] h-full transition-all"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Optional context input */}
          <div className="space-y-1.5">
            <label htmlFor="image-note" className="text-xs font-medium text-[#0B1D33] block">
              Optional context (helps improve relevance)
            </label>
            <textarea
              id="image-note"
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g., noticed this redness after spending time outdoors yesterday, mildly itchy..."
              className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0B1D33] placeholder:text-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#0E8A8F]"
            />
          </div>

          {/* Explanation Level */}
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-[#4B5D73]">Explanation depth</span>
            <div className="inline-flex bg-[#E2E8F0]/70 p-0.5 rounded-lg">
              {(
                [
                  { id: "simple", label: "Simple" },
                  { id: "scientific", label: "Scientific" },
                  { id: "step_by_step", label: "Steps" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => setLevel(opt.id)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer ${
                    level === opt.id ? "bg-white text-[#0B1D33]" : "text-[#4B5D73]"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={handleAnalyze}
            disabled={!attachment || analyzing}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#0E8A8F] hover:bg-[#0B6E73] disabled:bg-[#94A3B8] text-white text-sm font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed"
          >
            {analyzing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>Reviewing visual context with Gemini...</span>
              </>
            ) : (
              <>
                <Camera className="w-4 h-4" aria-hidden="true" />
                <span>Analyse Visual Context</span>
              </>
            )}
          </button>

          {/* Privacy Safeguard Note */}
          <div className="rounded-xl bg-[#F0FAFB] border border-[#CBEAEC] p-4 flex items-start gap-3 text-xs text-[#0B4F53] leading-relaxed">
            <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-[#0E8A8F]" aria-hidden="true" />
            <p>
              <strong>Privacy & Limitations:</strong> Photos are sent directly to the protected server endpoint for single-turn review and are <strong>not stored</strong> in your browser history or server disk. An image alone can never establish a diagnosis.
            </p>
          </div>
        </div>

        {/* Result Panel */}
        <div className="lg:col-span-7">
          {error && (
            <div
              className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900 mb-4"
              role="alert"
            >
              <p className="font-semibold mb-1">Could not review this image</p>
              <p>{error}</p>
            </div>
          )}

          {!result && !analyzing && !error && (
            <div className="bg-white border border-[#E2E8F0] rounded-xl p-8 space-y-4">
              <h2 className="text-lg font-semibold text-[#0B1D33]">
                Tips for clearer, more helpful photos
              </h2>
              <ul className="space-y-2.5 text-sm text-[#4B5D73]">
                <li>· Use calm natural daylight rather than harsh flash or dim rooms.</li>
                <li>· Hold the camera steady and keep the area in crisp focus.</li>
                <li>· Avoid including faces, ID cards, or personal documents unless necessary.</li>
                <li>· Add a short sentence about when it appeared or whether it feels painful or warm.</li>
              </ul>
              <p className="text-xs text-[#64748B] pt-3 border-t border-[#E2E8F0]">
                For rapidly spreading redness, severe swelling of the face or throat, heavy bleeding, or difficulty breathing, seek immediate medical care (998 in the UAE).
              </p>
            </div>
          )}

          {analyzing && (
            <div className="bg-white border border-[#E2E8F0] rounded-xl p-8 flex flex-col items-center justify-center text-center space-y-3 min-h-[260px]">
              <Loader2 className="w-6 h-6 animate-spin text-[#0E8A8F]" aria-hidden="true" />
              <p className="text-sm font-medium text-[#0B1D33]">
                Checking image clarity and visible details...
              </p>
              <p className="text-xs text-[#64748B]">
                Care Lens never confirms a diagnosis from a photograph.
              </p>
            </div>
          )}

          {result && (
            <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-5 animate-fade-rise">
              {/* Urgency banner */}
              {result.urgency !== "routine" && (
                <div
                  className={`rounded-lg border p-3.5 flex items-start gap-2.5 text-sm ${
                    result.urgency === "urgent"
                      ? "bg-red-50 border-red-200 text-red-950"
                      : "bg-amber-50 border-amber-200 text-amber-950"
                  }`}
                >
                  {result.urgency === "urgent" ? (
                    <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-red-700" aria-hidden="true" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" aria-hidden="true" />
                  )}
                  <p>
                    {result.urgency === "urgent"
                      ? "Urgent professional evaluation recommended right away. Call 998 in the UAE or your local emergency service."
                      : "Consider having a qualified healthcare professional inspect this promptly."}
                  </p>
                </div>
              )}

              {/* Clarity Check */}
              <div className="pb-4 border-b border-[#E2E8F0] space-y-1">
                <p className="text-xs text-[#64748B]">
                  Image clarity: <strong className="text-[#0B1D33] capitalize">{result.clarityStatus}</strong>
                </p>
                <p className="text-sm text-[#0B1D33] leading-relaxed">{result.clarityNote}</p>
              </div>

              {result.visibleObservations.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-sm font-semibold text-[#0B1D33]">What is visibly observable</h3>
                  <ul className="list-disc pl-5 text-sm text-[#334155] space-y-1">
                    {result.visibleObservations.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}

              {result.possibleGeneralExplanations.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-sm font-semibold text-[#0B1D33]">
                    Possible general explanations (not a diagnosis)
                  </h3>
                  <ul className="list-disc pl-5 text-sm text-[#334155] space-y-1">
                    {result.possibleGeneralExplanations.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] p-4 space-y-1.5">
                <h3 className="text-xs font-semibold text-[#0B1D33]">
                  Limitations of interpreting this photo
                </h3>
                <ul className="list-disc pl-4 text-xs text-[#4B5D73] space-y-1">
                  {result.limitations.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>

              {result.whatToMonitor.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-sm font-semibold text-[#0B1D33]">What to monitor</h3>
                  <ul className="list-disc pl-5 text-sm text-[#334155] space-y-1">
                    {result.whatToMonitor.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="space-y-1 pt-2 border-t border-[#E2E8F0]">
                <h3 className="text-sm font-semibold text-[#0B1D33]">
                  When to contact a qualified healthcare professional
                </h3>
                <p className="text-sm text-[#334155] leading-relaxed">
                  {result.whenToSeeProfessional}
                </p>
              </div>

              <div className="pt-3 flex flex-wrap items-center gap-3">
                <button
                  onClick={() =>
                    onContinueInChat(
                      `I just uploaded a photo for visual context. Summary: ${result.summary}. Can you help me understand what questions I should ask a doctor?`
                    )
                  }
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0B1D33] hover:bg-[#132B47] text-white text-xs font-medium cursor-pointer"
                >
                  <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Continue in AI Assistant</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
