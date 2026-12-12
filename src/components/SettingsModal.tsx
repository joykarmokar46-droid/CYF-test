import { Check, Globe2, RotateCcw, Settings, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useUiStrings } from '../context/UiLanguageContext';
import { getNativeDisplayName } from '../data/worldLanguages';

interface SettingsModalProps {
  open: boolean;
  learnerName: string;
  dailyGoalMinutes: number;
  selectedCountry: string;
  selectedLanguageName: string;
  onClose: () => void;
  onOpenLanguageSelector: () => void;
  onUpdateProfile: (learnerName: string, dailyGoalMinutes: number) => void;
  onResetPreview: () => void;
}

const DAILY_GOAL_OPTIONS = [10, 20, 30, 45];

export function SettingsModal({
  open,
  learnerName,
  dailyGoalMinutes,
  selectedCountry,
  selectedLanguageName,
  onClose,
  onOpenLanguageSelector,
  onUpdateProfile,
  onResetPreview,
}: SettingsModalProps) {
  const t = useUiStrings();
  const [nameDraft, setNameDraft] = useState(learnerName);
  const [goalDraft, setGoalDraft] = useState(dailyGoalMinutes);
  const [savedToast, setSavedToast] = useState(false);
  const [confirmingReset, setConfirmingReset] = useState(false);

  useEffect(() => {
    if (open) {
      setNameDraft(learnerName);
      setGoalDraft(dailyGoalMinutes);
      setSavedToast(false);
      setConfirmingReset(false);
    }
  }, [open, learnerName, dailyGoalMinutes]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = nameDraft.trim() || learnerName;
    onUpdateProfile(cleanName, goalDraft);
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 2000);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 px-4 py-6 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cyf-settings-title"
      data-testid="settings-modal"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-[540px] max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-blue-200 bg-blue-50 text-blue-700">
              <Settings className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="cyf-settings-title"
                className="font-display text-xl font-semibold text-slate-900"
              >
                {t.settings.title}
              </h2>
              <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                {t.settings.subtitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            data-testid="close-settings-btn"
            onClick={onClose}
            aria-label={t.settings.close}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 space-y-5">
          {/* Section 1: Country & Mother Language */}
          <section className="rounded-xl border border-blue-200 bg-blue-50/50 p-4 space-y-3">
            <div className="flex items-center gap-2">
              <Globe2 className="h-4 w-4 text-blue-700 shrink-0" />
              <h3 className="text-sm font-semibold text-slate-900">
                {t.settings.languageSectionTitle}
              </h3>
            </div>
            <p className="text-xs leading-relaxed text-slate-600">
              {t.settings.languageSectionDesc}
            </p>
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-blue-200 bg-white px-3 py-2 text-xs">
              <span className="text-slate-500">{t.settings.currentLanguageLabel}</span>
              <span className="font-semibold text-slate-900" data-testid="settings-active-language">
                {selectedCountry} · {getNativeDisplayName(selectedLanguageName)}
              </span>
            </div>
            <button
              type="button"
              data-testid="settings-change-language-btn"
              onClick={() => {
                onClose();
                onOpenLanguageSelector();
              }}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-blue-800"
            >
              <Globe2 className="h-4 w-4" />
              <span>{t.settings.changeLanguageBtn}</span>
            </button>
          </section>

          {/* Section 2: Learner Profile & Daily Study Goal */}
          <form
            onSubmit={handleSaveProfile}
            className="rounded-xl border border-slate-200 bg-white p-4 space-y-3"
          >
            <h3 className="text-sm font-semibold text-slate-900">
              {t.settings.profileSectionTitle}
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="settings-learner-name"
                  className="block text-xs font-medium text-slate-600 mb-1"
                >
                  {t.settings.learnerNameLabel}
                </label>
                <input
                  id="settings-learner-name"
                  type="text"
                  value={nameDraft}
                  onChange={(e) => setNameDraft(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-700 focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="settings-daily-goal"
                  className="block text-xs font-medium text-slate-600 mb-1"
                >
                  {t.settings.dailyGoalLabel}
                </label>
                <select
                  id="settings-daily-goal"
                  value={goalDraft}
                  onChange={(e) => setGoalDraft(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-700 focus:outline-none"
                >
                  {DAILY_GOAL_OPTIONS.map((mins) => (
                    <option key={mins} value={mins}>
                      {t.roadmap.minPerDay(mins)}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3">
              {savedToast && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                  <Check className="h-3.5 w-3.5" />
                  {t.settings.savedNotice}
                </span>
              )}
              <button
                type="submit"
                className="rounded-lg border border-slate-300 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
              >
                {t.settings.saveProfileBtn}
              </button>
            </div>
          </form>

          {/* Section 3: Start Fresh Preview / Reset Progress */}
          <section className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2.5">
            <h3 className="text-sm font-semibold text-slate-900">
              {t.settings.resetSectionTitle}
            </h3>
            <p className="text-xs leading-relaxed text-slate-600">
              {t.settings.resetSectionDesc}
            </p>
            {!confirmingReset ? (
              <button
                type="button"
                data-testid="settings-reset-progress-btn"
                onClick={() => setConfirmingReset(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-white px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{t.settings.resetBtn}</span>
              </button>
            ) : (
              <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 space-y-2.5">
                <p className="text-xs font-medium text-rose-900">
                  {t.settings.confirmResetPrompt}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    data-testid="settings-confirm-reset-btn"
                    onClick={() => {
                      onResetPreview();
                      onClose();
                    }}
                    className="rounded-lg bg-rose-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-800"
                  >
                    {t.settings.confirmResetBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmingReset(false)}
                    className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    {t.settings.cancelResetBtn}
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
