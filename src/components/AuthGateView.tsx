import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Cloud,
  Loader2,
  Phone,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import {
  GoogleAuthProvider,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  signInWithPopup,
  type ConfirmationResult,
  type User,
} from "firebase/auth";
import { auth } from "@/src/lib/firebase";
import { SafeImage } from "@/src/components/SafeImage";
import { CareLensMark } from "@/src/components/CareLensMark";
import { CORE_DISCLAIMER_EN } from "@/src/data/locales";

const HERO_IMG = "/src/assets/images/hero_dubai_skyline_1798552399129.jpg";

const COUNTRY_CODES = [
  { code: "+971", label: "UAE (+971)" },
  { code: "+966", label: "Saudi Arabia (+966)" },
  { code: "+974", label: "Qatar (+974)" },
  { code: "+973", label: "Bahrain (+973)" },
  { code: "+968", label: "Oman (+968)" },
  { code: "+965", label: "Kuwait (+965)" },
  { code: "+91", label: "India (+91)" },
  { code: "+92", label: "Pakistan (+92)" },
  { code: "+20", label: "Egypt (+20)" },
  { code: "+44", label: "UK (+44)" },
  { code: "+1", label: "US/Canada (+1)" },
];

interface AuthGateViewProps {
  onSignedIn: (user: User) => void;
  onContinueAsGuest: () => void;
  showBackToApp?: boolean;
  onClose?: () => void;
}

function mapAuthError(err: unknown): { message: string; isProviderDisabled?: boolean } {
  const raw = err instanceof Error ? err.message : String(err);
  const code =
    typeof err === "object" && err !== null && "code" in err
      ? String((err as { code?: unknown }).code || "")
      : "";
  const combined = `${code} ${raw}`.toLowerCase();

  if (combined.includes("operation-not-allowed")) {
    return {
      isProviderDisabled: true,
      message:
        "Phone sign-in needs to be enabled in your Firebase Console (Authentication → Sign-in method → Phone). You can also continue with Google or as a Guest right now.",
    };
  }
  if (combined.includes("billing-not-enabled") || combined.includes("quota-exceeded")) {
    return {
      isProviderDisabled: true,
      message:
        "SMS verification requires billing or a Firebase test phone number configured in Firebase Console (Authentication → Sign-in method → Phone). You can continue with Google or as a Guest.",
    };
  }
  if (combined.includes("invalid-phone-number")) {
    return {
      message: "Please enter a valid mobile number without extra spaces or symbols.",
    };
  }
  if (combined.includes("invalid-verification-code")) {
    return {
      message: "That 6-digit OTP code did not match. Please double-check the SMS and try again.",
    };
  }
  if (combined.includes("code-expired")) {
    return {
      message: "This OTP code has expired. Please request a fresh code.",
    };
  }
  if (combined.includes("too-many-requests")) {
    return {
      message: "Too many attempts right now. Please wait a few minutes before requesting another code.",
    };
  }
  if (combined.includes("captcha-check-failed") || combined.includes("unauthorized-domain")) {
    return {
      message:
        "This preview domain must be authorized in Firebase Console (Authentication → Settings → Authorized domains) for SMS reCAPTCHA checks. You can continue with Google or as a Guest.",
    };
  }
  if (combined.includes("popup-closed-by-user")) {
    return { message: "Sign-in window was closed before finishing." };
  }
  return {
    message: "Sign-in could not be completed right now. Please verify your number or continue as a Guest.",
  };
}

