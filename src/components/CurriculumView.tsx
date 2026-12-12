import { CheckCircle2, Lock, Play, Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { getModulesForLevel } from '../data/curriculum';
import { useUiLanguageMeta } from '../context/UiLanguageContext';
import { LEVEL_LIST, LEVELS_META } from '../data/levelsMeta';
import { getNativeDisplayName, isEnglishLanguageName } from '../data/worldLanguages';
import type { Lesson, LevelId, UserProgress } from '../types/learning';
import {
  buildCurriculumBatchItems,
  fetchStaticContentPack,
  fetchTranslatedBatch,
  getBuiltinCurriculumPack,
  getCurriculumCacheKey,
  getFriendlyErrorMessage,
  readContentPackCache,
  writeContentPackCache,
} from '../utils/contentTranslator';
import {
  getLevelCompletedCount,
  getPreviousLevel,
  isLevelUnlocked,
  LESSONS_PER_LEVEL,
  PASS_THRESHOLD,
} from '../utils/progression';

interface CurriculumViewProps {
  selectedLevel: LevelId;
  progress: UserProgress;
  onSelectLevel: (level: LevelId) => void;
  onStartLesson: (lesson: Lesson) => void;
  onStartExam: (level: LevelId) => void;
}

export function CurriculumView({
  selectedLevel,
  progress,
  onSelectLevel,
  onStartLesson,
  onStartExam,
}: CurriculumViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedModule, setSelectedModule] = useState<number | 'all'>('all');
  const { strings: t, selectedCountry, selectedLanguageName } = useUiLanguageMeta();
  const [translatedMap, setTranslatedMap] = useState<Record<string, string>>({});
  const [isTranslating, setIsTranslating] = useState(false);
  const [translationError, setTranslationError] = useState<string | null>(null);
  const [retryNonce, setRetryNonce] = useState(0);

  const meta = LEVELS_META[selectedLevel];
  const locLevel = t.levels[selectedLevel];
  const unlocked = isLevelUnlocked(selectedLevel, progress);
  const prevLevel = getPreviousLevel(selectedLevel);
  const prevLoc = prevLevel ? t.levels[prevLevel] : null;
  const completedCount = getLevelCompletedCount(
    selectedLevel,
    progress.completedLessonIds
  );
  const modules = useMemo(() => getModulesForLevel(selectedLevel), [selectedLevel]);
  const isEnglish = isEnglishLanguageName(selectedLanguageName);
  const displayLang = getNativeDisplayName(selectedLanguageName);

  useEffect(() => {
    if (isEnglish) {
      setTranslatedMap({});
      setIsTranslating(false);
      return;
    }

    const cacheKey = getCurriculumCacheKey(selectedLanguageName, selectedLevel);
    const builtin = getBuiltinCurriculumPack(selectedLanguageName, selectedLevel);
    const cached = { ...readContentPackCache(cacheKey), ...builtin };
    const { priority, remaining } = buildCurriculumBatchItems(modules);

    setTranslatedMap(cached);

    const wantsRemaining =
      (typeof selectedModule === 'number' && selectedModule > 2) ||
      searchQuery.trim().length > 0;

    let cancelled = false;
    const controller = new AbortController();
    const merged: Record<string, string> = { ...cached };
    setTranslationError(null);

    const run = async () => {
      try {
        const staticBundle = await fetchStaticContentPack(
          selectedLanguageName,
          controller.signal
        );
        if (cancelled) return;
        const staticCur = staticBundle?.curriculum?.[selectedLevel];
        if (staticCur && Object.keys(staticCur).length > 0) {
          Object.assign(merged, staticCur);
          writeContentPackCache(cacheKey, merged);
          setTranslatedMap({ ...merged });
        }

        const missingPriority = Object.fromEntries(
          Object.entries(priority).filter(([k]) => !merged[k])
        );
        const missingRemaining = Object.fromEntries(
          Object.entries(remaining).filter(([k]) => !merged[k])
        );

        const neededCount =
          Object.keys(missingPriority).length +
          (wantsRemaining ? Object.keys(missingRemaining).length : 0);

        if (neededCount === 0) {
          setIsTranslating(false);
          return;
        }

        setIsTranslating(true);

        if (Object.keys(missingPriority).length > 0) {
          const priResp = await fetchTranslatedBatch({
            items: missingPriority,
            targetLanguageName: selectedLanguageName,
            countryName: selectedCountry,
            signal: controller.signal,
          });
          if (cancelled) return;
          Object.assign(merged, priResp);
          writeContentPackCache(cacheKey, merged);
          setTranslatedMap({ ...merged });
        }

        if (wantsRemaining && Object.keys(missingRemaining).length > 0 && !cancelled) {
          const remTarget =
            typeof selectedModule === 'number' && selectedModule > 2
              ? Object.fromEntries(
                  Object.entries(missingRemaining).filter(([k]) => {
                    const mod = modules.find((m) => m.moduleIndex === selectedModule);
                    return mod ? mod.lessons.some((l) => k.startsWith(`lesson:${l.id}:`)) : true;
                  })
                )
              : missingRemaining;

          if (Object.keys(remTarget).length > 0) {
            const remResp = await fetchTranslatedBatch({
              items: remTarget,
              targetLanguageName: selectedLanguageName,
              countryName: selectedCountry,
              signal: controller.signal,
            });
            if (cancelled) return;
            Object.assign(merged, remResp);
            writeContentPackCache(cacheKey, merged);
            setTranslatedMap({ ...merged });
          }
        }
      } catch (err) {
        if (!cancelled && !(err instanceof DOMException && err.name === 'AbortError')) {
          setTranslationError(getFriendlyErrorMessage(err, t.errors.highDemand, t));
        }
      } finally {
        if (!cancelled) {
          setIsTranslating(false);
        }
      }
    };

    void run();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [
    isEnglish,
    modules,
    selectedCountry,
    selectedLanguageName,
    selectedLevel,
    selectedModule,
    searchQuery,
    retryNonce,
  ]);

  const tr = (key: string, fallback: string): string => {
    if (isEnglish) return fallback;
    const val = translatedMap[key];
    return val && val.trim() ? val : fallback;
  };

  const filteredModules = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return modules
      .filter((m) => selectedModule === 'all' || m.moduleIndex === selectedModule)
      .map((m) => {
        const modTitleLoc = tr(`mod:${m.moduleIndex}:title`, m.moduleTitle).toLowerCase();
        const modGrammarLoc = tr(
          `mod:${m.moduleIndex}:grammar`,
          m.lessons[0]?.grammar.title ?? ''
        ).toLowerCase();
        return {
          ...m,
          lessons: m.lessons.filter((l) => {
            if (!q) return true;
            const titleLoc = tr(`lesson:${l.id}:title`, l.title).toLowerCase();
            const objLoc = tr(`lesson:${l.id}:objective`, l.objective).toLowerCase();
            return (
              l.title.toLowerCase().includes(q) ||
              l.objective.toLowerCase().includes(q) ||
              l.grammar.title.toLowerCase().includes(q) ||
              titleLoc.includes(q) ||
              objLoc.includes(q) ||
              modTitleLoc.includes(q) ||
              modGrammarLoc.includes(q) ||
              `lesson ${l.lessonNumber}`.includes(q)
            );
          }),
        };
      })
      .filter((m) => m.lessons.length > 0);
  }, [modules, searchQuery, selectedModule, translatedMap, isEnglish]);

  return (
    <div className="mx-auto max-w-[1200px] space-y-8 px-4 py-8 sm:px-6">
      {/* Level Segmented Tabs */}
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="font-display text-3xl font-semibold text-slate-900">
            {t.curriculum.heading}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {t.curriculum.subheading}
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Curriculum levels"
          className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1"
        >
          {LEVEL_LIST.map((lvl) => {
            const active = selectedLevel === lvl.id;
            const lvlUnlocked = isLevelUnlocked(lvl.id, progress);
            return (
              <button
                key={lvl.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => {
                  onSelectLevel(lvl.id);
                  setSelectedModule('all');
                  setSearchQuery('');
                }}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {!lvlUnlocked && <Lock className="h-3 w-3 text-slate-400" />}
                <span>{t.levels[lvl.id].shortLabel}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Level Summary & Gate Banner */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="space-y-2">
            <p className="text-xs font-medium text-slate-500">
              {t.curriculum.stageLine(meta.order, meta.cefrBand, LESSONS_PER_LEVEL, completedCount)}{' '}
              {t.curriculum.completedSuffix}
            </p>
            <h2 className="font-display text-2xl font-semibold text-slate-900">
              {locLevel.title}
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-slate-600">
              {locLevel.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {unlocked ? (
              <button
                type="button"
                onClick={() => onStartExam(selectedLevel)}
                className="inline-flex min-h-[40px] items-center justify-center rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 whitespace-nowrap"
              >
                {t.curriculum.takeLevelExam(locLevel.shortLabel, PASS_THRESHOLD)}
              </button>
            ) : (
              prevLevel &&
              prevLoc && (
                <button
                  type="button"
                  onClick={() => onStartExam(prevLevel)}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-amber-700 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-800 whitespace-nowrap"
                >
                  <Lock className="h-3.5 w-3.5" />
                  {t.curriculum.passPriorToUnlock(prevLoc.shortLabel, PASS_THRESHOLD)}
                </button>
              )
            )}
          </div>
        </div>

        {!unlocked && prevLoc && (
          <div className="mt-5 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
            <strong>{t.curriculum.stageLockedTitle}</strong>{' '}
            {t.curriculum.stageLockedBody(locLevel.shortLabel, PASS_THRESHOLD, prevLoc.shortLabel)}
          </div>
        )}
      </section>

      {isTranslating && (
        <div
          data-testid="curriculum-translating-notice"
          className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-2 text-xs font-medium text-blue-800"
        >
          {t.curriculum.translatingModules(displayLang)}
        </div>
      )}

      {translationError && !isTranslating && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-900">
          <span>{translationError}</span>
          <button
            type="button"
            onClick={() => setRetryNonce((n) => n + 1)}
            className="rounded-md border border-amber-300 bg-white px-2.5 py-1 font-semibold text-amber-900 hover:bg-amber-100"
          >
            {t.errors.retryBtn}
          </button>
        </div>
      )}

      {/* Search & Module Filter */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full flex-1 sm:max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <label htmlFor="lesson-search" className="sr-only">
            {t.curriculum.searchPlaceholder(locLevel.shortLabel)}
          </label>
          <input
            id="lesson-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.curriculum.searchPlaceholder(locLevel.shortLabel)}
            className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none"
          />
        </div>

        <div className="flex w-full min-w-0 items-center gap-2 sm:w-auto sm:max-w-sm">
          <label htmlFor="module-filter" className="shrink-0 text-xs font-medium text-slate-600">
            {t.curriculum.moduleLabel}
          </label>
          <select
            id="module-filter"
            value={selectedModule}
            onChange={(e) =>
              setSelectedModule(
                e.target.value === 'all' ? 'all' : Number(e.target.value)
              )
            }
            className="min-w-0 flex-1 max-w-full truncate rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-800 sm:flex-initial"
          >
            <option value="all">{t.curriculum.allModulesOption}</option>
            {modules.map((m) => (
              <option key={m.moduleIndex} value={m.moduleIndex}>
                {t.curriculum.moduleOption(
                  m.moduleIndex,
                  tr(`mod:${m.moduleIndex}:title`, m.moduleTitle)
                )}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Modules & Lessons List */}
      {filteredModules.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
          <p className="text-sm font-medium text-slate-700">
            {t.curriculum.noMatches(searchQuery)}
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedModule('all');
            }}
            className="mt-3 text-xs font-semibold text-blue-700 underline underline-offset-2"
          >
            {t.curriculum.resetFilters}
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          {filteredModules.map((group) => {
            const doneInModule = group.lessons.filter((l) =>
              progress.completedLessonIds.includes(l.id)
            ).length;
            const modTitle = tr(`mod:${group.moduleIndex}:title`, group.moduleTitle);
            const modGrammar = tr(
              `mod:${group.moduleIndex}:grammar`,
              group.lessons[0]?.grammar.title ?? ''
            );
            return (
              <section
                key={group.moduleIndex}
                aria-labelledby={`mod-${selectedLevel}-${group.moduleIndex}`}
                className="rounded-xl border border-slate-200 bg-white"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-4">
                  <div>
                    <p className="text-xs font-medium text-slate-500">
                      {t.curriculum.moduleOf10(group.moduleIndex, modGrammar)}
                    </p>
                    <h3
                      id={`mod-${selectedLevel}-${group.moduleIndex}`}
                      className="mt-0.5 font-display text-lg font-semibold text-slate-900"
                    >
                      {modTitle}
                    </h3>
                  </div>
                  <p className="font-mono text-xs tabular-nums text-slate-600">
                    {t.curriculum.moduleCompletedCount(doneInModule, group.lessons.length)}
                  </p>
                </div>

                <div className="divide-y divide-slate-100">
                  {group.lessons.map((lesson) => {
                    const isDone = progress.completedLessonIds.includes(lesson.id);
                    const lessonTitle = tr(`lesson:${lesson.id}:title`, lesson.title);
                    const lessonObjective = tr(
                      `lesson:${lesson.id}:objective`,
                      lesson.objective
                    );
                    return (
                      <div
                        key={lesson.id}
                        className="flex flex-col justify-between gap-3 px-5 py-3.5 sm:flex-row sm:items-center"
                      >
                        <div className="min-w-0 space-y-1">
                          <div className="flex items-center gap-2 text-xs text-slate-500">
                            <span className="font-mono font-medium tabular-nums text-slate-700">
                              {t.curriculum.lessonNumberLabel(lesson.lessonNumber)}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">
                              {t.curriculum.minLabel(lesson.durationMinutes)}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">
                              +{lesson.xpReward} XP
                            </span>
                            {isDone && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                                  <CheckCircle2 className="h-3.5 w-3.5" />
                                  {t.curriculum.completedBadge}
                                </span>
                              </>
                            )}
                          </div>
                          <h4 className="text-sm font-semibold text-slate-900">
                            {lessonTitle}
                          </h4>
                          <p className="text-xs text-slate-600">{lessonObjective}</p>
                        </div>

                        <div className="shrink-0">
                          <button
                            type="button"
                            disabled={!unlocked}
                            onClick={() => onStartLesson(lesson)}
                            aria-label={
                              unlocked
                                ? `${isDone ? t.curriculum.reviewLesson : t.curriculum.startLesson}: ${lessonTitle}`
                                : `${t.curriculum.locked}: ${lessonTitle}`
                            }
                            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold whitespace-nowrap ${
                              !unlocked
                                ? 'cursor-not-allowed bg-slate-100 text-slate-400'
                                : isDone
                                  ? 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
                                  : 'bg-blue-700 text-white hover:bg-blue-800'
                            }`}
                          >
                            {unlocked ? (
                              <>
                                <Play className="h-3.5 w-3.5" />
                                {isDone ? t.curriculum.reviewLesson : t.curriculum.startLesson}
                              </>
                            ) : (
                              <>
                                <Lock className="h-3.5 w-3.5" />
                                {t.curriculum.locked}
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
