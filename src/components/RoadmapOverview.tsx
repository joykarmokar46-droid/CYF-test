import {
  ArrowRight,
  Award,
  CheckCircle2,
  Globe2,
  Lock,
  Mic,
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
  const completedPct = Math.min(100, Math.round((completedTotal / TOTAL_LESSONS) * 100));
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
    <div className="space-y-14 pb-20">
      {/* Executive Hero Split */}
      <section className="border-b border-slate-200/90 bg-white">
        <div className="mx-auto grid max-w-[1200px] grid-cols-1 items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:gap-14 lg:py-16">
          <div className="flex flex-col justify-center lg:col-span-7">
            <p
              data-testid="mother-language-welcome"
              className="inline-flex items-center gap-2.5 text-xs font-semibold tracking-wider text-blue-700 uppercase"
            >
              <span className="h-0.5 w-5 shrink-0 bg-blue-700" aria-hidden="true" />
              <span>
                {t.roadmap.eyebrow} · {progress.selectedCountry} ({langDisplay})
              </span>
            </p>

            <h1 className="mt-4 font-display text-4xl font-semibold leading-[1.12] tracking-[-0.02em] text-slate-900 sm:text-[46px] [text-wrap:balance]">
              {t.roadmap.heroTitle}
            </h1>

            <p className="mt-4 max-w-xl text-base leading-[1.68] text-slate-600">
              {t.roadmap.heroBody}
            </p>

            {hasSavedProgress && (
              <p
                data-testid="saved-progress-summary"
                className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-emerald-800"
              >
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                <span>
                  {t.roadmap.lessonsDoneLabel}: {completedTotal} · {progress.xp} XP ·{' '}
                  {t.levels[resumeTarget.levelId].shortLabel} ({resumeTarget.lessonId})
                </span>
              </p>
            )}

            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={onContinueLearning}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-blue-700 px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-800 whitespace-nowrap"
              >
                {t.roadmap.resumeLesson}
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onOpenSpeakingLab}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:border-slate-400 hover:bg-slate-50 whitespace-nowrap"
              >
                <Mic className="h-4 w-4 text-blue-700" />
                {t.roadmap.liveStudio}
              </button>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-slate-200/80 pt-5 text-xs text-slate-600">
              <div className="flex items-center gap-1.5">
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
                      className="rounded-md border border-slate-300 px-2.5 py-1 text-xs text-slate-900 focus:border-blue-700 focus:outline-none"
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
                  <div className="flex items-center gap-1.5">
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
              </div>

              <span className="sm:border-l sm:border-slate-200 sm:pl-4">
                {t.roadmap.passedGates}{' '}
                <strong className="font-mono font-semibold tabular-nums text-slate-900">
                  {progress.passedExams.length}/4
                </strong>
              </span>

              <div className="inline-flex items-center gap-1.5 sm:border-l sm:border-slate-200 sm:pl-4">
                <span className="text-slate-500">{t.roadmap.interfaceLangLabel}</span>
                <button
                  type="button"
                  data-testid="open-world-language-picker"
                  onClick={onOpenLanguagePicker}
                  className="inline-flex items-center gap-1.5 font-semibold text-slate-900 underline decoration-slate-300 underline-offset-4 transition-colors hover:text-blue-700 hover:decoration-blue-600"
                >
                  <Globe2 className="h-3.5 w-3.5 shrink-0 text-blue-700" />
                  <span>
                    {progress.selectedCountry} · {langDisplay}
                  </span>
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-sm lg:aspect-[5/4] lg:min-h-[370px]">
              <img
                src="./src/assets/images/hero_cyf_academy_1796665175359.jpg"
                alt={t.roadmap.heroPhotoAlt}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-center"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-950/40 to-transparent p-6 text-white">
                <p className="text-[11px] font-semibold tracking-wider text-slate-200 uppercase">
                  {t.roadmap.heroPhotoCaptionEyebrow}
                </p>
                <p className="mt-1.5 font-display text-base font-semibold leading-snug text-white">
                  {t.roadmap.heroPhotoCaptionTitle}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Daily Growth & Progress Tracker */}
      <section
        aria-labelledby="daily-growth-heading"
        className="mx-auto max-w-[1200px] px-4 sm:px-6"
      >
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-slate-200/80 pb-5">
          <div>
            <h2
              id="daily-growth-heading"
              className="font-display text-2xl font-semibold tracking-tight text-slate-900 sm:text-[28px]"
            >
              {t.roadmap.trackerHeading}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {t.roadmap.trackerSub}
            </p>
          </div>

          <div className="flex items-center gap-2.5 text-xs text-slate-600">
            <label htmlFor="daily-goal-select" className="font-semibold text-slate-700">
              {t.roadmap.dailyGoal}
            </label>
            <select
              id="daily-goal-select"
              value={progress.dailyGoalMinutes}
              onChange={(e) => onUpdateDailyGoal(Number(e.target.value))}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-mono text-xs font-semibold text-slate-900 focus:border-blue-700 focus:outline-none"
            >
              <option value={10}>{t.roadmap.minPerDay(10)}</option>
              <option value={20}>{t.roadmap.minPerDay(20)}</option>
              <option value={30}>{t.roadmap.minPerDay(30)}</option>
              <option value={45}>{t.roadmap.minPerDay(45)}</option>
            </select>
          </div>
        </div>

        {/* 4-column KPI Strip */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 transition-colors hover:border-slate-300">
            <div>
              <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                {t.roadmap.streakLabel}
              </p>
              <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">
                <span className="font-mono tabular-nums">{streak}</span>{' '}
                {streak === 1 ? t.roadmap.daySingular : t.roadmap.dayPlural}
              </p>
            </div>
            <p className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-600">
              {streak > 0 ? t.roadmap.streakActiveHint : t.roadmap.streakIdleHint}
            </p>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 transition-colors hover:border-slate-300">
            <div>
              <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                {t.roadmap.xpLabel}
              </p>
              <p className="mt-3 font-mono text-3xl font-semibold tracking-tight tabular-nums text-blue-700">
                {progress.xp.toLocaleString()} XP
              </p>
            </div>
            <p className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-600">
              {t.roadmap.xpSub}
            </p>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 transition-colors hover:border-slate-300">
            <div>
              <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                {t.roadmap.lessonsDoneLabel}
              </p>
              <p className="mt-3 font-mono text-3xl font-semibold tracking-tight tabular-nums text-slate-900">
                {completedTotal}{' '}
                <span className="text-base font-normal text-slate-500">
                  / {TOTAL_LESSONS}
                </span>
              </p>
            </div>
            <div className="mt-4 border-t border-slate-100 pt-3.5">
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-blue-700 transition-all"
                  style={{ width: `${completedPct}%` }}
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 transition-colors hover:border-slate-300">
            <div>
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                  {t.roadmap.todayGoalLabel}
                </p>
                <Target className="h-4 w-4 text-emerald-700" />
              </div>
              <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">
                <span className="font-mono tabular-nums">
                  {todayStats?.minutesStudied ?? 0}
                </span>{' '}
                <span className="text-base font-normal text-slate-500">
                  / <span className="font-mono tabular-nums">{progress.dailyGoalMinutes}</span>{' '}
                  {t.roadmap.minUnit}
                </span>
              </p>
            </div>
            <div className="mt-4 border-t border-slate-100 pt-3.5">
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-emerald-600 transition-all"
                  style={{ width: `${dailyGoalPct}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* 7-Day Activity Chart */}
        <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                {t.roadmap.activityTitle}
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                {t.roadmap.activitySub}
              </p>
            </div>
            <p className="font-mono text-xs font-medium tabular-nums text-slate-600">
              {t.roadmap.targetPrefix} {t.roadmap.minPerDay(progress.dailyGoalMinutes)}
            </p>
          </div>

          <div className="grid grid-cols-7 items-end gap-3 pt-5" data-testid="weekly-activity-chart">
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
                  <div className="flex h-28 w-full max-w-[46px] items-end rounded-lg bg-slate-100/90 p-1">
                    <div
                      className={`w-full rounded-md transition-all ${
                        day.minutesStudied === 0
                          ? 'bg-slate-200'
                          : metGoal
                            ? 'bg-emerald-600'
                            : 'bg-blue-700'
                      }`}
                      style={{ height: `${heightPct}%` }}
                      title={`${day.date}: ${day.minutesStudied} ${t.roadmap.minUnit}, ${day.xpEarned} XP`}
                    />
                  </div>
                  <span className="text-xs font-semibold text-slate-700">{label}</span>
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
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-slate-200/80 pb-5">
          <div>
            <h2
              id="journey-stages-heading"
              className="font-display text-2xl font-semibold tracking-tight text-slate-900 sm:text-[28px]"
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
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-800"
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
                className={`group flex flex-col overflow-hidden rounded-2xl border bg-white transition-colors ${
                  unlocked
                    ? 'border-slate-200 hover:border-slate-300'
                    : 'border-slate-200/80 bg-slate-50/70'
                }`}
              >
                <div className="grid flex-1 grid-cols-1 sm:grid-cols-12">
                  <div className="relative h-48 overflow-hidden bg-slate-100 sm:col-span-5 sm:h-auto sm:min-h-[250px]">
                    <img
                      src={level.imagePath}
                      alt={locLevel.title}
                      referrerPolicy="no-referrer"
                      className={`h-full w-full object-cover transition-transform duration-500 ${
                        unlocked ? 'group-hover:scale-[1.03]' : 'grayscale opacity-75'
                      }`}
                    />
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-6 sm:col-span-7">
                    <div>
                      <p
                        className={`text-[11px] font-semibold tracking-wider uppercase ${
                          unlocked ? 'text-blue-700' : 'text-slate-500'
                        }`}
                      >
                        {t.roadmap.stageOf4(level.order, level.cefrBand, level.lessonCount)}
                      </p>
                      <h3 className="mt-1.5 font-display text-xl font-semibold tracking-tight text-slate-900">
                        {locLevel.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-slate-600">
                        {locLevel.description}
                      </p>

                      <div className="mt-5 space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-slate-700">
                            {t.roadmap.lessonsCompletedRow}
                          </span>
                          <span className="font-mono font-semibold tabular-nums text-slate-900">
                            {completedCount} / {LESSONS_PER_LEVEL} ({pct}%)
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-blue-700 transition-all"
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
                            <span className="font-semibold text-emerald-700">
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
                          className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition-colors hover:border-slate-400 hover:bg-slate-50 whitespace-nowrap"
                        >
                          {unlocked ? t.roadmap.exploreLessons : t.roadmap.preview}
                        </button>
                        <button
                          type="button"
                          disabled={!unlocked}
                          onClick={() => onOpenExam(level.id)}
                          className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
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

