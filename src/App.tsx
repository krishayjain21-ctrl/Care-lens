import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { onAuthStateChanged, signOut, type User } from "firebase/auth";
import type {
  ChatMessage,
  ConversationThread,
  DubaiZoneKey,
  FamilyProfile,
  HealthReminder,
  LanguageCode,
  ViewId,
} from "@/src/types/careLens";
import { getDirection, getUiCopy } from "@/src/data/locales";
import { checkServerHealth } from "@/src/utils/api";
import { auth, testFirestoreConnection } from "@/src/lib/firebase";
import {
  deleteCloudThread,
  ensureUserProfile,
  fetchUserThreads,
  saveThreadAndLatestMessages,
} from "@/src/utils/cloudChats";
import {
  clearAllCareLensData,
  loadCompletedLessons,
  loadDubaiMode,
  loadLanguage,
  loadProfiles,
  loadReminders,
  loadSaveHistoryPref,
  loadThreads,
  saveCompletedLessons,
  saveDubaiMode,
  saveLanguage,
  saveProfiles,
  saveReminders,
  saveSaveHistoryPref,
  saveThreads,
} from "@/src/utils/storage";
import { AuthGateView } from "@/src/components/AuthGateView";
import { CareLensMark } from "@/src/components/CareLensMark";
import { HomeView } from "@/src/components/HomeView";
import { AssistantView } from "@/src/components/AssistantView";
import { ImageUploadView } from "@/src/components/ImageUploadView";
import { RecoveryGuideView } from "@/src/components/RecoveryGuideView";
import { DubaiClimateView } from "@/src/components/DubaiClimateView";
import { AcademyView } from "@/src/components/AcademyView";
import { FamilyCareView } from "@/src/components/FamilyCareView";
import { AboutPrivacyView } from "@/src/components/AboutPrivacyView";

const GUEST_SESSION_KEY = "care_lens_guest_entered_v1";

function formatUserLabel(user: User): string {
  if (user.phoneNumber) return user.phoneNumber;
  if (user.displayName) return user.displayName;
  if (user.email) return user.email;
  return "Signed-in Account";
}

