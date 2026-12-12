import {
  ArrowRight,
  Award,
  CheckCircle2,
  Globe2,
  Lock,
  Mic,
  Settings,
  Target,
} from 'lucide-react';
import { useState } from 'react';
import { useUiStrings } from '../context/UiLanguageContext';
import { LEVEL_LIST } from '../data/levelsMeta';
import { getBcp47Locale, getNativeDisplayName } from '../data/worldLanguages';
import type { LevelId, UserProgress } from '../types/learning';
import {
  calculateStreak,
  getLast7DaysActivity,
  getLevelCompletedCount,
  getResumeLessonId,
  getTodayIso,
  isCourseCompleted,
  isLevelUnlocked,
  LESSONS_PER_LEVEL,
  PASS_THRESHOLD,
  TOTAL_LESSONS,
} from '../utils/progression';

interface RoadmapOverviewProps {
  progress: UserProgress;
  onUpdateLearnerName: (name: string) => void;
  onUpdateDailyGoal: (minutes: number) => void;
  onOpenLanguagePicker: () => void;
  onOpenSettings?: () => void;
  onOpenLevelCurriculum: (level: LevelId) => void;
  onOpenExam: (level: LevelId) => void;
  onOpenSpeakingLab: () => void;
  onOpenCertificate: () => void;
  onContinueLearning: () => void;
}