export function AuthGateView({
  onSignedIn,
  onContinueAsGuest,
  showBackToApp = false,
  onClose,
}: AuthGateViewProps) {
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [countryCode, setCountryCode] = useState("+971");
  const [phoneDigits, setPhoneDigits] = useState("");
  const [otpDigits, setOtpDigits] = useState<string[]>(["", "", "", "", "", ""]);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [resendSeconds, setResendSeconds] = useState(0);

  const confirmationRef = useRef<ConfirmationResult | null>(null);
  const recaptchaVerifierRef = useRef<RecaptchaVerifier | null>(null);
  const otpInputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const recaptchaContainerId = "care-lens-recaptcha-container";

  const fullPhone = `${countryCode}${phoneDigits.replace(/\D/g, "")}`;

  useEffect(() => {
    if (resendSeconds <= 0) return;
    const t = setTimeout(() => setResendSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [resendSeconds]);

  useEffect(() => {
    return () => {
      if (recaptchaVerifierRef.current) {
        try {
          recaptchaVerifierRef.current.clear();
        } catch {
          // ignore cleanup errors
        }
        recaptchaVerifierRef.current = null;
      }
    };
  }, []);

  const ensureRecaptcha = (): RecaptchaVerifier => {
    if (recaptchaVerifierRef.current) {
      return recaptchaVerifierRef.current;
    }
    const verifier = new RecaptchaVerifier(auth, recaptchaContainerId, {
      size: "invisible",
    });
    recaptchaVerifierRef.current = verifier;
    return verifier;
  };

  const resetRecaptcha = () => {
    if (recaptchaVerifierRef.current) {
      try {
        recaptchaVerifierRef.current.clear();
      } catch {
        // ignore
      }
      recaptchaVerifierRef.current = null;
    }
  };

  const handleSendOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError(null);
    setNotice(null);

    const digitsOnly = phoneDigits.replace(/\D/g, "");
    if (digitsOnly.length < 7 || digitsOnly.length > 12) {
      setError("Please enter a valid phone number (7–12 digits).");
      return;
    }

    setSendingOtp(true);
    try {
      const verifier = ensureRecaptcha();
      const result = await signInWithPhoneNumber(auth, fullPhone, verifier);
      confirmationRef.current = result;
      setStep("otp");
      setOtpDigits(["", "", "", "", "", ""]);
      setResendSeconds(45);
      setNotice(`Verification code sent to ${fullPhone}.`);
      setTimeout(() => otpInputRefs.current[0]?.focus(), 100);
    } catch (err) {
      resetRecaptcha();
      const mapped = mapAuthError(err);
      setError(mapped.message);
    } finally {
      setSendingOtp(false);
    }
  };

  const handleOtpChange = (index: number, value: string) => {
    const clean = value.replace(/\D/g, "");
    if (!clean) {
      setOtpDigits((prev) => {
        const next = [...prev];
        next[index] = "";
        return next;
      });
      return;
    }
    if (clean.length > 1) {
      // Handle paste of full 6-digit code
      const sliced = clean.slice(0, 6).split("");
      const next = ["", "", "", "", "", ""];
      sliced.forEach((ch, idx) => {
        next[idx] = ch;
      });
      setOtpDigits(next);
      const focusIdx = Math.min(5, sliced.length - 1);
      otpInputRefs.current[focusIdx]?.focus();
      return;
    }
    setOtpDigits((prev) => {
      const next = [...prev];
      next[index] = clean;
      return next;
    });
    if (index < 5) {
      otpInputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !otpDigits[index] && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const code = otpDigits.join("");
    if (code.length !== 6) {
      setError("Please enter all 6 digits of your OTP confirmation code.");
      return;
    }
    if (!confirmationRef.current) {
      setError("Verification session expired. Please request a new OTP code.");
      setStep("phone");
      return;
    }

    setVerifying(true);
    try {
      const credential = await confirmationRef.current.confirm(code);
      onSignedIn(credential.user);
    } catch (err) {
      const mapped = mapAuthError(err);
      setError(mapped.message);
    } finally {
      setVerifying(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setGoogleLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      onSignedIn(result.user);
    } catch (err) {
      const mapped = mapAuthError(err);
      setError(mapped.message);
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-12 bg-[#071322]">
      {/* Invisible reCAPTCHA mount point required by Firebase Phone Auth */}
      <div id={recaptchaContainerId} />

      {/* Left Editorial Dubai Hero Column */}
      <div className="relative lg:col-span-6 xl:col-span-7 flex flex-col justify-between p-8 sm:p-12 lg:p-16 text-white overflow-hidden min-h-[260px]">
        <SafeImage
          src={HERO_IMG}
          alt="Dubai skyline with Burj Khalifa illuminated over tranquil turquoise waters at dusk"
          fallbackTitle="Care Lens — Dubai"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-75"
        />
        <div
          className="absolute inset-0 bg-gradient-to-br from-[#071322]/92 via-[#0B1D33]/78 to-[#0E8A8F]/35"
          aria-hidden="true"
        />

        <div className="relative z-10 flex items-center gap-3">
          <CareLensMark className="w-9 h-9" />
          <span className="font-display text-xl font-bold tracking-tight text-white">
            Care Lens
          </span>
        </div>

        <div className="relative z-10 max-w-xl space-y-5 py-8 lg:py-0">
          <p className="text-xs font-medium text-[#D6B672] tracking-wide">
            Dubai Chambers Innovation Project · AI Health Companion
          </p>
          <h1 className="text-[clamp(2rem,3.6vw,3.1rem)] font-bold leading-[1.08] tracking-tight text-white text-balance">
            Thoughtful health guidance, saved when you want it.
          </h1>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed max-w-lg">
            Sign in with your phone number and OTP confirmation to automatically save your past conversations across visits — or enter as a guest anytime with zero sign-up required.
          </p>

          <div className="hidden sm:grid grid-cols-2 gap-6 pt-6 border-t border-white/15">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm font-semibold text-white">
                <Cloud className="w-4 h-4 text-[#14A6AB]" aria-hidden="true" />
                <span>Account Sign-In</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Past chats sync privately under your verified account so you can review them later.
              </p>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm font-semibold text-white">
                <UserRound className="w-4 h-4 text-[#D6B672]" aria-hidden="true" />
                <span>Guest Access</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Use the AI assistant, Dubai climate tools, and lessons immediately with no account.
              </p>
            </div>
          </div>
        </div>

        <div className="relative z-10 hidden lg:block text-xs text-slate-300/90 max-w-lg leading-relaxed">
          {CORE_DISCLAIMER_EN}
        </div>
      </div>

      {/* Right Sign-In / Guest Panel */}
      <div className="lg:col-span-6 xl:col-span-5 bg-[#F8FAFC] flex items-center justify-center p-6 sm:p-10 lg:p-14">
        <div className="w-full max-w-md space-y-6 animate-fade-rise">
          {showBackToApp && onClose && (
            <button
              onClick={onClose}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4B5D73] hover:text-[#0B1D33] cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Return to Care Lens</span>
            </button>
          )}

          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
            <div className="space-y-1.5">
              <h2 className="text-2xl font-semibold text-[#0B1D33] tracking-tight">
                {step === "phone" ? "Welcome to Care Lens" : "Enter OTP Confirmation"}
              </h2>
              <p className="text-sm text-[#4B5D73] leading-relaxed">
                {step === "phone"
                  ? "Sign in to save all your past chats, or continue as a guest."
                  : `We sent a 6-digit verification code to ${fullPhone}.`}
              </p>
            </div>

            {step === "phone" ? (
              <form onSubmit={handleSendOtp} className="space-y-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="auth-country"
                    className="text-xs font-medium text-[#0B1D33] block"
                  >
                    Phone number (with OTP verification)
                  </label>
                  <div className="flex items-stretch gap-2">
                    <select
                      id="auth-country"
                      aria-label="Country dial code"
                      value={countryCode}
                      onChange={(e) => setCountryCode(e.target.value)}
                      className="w-[126px] shrink-0 text-xs font-medium px-2.5 py-2.5 rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] text-[#0B1D33] focus:outline-none focus:ring-2 focus:ring-[#0E8A8F]"
                    >
                      {COUNTRY_CODES.map((c) => (
                        <option key={c.code} value={c.code}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                    <div className="relative flex-1">
                      <Phone
                        className="w-4 h-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        id="auth-phone"
                        type="tel"
                        inputMode="tel"
                        value={phoneDigits}
                        onChange={(e) => setPhoneDigits(e.target.value.replace(/[^\d\s-]/g, ""))}
                        placeholder="50 123 4567"
                        className="w-full pl-9 pr-3 py-2.5 text-sm rounded-lg border border-[#CBD5E1] bg-white text-[#0B1D33] tabular-nums placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#0E8A8F]"
                      />
                    </div>
                  </div>
                </div>

                {error && (
                  <div
                    className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-900 leading-relaxed"
                    role="alert"
                  >
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={sendingOtp || !phoneDigits.trim()}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#0E8A8F] hover:bg-[#0B6E73] disabled:bg-[#94A3B8] text-white text-sm font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  {sendingOtp ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                      <span>Sending OTP code...</span>
                    </>
                  ) : (
                    <>
                      <span>Send OTP Code</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </>
                  )}
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-4">
                {notice && (
                  <div className="rounded-lg bg-[#F0FAFB] border border-[#CBEAEC] px-3.5 py-2.5 text-xs text-[#0B4F53] flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#0E8A8F] shrink-0" aria-hidden="true" />
                    <span>{notice}</span>
                  </div>
                )}

                <div className="space-y-2">
                  <label className="text-xs font-medium text-[#0B1D33] block">
                    6-digit confirmation code
                  </label>
                  <div className="grid grid-cols-6 gap-2" dir="ltr">
                    {otpDigits.map((digit, idx) => (
                      <input
                        key={idx}
                        ref={(el) => {
                          otpInputRefs.current[idx] = el;
                        }}
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        value={digit}
                        onChange={(e) => handleOtpChange(idx, e.target.value)}
                        onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                        aria-label={`OTP digit ${idx + 1}`}
                        className="h-12 text-center text-lg font-semibold font-mono tabular-nums rounded-lg border border-[#CBD5E1] bg-white text-[#0B1D33] focus:outline-none focus:ring-2 focus:ring-[#0E8A8F] focus:border-[#0E8A8F]"
                      />
                    ))}
                  </div>
                </div>

                {error && (
                  <div
                    className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-900 leading-relaxed"
                    role="alert"
                  >
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={verifying || otpDigits.join("").length !== 6}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#0E8A8F] hover:bg-[#0B6E73] disabled:bg-[#94A3B8] text-white text-sm font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  {verifying ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                      <span>Verifying code...</span>
                    </>
                  ) : (
                    <span>Verify &amp; Sign In</span>
                  )}
                </button>

                <div className="flex items-center justify-between text-xs pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setStep("phone");
                      setError(null);
                      setNotice(null);
                    }}
                    className="text-[#4B5D73] hover:text-[#0B1D33] cursor-pointer"
                  >
                    Change number
                  </button>
                  <button
                    type="button"
                    disabled={resendSeconds > 0 || sendingOtp}
                    onClick={() => handleSendOtp()}
                    className="text-[#0E8A8F] hover:text-[#0B6E73] disabled:text-[#94A3B8] font-medium cursor-pointer disabled:cursor-not-allowed tabular-nums"
                  >
                    {resendSeconds > 0 ? `Resend in ${resendSeconds}s` : "Resend OTP"}
                  </button>
                </div>
              </form>
            )}

            {/* Divider */}
            <div className="relative flex items-center gap-3 text-xs text-[#94A3B8]">
              <div className="h-px flex-1 bg-[#E2E8F0]" />
              <span>or</span>
              <div className="h-px flex-1 bg-[#E2E8F0]" />
            </div>

            {/* Alternative verified sign-in + Optional Guest entry */}
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={googleLoading}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-[#0B1D33] text-sm font-medium transition-colors cursor-pointer disabled:opacity-60"
              >
                {googleLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin text-[#0E8A8F]" aria-hidden="true" />
                ) : (
                  <Cloud className="w-4 h-4 text-[#0E8A8F]" aria-hidden="true" />
                )}
                <span>Sign in with Google (Save chats)</span>
              </button>

              <button
                type="button"
                onClick={onContinueAsGuest}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#0B1D33] hover:bg-[#132B47] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                <UserRound className="w-4 h-4 text-[#D6B672]" aria-hidden="true" />
                <span>Continue as Guest</span>
              </button>
            </div>

            <div className="pt-3 border-t border-[#E2E8F0] flex items-start gap-2 text-[11px] text-[#64748B] leading-relaxed">
              <ShieldCheck className="w-4 h-4 text-[#0E8A8F] shrink-0 mt-0.5" aria-hidden="true" />
              <p>
                Signing in is completely optional. Uploaded health images are never saved to your account or server — only your conversation text is stored privately under your account.
              </p>
            </div>
          </div>

          <p className="text-center text-[11px] text-[#64748B] lg:hidden leading-relaxed">
            {CORE_DISCLAIMER_EN}
          </p>
        </div>
      </div>
    </div>
  );
}
