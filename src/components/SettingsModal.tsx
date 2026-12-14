import {
  Award,
  Check,
  ClipboardCheck,
  FileSpreadsheet,
  Globe2,
  RotateCcw,
  Settings,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useUiStrings } from '../context/UiLanguageContext';
import { getBcp47Locale, getNativeDisplayName } from '../data/worldLanguages';
import type { SavedExamResultCard, UserProgress } from '../types/learning';
import {
  getAllExamResultCards,
  getResultCardStats,
  PASS_THRESHOLD,
} from '../utils/progression';
import { OfficialResultCard } from './OfficialResultCard';

interface SettingsModalProps {
  open: boolean;
  progress: UserProgress;
  learnerName: string;
  dailyGoalMinutes: number;
  selectedCountry: string;
  selectedLanguageName: string;
  onClose: () => void;
  onOpenLanguageSelector: () => void;
  onOpenExams?: () => void;
  onUpdateProfile: (learnerName: string, dailyGoalMinutes: number) => void;
  onResetPreview: () => void;
}

type SettingsTab = 'general' | 'results';
type ResultFilter = 'all' | 'gate' | 'practice' | 'passed';

const DAILY_GOAL_OPTIONS = [10, 20, 30, 45];

export function SettingsModal({
  open,
  progress,
  learnerName,
  dailyGoalMinutes,
  selectedCountry,
  selectedLanguageName,
  onClose,
  onOpenLanguageSelector,
  onOpenExams,
  onUpdateProfile,
  onResetPreview,
}: SettingsModalProps) {
  const t = useUiStrings();
  const [activeTab, setActiveTab] = useState<SettingsTab>('general');
  const [resultFilter, setResultFilter] = useState<ResultFilter>('all');
  const [nameDraft, setNameDraft] = useState(learnerName);
  const [goalDraft, setGoalDraft] = useState(dailyGoalMinutes);
  const [savedToast, setSavedToast] = useState(false);
  const [confirmingReset, setConfirmingReset] = useState(false);

  const allCards = useMemo(() => getAllExamResultCards(progress), [progress]);
  const stats = useMemo(() => getResultCardStats(allCards), [allCards]);
  const localeCode = getBcp47Locale(selectedLanguageName);

  const filteredCards = useMemo(() => {
    switch (resultFilter) {
      case 'gate':
        return allCards.filter((c) => c.kind === 'gate');
      case 'practice':
        return allCards.filter((c) => c.kind === 'practice');
      case 'passed':
        return allCards.filter((c) => c.passed);
      default:
        return allCards;
    }
  }, [allCards, resultFilter]);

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

  const resolveCardTitle = (card: SavedExamResultCard): string => {
    if (card.kind === 'gate') {
      return t.levels[card.levelId].examTitle;
    }
    if (card.title && card.title.trim()) {
      return card.title;
    }
    const match = /-practice-(\d+)$/.exec(card.examId);
    const num = match?.[1] ?? '1';
    return `${t.levels[card.levelId].shortLabel} · #${num}`;
  };

  const formatCardDate = (iso: string): string => {
    try {
      return new Date(iso).toLocaleDateString(localeCode, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return iso.slice(0, 10);
    }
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
      <div className="w-full max-w-[740px] max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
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

        {/* Settings Tab Switcher */}
        <div
          role="tablist"
          aria-label={t.settings.title}
          className="mt-4 grid grid-cols-2 gap-1.5 rounded-xl border border-slate-200 bg-slate-100 p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'general'}
            data-testid="settings-tab-general"
            onClick={() => setActiveTab('general')}
            className={`inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
              activeTab === 'general'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Settings className="h-3.5 w-3.5" />
            <span>{t.settings.tabGeneral}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'results'}
            data-testid="settings-tab-result-cards"
            onClick={() => setActiveTab('results')}
            className={`inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
              activeTab === 'results'
                ? 'bg-white text-blue-700 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            <span>{t.settings.tabResultCards}</span>
            <span className="font-mono text-[11px] tabular-nums opacity-80">
              ({allCards.length})
            </span>
          </button>
        </div>

        {activeTab === 'general' ? (
          <div className="mt-5 space-y-5">
            {/* Quick Access Card: Exam Result Cards */}
            <section className="rounded-xl border border-emerald-200 bg-emerald-50/45 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Award className="h-4 w-4 shrink-0 text-emerald-700" />
                  <h3 className="text-sm font-semibold text-slate-900">
                    {t.settings.resultCardsSectionTitle}
                  </h3>
                </div>
                <span className="font-mono text-xs font-semibold tabular-nums text-emerald-800">
                  {t.settings.resultCardsCountBadge(allCards.length)}
                </span>
              </div>
              <p className="text-xs leading-relaxed text-slate-600">
                {t.settings.resultCardsSectionDesc}
              </p>
              <button
                type="button"
                data-testid="settings-open-result-cards-btn"
                onClick={() => setActiveTab('results')}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-300 bg-white px-4 py-2.5 text-xs font-semibold text-emerald-800 transition-colors hover:bg-emerald-50"
              >
                <FileSpreadsheet className="h-4 w-4" />
                <span>{t.settings.viewAllResultCardsBtn}</span>
              </button>
            </section>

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
                <span
                  className="font-semibold text-slate-900"
                  data-testid="settings-active-language"
                >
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
        ) : (
          <div data-testid="settings-result-cards-panel" className="mt-5 space-y-5">
            {/* Unified Academic Summary Ledger */}
            <div className="grid grid-cols-3 divide-x divide-slate-200 rounded-xl border border-slate-200 bg-slate-50/70">
              <div className="px-4 py-3.5">
                <p className="text-[11px] font-medium text-slate-500">
                  {t.settings.statTotalCards}
                </p>
                <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900">
                  {stats.totalCards}
                </p>
              </div>
              <div className="px-4 py-3.5">
                <p className="text-[11px] font-medium text-slate-500">
                  {t.settings.statPassedCards}
                </p>
                <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-emerald-700">
                  {stats.passedCount}
                </p>
              </div>
              <div className="px-4 py-3.5">
                <p className="text-[11px] font-medium text-slate-500">
                  {t.settings.statAverageScore}
                </p>
                <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-blue-700">
                  {stats.averageScore}%
                </p>
              </div>
            </div>

            {allCards.length === 0 ? (
              <div
                data-testid="settings-result-cards-empty"
                className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 px-5 py-8 text-center space-y-3"
              >
                <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-blue-700">
                  <ClipboardCheck className="h-5 w-5" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-display text-base font-semibold text-slate-900">
                    {t.settings.resultCardsEmptyTitle}
                  </h3>
                  <p className="mx-auto max-w-sm text-xs leading-relaxed text-slate-600">
                    {t.settings.resultCardsEmptyDesc}
                  </p>
                </div>
                {onOpenExams && (
                  <button
                    type="button"
                    data-testid="settings-go-to-exams-btn"
                    onClick={() => {
                      onClose();
                      onOpenExams();
                    }}
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                  >
                    <ClipboardCheck className="h-3.5 w-3.5" />
                    <span>{t.settings.goToExamsBtn}</span>
                  </button>
                )}
              </div>
            ) : (
              <>
                {/* Segmented Filter Control */}
                <div className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-slate-200 bg-slate-100 p-1">
                  {(
                    [
                      { id: 'all', label: t.settings.filterAllResults },
                      { id: 'gate', label: t.settings.filterGateResults },
                      { id: 'practice', label: t.settings.filterPracticeResults },
                      { id: 'passed', label: t.settings.filterPassedResults },
                    ] as const
                  ).map((filter) => (
                    <button
                      key={filter.id}
                      type="button"
                      data-testid={`result-filter-${filter.id}`}
                      onClick={() => setResultFilter(filter.id)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                        resultFilter === filter.id
                          ? 'bg-white text-blue-700 shadow-2xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {filter.label}
                    </button>
                  ))}
                </div>

                {/* Official Result Cards Stack */}
                <div className="space-y-4" data-testid="settings-result-cards-list">
                  {filteredCards.length === 0 ? (
                    <p className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-5 text-center text-xs text-slate-600">
                      {t.settings.resultCardsEmptyTitle}
                    </p>
                  ) : (
                    filteredCards.map((card) => {
                      const examTitle = resolveCardTitle(card);
                      const levelLabel = t.levels[card.levelId].shortLabel;
                      const formattedDate = formatCardDate(card.attemptedAt);
                      return (
                        <OfficialResultCard
                          key={card.id}
                          card={card}
                          examTitle={examTitle}
                          levelLabel={levelLabel}
                          kindLabel={
                            card.kind === 'gate'
                              ? t.settings.gateExamBadge
                              : card.kind === 'speaking'
                                ? t.nav.speaking
                                : t.settings.practiceExamBadge
                          }
                          attemptLabel={t.exams.attemptBadge(card.attemptNumber)}
                          learnerName={progress.learnerName}
                          formattedDate={formattedDate}
                          accuracySummary={t.settings.scoreQuestionsSummary(
                            card.correctCount,
                            card.totalCount
                          )}
                          passedLabel={t.exams.passedTag}
                          needsPassLabel={t.exams.needsPassTag(PASS_THRESHOLD)}
                          downloadLabel={t.settings.downloadCardBtn}
                          passMarkLabel={t.exams.passMark(PASS_THRESHOLD)}
                          compact
                        />
                      );
                    })
                  )}
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