export function RoadmapOverview({
  progress,
  onUpdateLearnerName,
  onUpdateDailyGoal,
  onOpenLanguagePicker,
  onOpenSettings,
  onOpenLevelCurriculum,
  onOpenExam,
  onOpenSpeakingLab,
  onOpenCertificate,
  onContinueLearning,
}: RoadmapOverviewProps) {
  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState(progress.learnerName);
  const t = useUiStrings();
  const resumeTarget = getResumeLessonId(progress);
  const langDisplay = getNativeDisplayName(progress.selectedLanguageName);
  const localeCode = getBcp47Locale(progress.selectedLanguageName);

  const todayIso = getTodayIso();
  const streak = calculateStreak(progress.dailyHistory, todayIso);
  const last7Days = getLast7DaysActivity(progress.dailyHistory, todayIso);
  const todayStats = last7Days[last7Days.length - 1];
  const dailyGoalPct = Math.min(
    100,
    Math.round(((todayStats?.minutesStudied ?? 0) / progress.dailyGoalMinutes) * 100)
  );
  const maxWeeklyMinutes = Math.max(
    progress.dailyGoalMinutes,
    ...last7Days.map((d) => d.minutesStudied),
    15
  );

  const completedTotal = progress.completedLessonIds.length;
  const courseDone = isCourseCompleted(progress);
  const hasSavedProgress = progress.xp > 0 || completedTotal > 0;

  const saveName = () => {
    const trimmed = draftName.trim();
    if (trimmed) {
      onUpdateLearnerName(trimmed);
    } else {
      setDraftName(progress.learnerName);
    }
    setEditingName(false);
  };

  return (
    <div className="space-y-12 pb-16">
      {/* Hero Split */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-[1200px] grid-cols-1 items-stretch gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:py-12">
          <div className="flex flex-col justify-between space-y-6 lg:col-span-7">
            <div className="space-y-4">
              <p
                data-testid="mother-language-welcome"
                className="text-xs font-semibold tracking-wide text-blue-700"
              >
                {t.roadmap.eyebrow} · {progress.selectedCountry} ({langDisplay})
              </p>
              <h1 className="font-display text-4xl font-semibold leading-tight tracking-tight text-slate-900 sm:text-[44px] [text-wrap:balance]">
                {t.roadmap.heroTitle}
              </h1>
              <p className="max-w-2xl text-base leading-relaxed text-slate-600">
                {t.roadmap.heroBody}
              </p>
              {hasSavedProgress && (
                <p
                  data-testid="saved-progress-summary"
                  className="text-xs font-medium text-emerald-800"
                >
                  {t.roadmap.lessonsDoneLabel}: {completedTotal} · {progress.xp} XP ·{' '}
                  {t.levels[resumeTarget.levelId].shortLabel} ({resumeTarget.lessonId})
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={onContinueLearning}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-blue-700 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800 whitespace-nowrap"
              >
                {t.roadmap.resumeLesson}
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onOpenSpeakingLab}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap"
              >
                <Mic className="h-4 w-4 text-blue-700" />
                {t.roadmap.liveStudio}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3 border-t border-slate-200 pt-4 text-sm text-slate-600">
              <span>{t.roadmap.learnerProfile}</span>
              {editingName ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    saveName();
                  }}
                  className="flex items-center gap-2"
                >
                  <label htmlFor="learner-name-input" className="sr-only">
                    {t.settings.learnerNameLabel}
                  </label>
                  <input
                    id="learner-name-input"
                    type="text"
                    value={draftName}
                    onChange={(e) => setDraftName(e.target.value)}
                    className="rounded-md border border-slate-300 px-2.5 py-1 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                    maxLength={60}
                  />
                  <button
                    type="submit"
                    className="rounded-md bg-slate-900 px-3 py-1 text-xs font-semibold text-white hover:bg-slate-800"
                  >
                    {t.roadmap.save}
                  </button>
                </form>
              ) : (
                <div className="flex items-center gap-2">
                  <strong className="font-semibold text-slate-900">
                    {progress.learnerName}
                  </strong>
                  <button
                    type="button"
                    onClick={() => {
                      setDraftName(progress.learnerName);
                      setEditingName(true);
                    }}
                    className="text-xs font-medium text-blue-700 underline underline-offset-2 hover:text-blue-800"
                  >
                    {t.roadmap.editName}
                  </button>
                </div>
              )}
              <span aria-hidden="true" className="hidden sm:inline">·</span>
              <span>
                {t.roadmap.passedGates}{' '}
                <strong className="font-mono tabular-nums text-slate-900">
                  {progress.passedExams.length}/4
                </strong>
              </span>
              <span aria-hidden="true" className="hidden sm:inline">·</span>
              <div className="inline-flex items-center gap-1.5">
                <span className="text-xs text-slate-500">{t.roadmap.interfaceLangLabel}</span>
                <button
                  type="button"
                  data-testid="open-world-language-picker"
                  onClick={onOpenLanguagePicker}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-900 hover:border-blue-600 hover:bg-blue-50"
                >
                  <Globe2 className="h-3.5 w-3.5 text-blue-700" />
                  <span>
                    {progress.selectedCountry} · {langDisplay}
                  </span>
                </button>
              </div>
              {onOpenSettings && (
                <button
                  type="button"
                  data-testid="roadmap-open-settings-btn"
                  onClick={onOpenSettings}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-800 hover:border-blue-600 hover:bg-blue-50 hover:text-blue-700"
                >
                  <Settings className="h-3.5 w-3.5 text-slate-600" />
                  <span>{t.nav.settings}</span>
                </button>
              )}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative h-full min-h-[280px] overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
              <img
                src="./src/assets/images/hero_cyf_academy_1796665175359.jpg"
                alt={t.roadmap.heroPhotoAlt}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/80 via-slate-950/35 to-transparent p-5 text-white">
                <p className="text-xs font-medium text-slate-200">
                  {t.roadmap.heroPhotoCaptionEyebrow}
                </p>
                <p className="mt-1 text-sm font-semibold">
                  {t.roadmap.heroPhotoCaptionTitle}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Daily Growth & Gamified Progress Tracker */}
      <section
        aria-labelledby="daily-growth-heading"
        className="mx-auto max-w-[1200px] px-4 sm:px-6"
      >
        <div className="flex flex-wrap items-end justify-between gap-4 pb-5">
          <div>
            <h2
              id="daily-growth-heading"
              className="font-display text-2xl font-semibold text-slate-900"
            >
              {t.roadmap.trackerHeading}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {t.roadmap.trackerSub}
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-600">
            <label htmlFor="daily-goal-select" className="font-medium">
              {t.roadmap.dailyGoal}
            </label>
            <select
              id="daily-goal-select"
              value={progress.dailyGoalMinutes}
              onChange={(e) => onUpdateDailyGoal(Number(e.target.value))}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs font-medium text-slate-900"
            >
              <option value={10}>{t.roadmap.minPerDay(10)}</option>
              <option value={20}>{t.roadmap.minPerDay(20)}</option>
              <option value={30}>{t.roadmap.minPerDay(30)}</option>
              <option value={45}>{t.roadmap.minPerDay(45)}</option>
            </select>
          </div>
        </div>

        {/* 4-column KPI Strip */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-xs font-medium text-slate-500">{t.roadmap.streakLabel}</p>
            <p className="mt-2 text-3xl font-semibold text-slate-900">
              <span className="font-mono tabular-nums">{streak}</span>{' '}
              {streak === 1 ? t.roadmap.daySingular : t.roadmap.dayPlural}
            </p>
            <p className="mt-1 text-xs text-slate-600">
              {streak > 0 ? t.roadmap.streakActiveHint : t.roadmap.streakIdleHint}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-xs font-medium text-slate-500">{t.roadmap.xpLabel}</p>
            <p className="mt-2 font-mono text-3xl font-semibold tabular-nums text-blue-700">
              {progress.xp.toLocaleString()} XP
            </p>
            <p className="mt-1 text-xs text-slate-600">
              {t.roadmap.xpSub}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-xs font-medium text-slate-500">{t.roadmap.lessonsDoneLabel}</p>
            <p className="mt-2 font-mono text-3xl font-semibold tabular-nums text-slate-900">
              {completedTotal}{' '}
              <span className="text-base font-normal text-slate-500">
                / {TOTAL_LESSONS}
              </span>
            </p>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full bg-blue-700 transition-all"
                style={{
                  width: `${Math.min(100, Math.round((completedTotal / TOTAL_LESSONS) * 100))}%`,
                }}
              />
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-slate-500">{t.roadmap.todayGoalLabel}</p>
              <Target className="h-4 w-4 text-emerald-700" />
            </div>
            <p className="mt-2 text-3xl font-semibold text-slate-900">
              <span className="font-mono tabular-nums">
                {todayStats?.minutesStudied ?? 0}
              </span>{' '}
              <span className="text-base font-normal text-slate-500">
                / <span className="font-mono tabular-nums">{progress.dailyGoalMinutes}</span>{' '}
                {t.roadmap.minUnit}
              </span>
            </p>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full bg-emerald-600 transition-all"
                style={{ width: `${dailyGoalPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* 7-Day Activity Chart */}
        <div className="mt-4 rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                {t.roadmap.activityTitle}
              </h3>
              <p className="text-xs text-slate-500">
                {t.roadmap.activitySub}
              </p>
            </div>
            <p className="text-xs tabular-nums text-slate-600">
              {t.roadmap.targetPrefix} {t.roadmap.minPerDay(progress.dailyGoalMinutes)}
            </p>
          </div>

          <div className="grid grid-cols-7 items-end gap-3 pt-2" data-testid="weekly-activity-chart">
            {last7Days.map((day) => {
              const heightPct = Math.max(
                6,
                Math.round((day.minutesStudied / maxWeeklyMinutes) * 100)
              );
              const metGoal = day.minutesStudied >= progress.dailyGoalMinutes;
              const label = new Date(`${day.date}T00:00:00Z`).toLocaleDateString(
                localeCode,
                { weekday: 'short', timeZone: 'UTC' }
              );
              return (
                <div key={day.date} className="flex flex-col items-center gap-2">
                  <span className="text-[11px] text-slate-500">
                    <span className="font-mono tabular-nums">{day.minutesStudied}</span>{' '}
                    {t.roadmap.minUnit}
                  </span>
                  <div className="flex h-24 w-full max-w-[44px] items-end rounded-md bg-slate-100 p-1">
                    <div
                      className={`w-full rounded transition-all ${
                        day.minutesStudied === 0
                          ? 'bg-slate-200'
                          : metGoal
                            ? 'bg-emerald-600'
                            : 'bg-blue-600'
                      }`}
                      style={{ height: `${heightPct}%` }}
                      title={`${day.date}: ${day.minutesStudied} ${t.roadmap.minUnit}, ${day.xpEarned} XP`}
                    />
                  </div>
                  <span className="text-xs font-medium text-slate-600">{label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4-Stage Learning Journey */}
      <section
        aria-labelledby="journey-stages-heading"
        className="mx-auto max-w-[1200px] px-4 sm:px-6"
      >
        <div className="flex flex-wrap items-end justify-between gap-4 pb-6">
          <div>
            <h2
              id="journey-stages-heading"
              className="font-display text-2xl font-semibold text-slate-900"
            >
              {t.roadmap.stagesHeading}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {t.roadmap.stagesSubPrefix}{' '}
              <strong className="font-mono tabular-nums text-slate-900">
                {PASS_THRESHOLD}%
              </strong>{' '}
              {t.roadmap.stagesSubSuffix}
            </p>
          </div>
          {courseDone && (
            <button
              type="button"
              onClick={onOpenCertificate}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
            >
              <Award className="h-4 w-4" />
              {t.roadmap.viewCertificateBtn}
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {LEVEL_LIST.map((level) => {
            const locLevel = t.levels[level.id];
            const unlocked = isLevelUnlocked(level.id, progress);
            const passed = progress.passedExams.includes(level.id);
            const bestScore = progress.bestExamScores[level.id];
            const completedCount = getLevelCompletedCount(
              level.id,
              progress.completedLessonIds
            );
            const pct = Math.round((completedCount / LESSONS_PER_LEVEL) * 100);

            return (
              <article
                key={level.id}
                className={`flex flex-col overflow-hidden rounded-xl border bg-white ${
                  unlocked ? 'border-slate-200' : 'border-slate-200/80 bg-slate-50/60'
                }`}
              >
                <div className="grid grid-cols-1 sm:grid-cols-12">
                  <div className="relative h-44 bg-slate-100 sm:col-span-5 sm:h-auto">
                    <img
                      src={level.imagePath}
                      alt={`${locLevel.title}`}
                      referrerPolicy="no-referrer"
                      className={`h-full w-full object-cover ${
                        unlocked ? '' : 'grayscale opacity-75'
                      }`}
                    />
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-5 sm:col-span-7">
                    <div>
                      <p className="text-xs font-medium text-slate-500">
                        {t.roadmap.stageOf4(level.order, level.cefrBand, level.lessonCount)}
                      </p>
                      <h3 className="mt-1 font-display text-xl font-semibold text-slate-900">
                        {locLevel.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-slate-600">
                        {locLevel.description}
                      </p>

                      <div className="mt-4 space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-slate-700">
                            {t.roadmap.lessonsCompletedRow}
                          </span>
                          <span className="font-mono tabular-nums text-slate-900">
                            {completedCount} / {LESSONS_PER_LEVEL} ({pct}%)
                          </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full bg-blue-700 transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                      <div className="flex items-center gap-1.5 text-xs font-medium">
                        {passed ? (
                          <>
                            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                            <span className="text-emerald-700">
                              {t.roadmap.examPassed(bestScore ?? 0)}
                            </span>
                          </>
                        ) : unlocked ? (
                          <span className="text-slate-600">
                            {typeof bestScore === 'number'
                              ? t.roadmap.gateBest(bestScore, PASS_THRESHOLD)
                              : t.roadmap.gateRequired(PASS_THRESHOLD)}
                          </span>
                        ) : (
                          <>
                            <Lock className="h-3.5 w-3.5 text-slate-500" />
                            <span className="text-slate-500">
                              {t.roadmap.lockedUntilPrior}
                            </span>
                          </>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onOpenLevelCurriculum(level.id)}
                          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap"
                        >
                          {unlocked ? t.roadmap.exploreLessons : t.roadmap.preview}
                        </button>
                        <button
                          type="button"
                          disabled={!unlocked}
                          onClick={() => onOpenExam(level.id)}
                          className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap ${
                            unlocked
                              ? 'bg-blue-700 text-white hover:bg-blue-800'
                              : 'cursor-not-allowed bg-slate-200 text-slate-500'
                          }`}
                        >
                          {passed ? t.roadmap.retakeExam : t.roadmap.takeExam}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
