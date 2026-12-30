import { useState } from "react";
import { Lock, Plus, ShieldCheck, Stethoscope, Trash2, Unlock, Users } from "lucide-react";
import type { FamilyProfile, LanguageCode } from "@/src/types/careLens";
import { hashProfilePin } from "@/src/utils/storage";
import { VERIFIED_UAE_CONTACTS } from "@/src/data/academyLessons";

interface FamilyCareViewProps {
  profiles: FamilyProfile[];
  activeProfileId: string;
  onSelectProfile: (id: string) => void;
  onAddProfile: (profile: FamilyProfile) => void;
  onDeleteProfile: (id: string) => void;
  onOpenAssistant: () => void;
}

export function FamilyCareView({
  profiles,
  activeProfileId,
  onSelectProfile,
  onAddProfile,
  onDeleteProfile,
  onOpenAssistant,
}: FamilyCareViewProps) {
  const [label, setLabel] = useState("");
  const [relationship, setRelationship] = useState("Family member");
  const [ageGroup, setAgeGroup] = useState<FamilyProfile["ageGroup"]>("Adult (18–64)");
  const [preferredLanguage, setPreferredLanguage] = useState<LanguageCode>("en");
  const [consent, setConsent] = useState(false);
  const [pin, setPin] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  // PIN unlock state for switching into protected profiles
  const [unlockTarget, setUnlockTarget] = useState<FamilyProfile | null>(null);
  const [unlockPin, setUnlockPin] = useState("");
  const [unlockError, setUnlockError] = useState<string | null>(null);
  const [unlockedIds, setUnlockedIds] = useState<Set<string>>(new Set(["self"]));

  const handleCreateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!label.trim()) {
      setFormError("Please enter a short display label (e.g., 'Parent' or 'Sibling').");
      return;
    }
    if (!consent) {
      setFormError("Consent confirmation is required before organising notes for someone else.");
      return;
    }
    if (pin && (pin.length < 4 || pin.length > 8)) {
      setFormError("Optional privacy PIN should be 4–8 characters.");
      return;
    }

    const pinHash = pin ? await hashProfilePin(pin) : undefined;
    const newProfile: FamilyProfile = {
      id: `fam_${Date.now()}`,
      label: label.trim().slice(0, 40),
      relationship: relationship.trim().slice(0, 40) || "Family member",
      ageGroup,
      preferredLanguage,
      consentConfirmed: true,
      consentDate: new Date().toISOString().slice(0, 10),
      pinHash,
      createdAt: new Date().toISOString(),
    };

    onAddProfile(newProfile);
    if (!pinHash) {
      setUnlockedIds((prev) => new Set(prev).add(newProfile.id));
    }
    setLabel("");
    setPin("");
    setConsent(false);
  };

  const handleSelectWithPrivacy = (profile: FamilyProfile) => {
    if (profile.pinHash && !unlockedIds.has(profile.id)) {
      setUnlockTarget(profile);
      setUnlockPin("");
      setUnlockError(null);
      return;
    }
    onSelectProfile(profile.id);
  };

  const handleConfirmUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!unlockTarget || !unlockTarget.pinHash) return;
    const attempt = await hashProfilePin(unlockPin);
    if (attempt !== unlockTarget.pinHash) {
      setUnlockError("Incorrect privacy PIN. Profile remains locked.");
      return;
    }
    setUnlockedIds((prev) => new Set(prev).add(unlockTarget.id));
    onSelectProfile(unlockTarget.id);
    setUnlockTarget(null);
    setUnlockPin("");
    setUnlockError(null);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      {/* Header */}
      <div className="border-b border-[#E2E8F0] pb-6 space-y-2 max-w-3xl">
        <p className="text-xs font-medium text-[#0B6E73]">
          Feature 08 & Feature 09 · Family Privacy & Future Services
        </p>
        <h1 className="text-2xl sm:text-3xl font-semibold text-[#0B1D33] tracking-tight">
          Family Care Mode & Doctor Connection
        </h1>
        <p className="text-sm text-[#4B5D73] leading-relaxed">
          Organise general health education separately for consenting family members on this device. Optional privacy PINs help prevent accidental viewing across profiles.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Profiles List */}
        <section className="lg:col-span-7 space-y-5">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-[#0E8A8F]" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-[#0B1D33]">Household Profiles</h2>
          </div>

          <div className="space-y-3">
            {profiles.map((p) => {
              const isActive = p.id === activeProfileId;
              const isLocked = Boolean(p.pinHash && !unlockedIds.has(p.id));
              return (
                <div
                  key={p.id}
                  className={`bg-white border rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                    isActive ? "border-[#0E8A8F] bg-[#F0FAFB]/40" : "border-[#E2E8F0]"
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-semibold text-[#0B1D33]">{p.label}</h3>
                      {p.pinHash && (
                        <span className="inline-flex items-center gap-1 text-xs text-[#4B5D73]">
                          {isLocked ? (
                            <Lock className="w-3.5 h-3.5 text-[#A67F35]" aria-hidden="true" />
                          ) : (
                            <Unlock className="w-3.5 h-3.5 text-[#0E8A8F]" aria-hidden="true" />
                          )}
                          <span>{isLocked ? "PIN Locked" : "PIN Unlocked"}</span>
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#64748B]">
                      {p.relationship} · {p.ageGroup} · Consent recorded {p.consentDate}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => handleSelectWithPrivacy(p)}
                      className={`px-3.5 py-2 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                        isActive
                          ? "bg-[#0B1D33] text-white"
                          : "bg-white border border-[#CBD5E1] hover:border-[#0E8A8F] text-[#0B1D33]"
                      }`}
                    >
                      {isActive ? "Active Profile" : isLocked ? "Unlock & Switch" : "Switch"}
                    </button>
                    {isActive && (
                      <button
                        onClick={onOpenAssistant}
                        className="px-3 py-2 rounded-lg bg-[#0E8A8F] hover:bg-[#0B6E73] text-white text-xs font-medium cursor-pointer"
                      >
                        Open Chat
                      </button>
                    )}
                    {p.id !== "self" && (
                      <button
                        onClick={() => onDeleteProfile(p.id)}
                        aria-label={`Remove profile ${p.label}`}
                        className="p-2 text-[#94A3B8] hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {unlockTarget && (
            <form
              onSubmit={handleConfirmUnlock}
              className="bg-white border border-[#A67F35] rounded-xl p-5 space-y-3"
            >
              <p className="text-sm font-semibold text-[#0B1D33]">
                Enter privacy PIN for “{unlockTarget.label}”
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="password"
                  value={unlockPin}
                  onChange={(e) => setUnlockPin(e.target.value)}
                  placeholder="Enter PIN"
                  className="px-3 py-2 text-sm rounded-lg border border-[#CBD5E1] flex-1 min-w-[160px]"
                  autoFocus
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#0B1D33] text-white text-xs font-semibold cursor-pointer"
                >
                  Unlock
                </button>
                <button
                  type="button"
                  onClick={() => setUnlockTarget(null)}
                  className="px-3 py-2 rounded-lg border border-[#E2E8F0] text-xs text-[#4B5D73] cursor-pointer"
                >
                  Cancel
                </button>
              </div>
              {unlockError && <p className="text-xs text-red-700">{unlockError}</p>}
            </form>
          )}

          <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-4 flex items-start gap-3 text-xs text-[#4B5D73] leading-relaxed">
            <ShieldCheck className="w-4 h-4 text-[#0E8A8F] shrink-0 mt-0.5" aria-hidden="true" />
            <p>
              <strong>Privacy Safeguard:</strong> Profiles are kept strictly on this browser with local SHA-256 PIN hashing (never stored as plaintext). Care Lens avoids asking for full names, Emirates IDs, or private medical records. For multi-device cloud accounts with verified sign-in, an authentication backend such as Firebase Auth would be added separately.
            </p>
          </div>
        </section>

        {/* Add Profile Form */}
        <aside className="lg:col-span-5 bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-4">
          <h2 className="text-lg font-semibold text-[#0B1D33]">Add a Family Profile</h2>
          <form onSubmit={handleCreateProfile} className="space-y-3.5">
            <div>
              <label htmlFor="fam-label" className="text-xs font-medium text-[#0B1D33] block mb-1">
                Short display label (no full name needed)
              </label>
              <input
                id="fam-label"
                type="text"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="e.g., Grandparent, Child, Sibling"
                className="w-full px-3 py-2 text-sm rounded-lg border border-[#CBD5E1]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="fam-rel" className="text-xs font-medium text-[#0B1D33] block mb-1">
                  Relationship
                </label>
                <input
                  id="fam-rel"
                  type="text"
                  value={relationship}
                  onChange={(e) => setRelationship(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-[#CBD5E1]"
                />
              </div>
              <div>
                <label htmlFor="fam-age" className="text-xs font-medium text-[#0B1D33] block mb-1">
                  Age group
                </label>
                <select
                  id="fam-age"
                  value={ageGroup}
                  onChange={(e) => setAgeGroup(e.target.value as FamilyProfile["ageGroup"])}
                  className="w-full px-2.5 py-2 text-sm rounded-lg border border-[#CBD5E1] bg-white"
                >
                  <option value="Child (under 12)">Child (under 12)</option>
                  <option value="Teen (12–17)">Teen (12–17)</option>
                  <option value="Adult (18–64)">Adult (18–64)</option>
                  <option value="Older Adult (65+)">Older Adult (65+)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="fam-lang" className="text-xs font-medium text-[#0B1D33] block mb-1">
                  Preferred language
                </label>
                <select
                  id="fam-lang"
                  value={preferredLanguage}
                  onChange={(e) => setPreferredLanguage(e.target.value as LanguageCode)}
                  className="w-full px-2.5 py-2 text-sm rounded-lg border border-[#CBD5E1] bg-white"
                >
                  <option value="en">English</option>
                  <option value="ar">العربية (Arabic)</option>
                  <option value="hi">हिन्दी (Hindi)</option>
                  <option value="ur">اردو (Urdu)</option>
                  <option value="ml">മലയാളം (Malayalam)</option>
                </select>
              </div>
              <div>
                <label htmlFor="fam-pin" className="text-xs font-medium text-[#0B1D33] block mb-1">
                  Optional privacy PIN
                </label>
                <input
                  id="fam-pin"
                  type="password"
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder="4–8 chars"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-[#CBD5E1]"
                />
              </div>
            </div>

            <label className="flex items-start gap-2.5 pt-2 cursor-pointer">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-1 accent-[#0E8A8F]"
              />
              <span className="text-xs text-[#4B5D73] leading-relaxed">
                I confirm that I have permission (or parental/guardian authority) to organise general educational health notes for this person on this device.
              </span>
            </label>

            {formError && <p className="text-xs text-red-700">{formError}</p>}

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#0E8A8F] hover:bg-[#0B6E73] text-white text-sm font-semibold cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Create Consented Profile</span>
            </button>
          </form>
        </aside>
      </div>

      {/* Feature 9: Doctor Connection — Explicitly Future Integration */}
      <section className="border-t border-[#E2E8F0] pt-10 space-y-6">
        <div className="space-y-2 max-w-3xl">
          <div className="flex items-center gap-2 text-xs font-medium text-[#A67F35]">
            <Stethoscope className="w-4 h-4" aria-hidden="true" />
            <span>Feature 09 · Future Integration</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-semibold text-[#0B1D33] tracking-tight">
            Doctor Connection — Verified Service Directory
          </h2>
          <p className="text-sm text-[#4B5D73] leading-relaxed">
            This section is reserved for connecting users with a <strong>verified</strong> licensed healthcare service directory in the future. Care Lens does <strong>not</strong> invent doctors, hospitals, ratings, partnerships, or booking numbers.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {VERIFIED_UAE_CONTACTS.map((c) => (
            <div key={c.number} className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-1.5">
              <p className="text-xs text-[#64748B]">Verified official UAE number</p>
              <p className="text-2xl font-semibold text-[#0B1D33] font-mono tabular-nums">
                {c.number}
              </p>
              <p className="text-sm font-medium text-[#0B1D33]">{c.label}</p>
              <p className="text-xs text-[#4B5D73] leading-relaxed">{c.description}</p>
            </div>
          ))}
        </div>

        <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-5 text-xs sm:text-sm text-[#4B5D73] leading-relaxed">
          <strong>What is needed to activate Doctor Connection:</strong> Integration with an official licensed facility directory API (such as an authorised Dubai Health Authority / public health registry feed), specialty verification rules, and explicit user-location consent.
        </div>
      </section>
    </div>
  );
}