export default function App() {
  const [view, setView] = useState<ViewId>("home");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [geminiConfigured, setGeminiConfigured] = useState<boolean | null>(null);

  // Firebase Auth & Optional Start Gate state
  const [authReady, setAuthReady] = useState(false);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [enteredAsGuest, setEnteredAsGuest] = useState<boolean>(() => {
    try {
      return window.sessionStorage.getItem(GUEST_SESSION_KEY) === "1";
    } catch {
      return false;
    }
  });
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [cloudLoading, setCloudLoading] = useState(false);
  const [cloudSyncError, setCloudSyncError] = useState<string | null>(null);

  const [language, setLanguage] = useState<LanguageCode>(() => loadLanguage());
  const [dubaiMode, setDubaiMode] = useState<boolean>(() => loadDubaiMode());
  const [dubaiZone, setDubaiZone] = useState<DubaiZoneKey>("downtown");
  const [saveHistoryEnabled, setSaveHistoryEnabled] = useState<boolean>(() =>
    loadSaveHistoryPref()
  );

  const [profiles, setProfiles] = useState<FamilyProfile[]>(() => loadProfiles());
  const [activeProfileId, setActiveProfileId] = useState<string>("self");
  const [threads, setThreads] = useState<ConversationThread[]>(() => loadThreads());
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [reminders, setReminders] = useState<HealthReminder[]>(() => loadReminders());
  const [completedLessons, setCompletedLessons] = useState<string[]>(() =>
    loadCompletedLessons()
  );

  const [prefillPrompt, setPrefillPrompt] = useState<string | null>(null);
  const [recoveryInitial, setRecoveryInitial] = useState<{
    topic: string;
    context: string;
  } | null>(null);
  const [clearedNotice, setClearedNotice] = useState(false);

  const copy = getUiCopy(language);
  const dir = getDirection(language);
  const isCloudSynced = Boolean(authUser && !authUser.isAnonymous);

  useEffect(() => {
    document.documentElement.dir = dir;
    document.documentElement.lang = language;
  }, [dir, language]);

  useEffect(() => {
    void checkServerHealth().then((status) => {
      setGeminiConfigured(status.geminiConfigured);
    });
    void testFirestoreConnection();

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setAuthUser(user);
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  // Load cloud chat history when authenticated
  useEffect(() => {
    if (!authReady || !authUser || authUser.isAnonymous) return;
    let cancelled = false;
    setCloudLoading(true);
    setCloudSyncError(null);

    void (async () => {
      try {
        await ensureUserProfile(
          authUser.uid,
          language,
          authUser.phoneNumber,
          authUser.displayName
        );
        const remoteThreads = await fetchUserThreads(authUser.uid);
        if (!cancelled) {
          setThreads(remoteThreads);
          setActiveThreadId(remoteThreads[0]?.id || null);
        }
      } catch {
        if (!cancelled) {
          setCloudSyncError("Could not sync past chats right now. Showing current session.");
        }
      } finally {
        if (!cancelled) {
          setCloudLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
    // Intentionally keyed on authReady + uid to avoid re-fetching on language toggle
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authReady, authUser?.uid]);

  useEffect(() => {
    saveLanguage(language);
  }, [language]);

  useEffect(() => {
    saveDubaiMode(dubaiMode);
  }, [dubaiMode]);

  useEffect(() => {
    saveSaveHistoryPref(saveHistoryEnabled);
  }, [saveHistoryEnabled]);

  // Persist guest threads locally only when NOT cloud-synced
  useEffect(() => {
    if (!isCloudSynced && saveHistoryEnabled) {
      saveThreads(threads);
    }
  }, [threads, saveHistoryEnabled, isCloudSynced]);

  useEffect(() => {
    saveReminders(reminders);
  }, [reminders]);

  useEffect(() => {
    saveProfiles(profiles);
  }, [profiles]);

  useEffect(() => {
    saveCompletedLessons(completedLessons);
  }, [completedLessons]);

  const navigate = (target: ViewId, prompt?: string) => {
    if (prompt) {
      setPrefillPrompt(prompt);
    }
    setView(target);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleContinueAsGuest = () => {
    setEnteredAsGuest(true);
    setShowAuthModal(false);
    try {
      window.sessionStorage.setItem(GUEST_SESSION_KEY, "1");
    } catch {
      // ignore
    }
  };

  const handleSignedIn = (user: User) => {
    setAuthUser(user);
    setShowAuthModal(false);
    setEnteredAsGuest(true);
    try {
      window.sessionStorage.setItem(GUEST_SESSION_KEY, "1");
    } catch {
      // ignore
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
    } catch {
      // ignore
    }
    setAuthUser(null);
    setThreads(loadThreads());
    setActiveThreadId(null);
    setCloudSyncError(null);
    setEnteredAsGuest(false);
    try {
      window.sessionStorage.removeItem(GUEST_SESSION_KEY);
    } catch {
      // ignore
    }
  };

  const handleOpenRecoveryGuide = (topic: string, context: string) => {
    setRecoveryInitial({ topic, context });
    navigate("recovery");
  };

  const handleUpsertThread = (thread: ConversationThread, newMessages?: ChatMessage[]) => {
    setThreads((prev) => {
      const idx = prev.findIndex((t) => t.id === thread.id);
      if (idx === -1) return [thread, ...prev];
      const next = [...prev];
      next[idx] = thread;
      return next.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    });

    // Save to Firestore automatically for signed-in users
    if (isCloudSynced && authUser && newMessages) {
      setCloudSyncError(null);
      void saveThreadAndLatestMessages(authUser.uid, thread, newMessages).catch(() => {
        setCloudSyncError("Latest message stayed on screen, but cloud save failed. Will retry next turn.");
      });
    }
  };

  const handleDeleteThread = (id: string) => {
    setThreads((prev) => prev.filter((t) => t.id !== id));
    if (activeThreadId === id) {
      setActiveThreadId(null);
    }
    if (isCloudSynced && authUser) {
      void deleteCloudThread(authUser.uid, id).catch(() => {
        setCloudSyncError("Could not remove chat from cloud storage.");
      });
    }
  };

  const handleClearAllThreads = () => {
    setThreads([]);
    setActiveThreadId(null);
    saveThreads([]);
  };

  const handleAddReminder = (reminder: HealthReminder) => {
    setReminders((prev) => [reminder, ...prev]);
  };

  const handleToggleReminder = (id: string) => {
    setReminders((prev) =>
      prev.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r))
    );
  };

  const handleDeleteReminder = (id: string) => {
    setReminders((prev) => prev.filter((r) => r.id !== id));
  };

  const handleAddProfile = (profile: FamilyProfile) => {
    setProfiles((prev) => [...prev, profile]);
    setActiveProfileId(profile.id);
    setActiveThreadId(null);
  };

  const handleDeleteProfile = (id: string) => {
    if (id === "self") return;
    setProfiles((prev) => prev.filter((p) => p.id !== id));
    setThreads((prev) => prev.filter((t) => t.profileId !== id));
    setReminders((prev) => prev.filter((r) => r.profileId !== id));
    if (activeProfileId === id) {
      setActiveProfileId("self");
      setActiveThreadId(null);
    }
  };

  const handleToggleLesson = (id: string) => {
    setCompletedLessons((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleClearAllData = () => {
    clearAllCareLensData();
    if (!isCloudSynced) {
      setThreads([]);
      setActiveThreadId(null);
    }
    setReminders([]);
    setCompletedLessons([]);
    setProfiles([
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
    ]);
    setActiveProfileId("self");
    setClearedNotice(true);
    setTimeout(() => setClearedNotice(false), 4000);
  };

  // Show loading gate briefly until Firebase auth readiness settles
  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#071322] flex flex-col items-center justify-center gap-3 text-white">
        <CareLensMark className="w-11 h-11" />
        <p className="text-sm text-slate-300 tracking-wide">Loading Care Lens...</p>
      </div>
    );
  }

  // Optional Start Screen: Phone OTP / Google Sign-In OR Continue as Guest
  if ((!authUser && !enteredAsGuest) || showAuthModal) {
    return (
      <AuthGateView
        onSignedIn={handleSignedIn}
        onContinueAsGuest={handleContinueAsGuest}
        showBackToApp={showAuthModal}
        onClose={() => setShowAuthModal(false)}
      />
    );
  }

  const primaryNav: Array<{ id: ViewId; label: string }> = [
    { id: "home", label: copy.navHome },
    { id: "assistant", label: copy.navAssistant },
    { id: "climate", label: copy.navClimate },
    { id: "academy", label: copy.navAcademy },
    { id: "family", label: copy.navFamily },
  ];

  const allSections: Array<{ id: ViewId; label: string }> = [
    { id: "home", label: "Home" },
    { id: "assistant", label: "AI Health Assistant" },
    { id: "image", label: "Image Upload" },
    { id: "recovery", label: "Personal Recovery Guide" },
    { id: "climate", label: "Dubai Health & Climate" },
    { id: "academy", label: "Health Literacy Academy" },
    { id: "family", label: "Family Care" },
    { id: "about", label: "About Care Lens" },
    { id: "privacy", label: "Privacy & Safety" },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0B1D33]">
      {/* Clean 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            onClick={() => navigate("home")}
            className="inline-flex items-center gap-2 font-display text-lg font-bold tracking-tight text-[#0B1D33] hover:text-[#0E8A8F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <CareLensMark className="w-7 h-7 shrink-0" />
            <span>Care Lens</span>
          </button>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#4B5D73]">
            {primaryNav.map((item) => {
              const active =
                view === item.id ||
                (item.id === "assistant" && (view === "image" || view === "recovery"));
              return (
                <button
                  key={item.id}
                  onClick={() => navigate(item.id)}
                  className={`whitespace-nowrap shrink-0 py-1 transition-colors cursor-pointer ${
                    active
                      ? "text-[#0B1D33] font-semibold underline decoration-[#0E8A8F] decoration-2 underline-offset-8"
                      : "hover:text-[#0B1D33]"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single primary action (Sign In for guest, or Ask Care Lens when signed in) */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => (isCloudSynced ? navigate("assistant") : setShowAuthModal(true))}
              className="hidden sm:inline-flex px-4 py-2 text-xs font-semibold text-white bg-[#0B1D33] hover:bg-[#0E8A8F] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isCloudSynced ? copy.navCta : "Sign In"}
            </button>
            <button
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="md:hidden p-2 rounded-lg text-[#0B1D33] hover:bg-[#F1F5F9] cursor-pointer"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#E2E8F0] bg-white px-4 py-3 space-y-1">
            {allSections.map((s) => (
              <button
                key={s.id}
                onClick={() => navigate(s.id)}
                className={`block w-full text-left px-3 py-2.5 rounded-lg text-sm cursor-pointer ${
                  view === s.id
                    ? "bg-[#F0FAFB] text-[#0B6E73] font-semibold"
                    : "text-[#0B1D33] hover:bg-[#F8FAFC]"
                }`}
              >
                {s.label}
              </button>
            ))}
            <div className="pt-2 border-t border-[#E2E8F0]">
              {isCloudSynced ? (
                <button
                  onClick={() => void handleSignOut()}
                  className="block w-full text-left px-3 py-2.5 rounded-lg text-sm text-red-700 hover:bg-red-50 cursor-pointer"
                >
                  Sign Out ({authUser ? formatUserLabel(authUser) : ""})
                </button>
              ) : (
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setShowAuthModal(true);
                  }}
                  className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold text-[#0E8A8F] hover:bg-[#F0FAFB] cursor-pointer"
                >
                  Sign In to Save Chats
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Workspace Sub-Navigation Strip for Assistant / Image / Recovery */}
      {(view === "assistant" || view === "image" || view === "recovery") && (
        <div className="bg-white border-b border-[#E2E8F0]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-6 overflow-x-auto">
            {[
              { id: "assistant" as ViewId, label: "AI Health Assistant" },
              { id: "image" as ViewId, label: "Image Upload" },
              { id: "recovery" as ViewId, label: "Personal Recovery Guide & Reminders" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => navigate(tab.id)}
                className={`py-3 text-xs sm:text-sm font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  view === tab.id
                    ? "border-[#0E8A8F] text-[#0B6E73]"
                    : "border-transparent text-[#64748B] hover:text-[#0B1D33]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1">
        {view === "home" && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
            <HomeView
              language={language}
              geminiConfigured={geminiConfigured}
              onNavigate={navigate}
            />
          </div>
        )}

        {view === "assistant" && (
          <AssistantView
            language={language}
            onLanguageChange={setLanguage}
            dubaiMode={dubaiMode}
            onDubaiModeChange={setDubaiMode}
            dubaiZone={dubaiZone}
            onDubaiZoneChange={setDubaiZone}
            threads={threads}
            activeThreadId={activeThreadId}
            onSelectThread={setActiveThreadId}
            onUpsertThread={handleUpsertThread}
            onDeleteThread={handleDeleteThread}
            onClearAllThreads={handleClearAllThreads}
            saveHistoryEnabled={saveHistoryEnabled}
            profiles={profiles}
            activeProfileId={activeProfileId}
            onSelectProfile={setActiveProfileId}
            prefillPrompt={prefillPrompt}
            onConsumePrefill={() => setPrefillPrompt(null)}
            onOpenRecoveryGuide={handleOpenRecoveryGuide}
            authUserLabel={authUser ? formatUserLabel(authUser) : null}
            isCloudSynced={isCloudSynced}
            cloudLoading={cloudLoading}
            cloudSyncError={cloudSyncError}
            onOpenSignIn={() => setShowAuthModal(true)}
            onSignOut={() => void handleSignOut()}
          />
        )}

        {view === "image" && (
          <ImageUploadView
            language={language}
            onLanguageChange={setLanguage}
            onContinueInChat={(prompt) => navigate("assistant", prompt)}
          />
        )}

        {view === "recovery" && (
          <RecoveryGuideView
            language={language}
            dubaiMode={dubaiMode}
            initialTopic={recoveryInitial?.topic || null}
            initialContext={recoveryInitial?.context || null}
            onConsumeInitial={() => setRecoveryInitial(null)}
            reminders={reminders}
            onAddReminder={handleAddReminder}
            onToggleReminder={handleToggleReminder}
            onDeleteReminder={handleDeleteReminder}
            profiles={profiles}
            activeProfileId={activeProfileId}
          />
        )}

        {view === "climate" && (
          <DubaiClimateView
            dubaiZone={dubaiZone}
            onDubaiZoneChange={setDubaiZone}
            onAskClimateQuestion={(prompt) => navigate("assistant", prompt)}
          />
        )}

        {view === "academy" && (
          <AcademyView
            completedIds={completedLessons}
            onToggleComplete={handleToggleLesson}
            onAskAboutLesson={(prompt) => navigate("assistant", prompt)}
          />
        )}

        {view === "family" && (
          <FamilyCareView
            profiles={profiles}
            activeProfileId={activeProfileId}
            onSelectProfile={setActiveProfileId}
            onAddProfile={handleAddProfile}
            onDeleteProfile={handleDeleteProfile}
            onOpenAssistant={() => navigate("assistant")}
          />
        )}

        {view === "about" && (
          <AboutPrivacyView
            mode="about"
            saveHistoryEnabled={saveHistoryEnabled}
            onToggleSaveHistory={setSaveHistoryEnabled}
            onClearAllData={handleClearAllData}
            clearedNotice={clearedNotice}
            geminiConfigured={geminiConfigured}
          />
        )}

        {view === "privacy" && (
          <AboutPrivacyView
            mode="privacy"
            saveHistoryEnabled={saveHistoryEnabled}
            onToggleSaveHistory={setSaveHistoryEnabled}
            onClearAllData={handleClearAllData}
            clearedNotice={clearedNotice}
            geminiConfigured={geminiConfigured}
          />
        )}
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="mt-16 border-t border-[#E2E8F0] bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <p className="font-display text-base font-bold text-[#0B1D33]">Care Lens</p>
              <p className="text-xs text-[#64748B] leading-relaxed">{copy.disclaimer}</p>
            </div>

            <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs font-medium text-[#4B5D73]">
              <button onClick={() => navigate("assistant")} className="hover:text-[#0B1D33] cursor-pointer">
                AI Assistant
              </button>
              <button onClick={() => navigate("image")} className="hover:text-[#0B1D33] cursor-pointer">
                Image Upload
              </button>
              <button onClick={() => navigate("recovery")} className="hover:text-[#0B1D33] cursor-pointer">
                Recovery Guide
              </button>
              <button onClick={() => navigate("climate")} className="hover:text-[#0B1D33] cursor-pointer">
                Dubai Climate
              </button>
              <button onClick={() => navigate("academy")} className="hover:text-[#0B1D33] cursor-pointer">
                Academy
              </button>
              <button onClick={() => navigate("family")} className="hover:text-[#0B1D33] cursor-pointer">
                Family Care
              </button>
              <button onClick={() => navigate("about")} className="hover:text-[#0B1D33] cursor-pointer">
                About Care Lens
              </button>
              <button onClick={() => navigate("privacy")} className="hover:text-[#0B1D33] cursor-pointer">
                Privacy & Safety
              </button>
            </div>
          </div>

          <div className="pt-5 border-t border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#64748B]">
            <span>Dubai Chambers Innovation Project · Team: Krishay, Taksh &amp; Vihaan</span>
            <span className="tabular-nums">UAE Emergency: 998 · Police: 999 · DHA Info: 800 342</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
