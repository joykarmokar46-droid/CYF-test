import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Layers,
  RotateCw,
  Search,
  Shuffle,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { useUiLanguageMeta } from '../context/UiLanguageContext';
import { getLessonById, getModulesForLevel } from '../data/curriculum';
import { LEVEL_LIST } from '../data/levelsMeta';
import {
  buildVocabularyQuiz,
  filterVocabularyEntries,
  getDistinctPartsOfSpeech,
  getVocabularyForLevel,
  type VocabularyFilterStatus,
} from '../data/vocabularyCatalog';
import { isBengaliLanguageName } from '../data/worldLanguages';
import type { Lesson, LevelId, UserProgress } from '../types/learning';
import { playPronunciationAudio } from '../utils/audioClient';
import {
  BengaliDictionaryPanel,
  ClickableEnglishText,
  useBengaliWordLookup,
} from './BengaliWordLookup';

interface VocabularyHubProps {
  initialLevel?: LevelId;
  progress: UserProgress;
  onToggleMastered: (word: string) => void;
  onCompleteQuiz: (correctWords: string[], correctCount: number) => void;
  onOpenLesson: (lesson: Lesson) => void;
}

type VocabTab = 'browse' | 'flashcards' | 'quiz';

const PAGE_SIZE = 24;

export function VocabularyHub({
  initialLevel = 'beginner',
  progress,
  onToggleMastered,
  onCompleteQuiz,
  onOpenLesson,
}: VocabularyHubProps) {
  const [activeTab, setActiveTab] = useState<VocabTab>('browse');
  const [selectedLevel, setSelectedLevel] = useState<LevelId | 'all'>(initialLevel);
  const [searchQuery, setSearchQuery] = useState('');
  const [moduleFilter, setModuleFilter] = useState<number | 'all'>('all');
  const [posFilter, setPosFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<VocabularyFilterStatus>('all');
  const [page, setPage] = useState(1);

  // Flashcard state
  const [cardIndex, setCardIndex] = useState(0);
  const [cardFlipped, setCardFlipped] = useState(false);
  const [shuffleSeed, setShuffleSeed] = useState(0);

  // Quiz state
  const [quizAttempt, setQuizAttempt] = useState(1);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const { strings: t, selectedCountry, selectedLanguageName } = useUiLanguageMeta();
  const isBengali = isBengaliLanguageName(selectedLanguageName);

  const { lookupResult, loading: lookupLoading, lookupError, lookup, clearLookup } =
    useBengaliWordLookup(selectedLanguageName, selectedCountry);

  const levelEntries = useMemo(
    () => getVocabularyForLevel(selectedLevel),
    [selectedLevel]
  );

  const allEntries = useMemo(() => getVocabularyForLevel('all'), []);

  const masteredSet = useMemo(
    () => new Set((progress.masteredVocabularyWords ?? []).map((w) => w.trim().toLowerCase())),
    [progress.masteredVocabularyWords]
  );

  const levelModules = useMemo(
    () => (selectedLevel === 'all' ? [] : getModulesForLevel(selectedLevel)),
    [selectedLevel]
  );

  const distinctPos = useMemo(
    () => getDistinctPartsOfSpeech(levelEntries),
    [levelEntries]
  );

  const filteredEntries = useMemo(
    () =>
      filterVocabularyEntries(levelEntries, {
        query: searchQuery,
        partOfSpeech: posFilter,
        moduleIndex: selectedLevel === 'all' ? 'all' : moduleFilter,
        status: statusFilter,
        masteredWords: progress.masteredVocabularyWords,
      }),
    [
      levelEntries,
      searchQuery,
      posFilter,
      selectedLevel,
      moduleFilter,
      statusFilter,
      progress.masteredVocabularyWords,
    ]
  );

  const totalPages = Math.max(1, Math.ceil(filteredEntries.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const visibleEntries = filteredEntries.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const flashcardDeck = useMemo(() => {
    const base = filteredEntries.length > 0 ? filteredEntries : levelEntries;
    if (shuffleSeed === 0) return base;
    const copy = [...base];
    let s = shuffleSeed * 2654435761;
    for (let i = copy.length - 1; i > 0; i -= 1) {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      const j = s % (i + 1);
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }, [filteredEntries, levelEntries, shuffleSeed]);

  const safeCardIndex =
    flashcardDeck.length > 0 ? Math.min(cardIndex, flashcardDeck.length - 1) : 0;
  const activeCard = flashcardDeck[safeCardIndex] ?? null;

  const quizQuestions = useMemo(
    () => buildVocabularyQuiz(selectedLevel, quizAttempt, 10),
    [selectedLevel, quizAttempt]
  );

  const quizStats = useMemo(() => {
    let answered = 0;
    let correct = 0;
    const correctWords: string[] = [];
    for (const q of quizQuestions) {
      const sel = quizAnswers[q.id];
      if (typeof sel === 'number') {
        answered += 1;
        if (sel === q.correctIndex) {
          correct += 1;
          correctWords.push(q.word);
        }
      }
    }
    const pct =
      quizQuestions.length > 0 ? Math.round((correct / quizQuestions.length) * 100) : 0;
    return { answered, correct, total: quizQuestions.length, pct, correctWords };
  }, [quizQuestions, quizAnswers]);

  const masteredTotalCount = useMemo(() => {
    const uniqueNormalized = new Set(allEntries.map((e) => e.normalizedWord));
    let count = 0;
    for (const word of masteredSet) {
      if (uniqueNormalized.has(word)) count += 1;
    }
    return count;
  }, [allEntries, masteredSet]);

  const levelMasteredCount = useMemo(
    () => levelEntries.filter((e) => masteredSet.has(e.normalizedWord)).length,
    [levelEntries, masteredSet]
  );

  const masteryPct =
    levelEntries.length > 0
      ? Math.round((levelMasteredCount / levelEntries.length) * 100)
      : 0;

  const handleSelectLevel = (lvl: LevelId | 'all') => {
    setSelectedLevel(lvl);
    setModuleFilter('all');
    setPosFilter('all');
    setPage(1);
    setCardIndex(0);
    setCardFlipped(false);
    setQuizAnswers({});
    setQuizSubmitted(false);
  };

  const resetFilters = () => {
    setSearchQuery('');
    setModuleFilter('all');
    setPosFilter('all');
    setStatusFilter('all');
    setPage(1);
    setCardIndex(0);
  };

  const handleQuizSubmit = () => {
    setQuizSubmitted(true);
    onCompleteQuiz(quizStats.correctWords, quizStats.correct);
  };

  const handleStartNewQuiz = () => {
    setQuizAttempt((prev) => prev + 1);
    setQuizAnswers({});
    setQuizSubmitted(false);
  };

  return (
    <div className="mx-auto max-w-[1200px] space-y-8 px-4 py-10 sm:px-6">
      {/* Header */}
      <header className="flex flex-col gap-5 border-b border-slate-200 pb-6 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-semibold tracking-wide text-blue-700">
            {t.vocabulary.eyebrow}
          </p>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-slate-900">
            {t.vocabulary.title}
          </h1>
          <p className="text-sm leading-relaxed text-slate-600">{t.vocabulary.subtitle}</p>
        </div>

        <div
          role="tablist"
          aria-label={t.vocabulary.title}
          className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 self-start md:self-auto"
        >
          {(
            [
              { id: 'browse', label: t.vocabulary.tabBrowse, Icon: BookOpen },
              { id: 'flashcards', label: t.vocabulary.tabFlashcards, Icon: Layers },
              { id: 'quiz', label: t.vocabulary.tabQuiz, Icon: Sparkles },
            ] as const
          ).map(({ id, label, Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                data-testid={`vocab-tab-${id}`}
                onClick={() => setActiveTab(id)}
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-blue-700 text-white'
                    : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </button>
            );
          })}
        </div>
      </header>

      {/* KPI Summary Strip */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">{t.vocabulary.totalWordsLabel}</p>
          <p
            data-testid="vocab-total-count"
            className="mt-2 font-mono text-2xl font-semibold tabular-nums text-slate-900"
          >
            {filteredEntries.length}
            <span className="text-sm font-normal text-slate-500">
              {' '}
              / {levelEntries.length}
            </span>
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">{t.vocabulary.masteredCountLabel}</p>
          <p
            data-testid="vocab-mastered-count"
            className="mt-2 font-mono text-2xl font-semibold tabular-nums text-emerald-700"
          >
            {levelMasteredCount}
            <span className="text-sm font-normal text-slate-500">
              {' '}
              ({masteredTotalCount} {t.vocabulary.allLevels.toLowerCase()})
            </span>
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-500">
              {t.vocabulary.completionRateLabel}
            </p>
            <span className="font-mono text-xs font-semibold tabular-nums text-blue-700">
              {masteryPct}%
            </span>
          </div>
          <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full bg-blue-700 transition-all"
              style={{ width: `${masteryPct}%` }}
            />
          </div>
        </div>
      </section>

      {/* Level Switcher + Mother Language Lookup */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-testid="vocab-level-all"
            onClick={() => handleSelectLevel('all')}
            className={`min-h-[40px] rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              selectedLevel === 'all'
                ? 'border-blue-700 bg-blue-700 text-white'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            {t.vocabulary.allLevels} ({allEntries.length})
          </button>
          {LEVEL_LIST.map((lvl) => {
            const active = selectedLevel === lvl.id;
            const count = getVocabularyForLevel(lvl.id).length;
            return (
              <button
                key={lvl.id}
                type="button"
                data-testid={`vocab-level-${lvl.id}`}
                onClick={() => handleSelectLevel(lvl.id)}
                className={`min-h-[40px] rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'border-blue-700 bg-blue-700 text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {t.levels[lvl.id].shortLabel} ({count})
              </button>
            );
          })}
        </div>

        <BengaliDictionaryPanel
          targetLanguageName={selectedLanguageName}
          lookupResult={lookupResult}
          loading={lookupLoading}
          lookupError={lookupError}
          onSearch={(q) => void lookup(q)}
          onClear={clearLookup}
        />
      </section>

      {/* BROWSE TAB */}
      {activeTab === 'browse' && (
        <section className="space-y-6">
          {/* Search & Filters */}
          <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-12">
            <div className="relative lg:col-span-5">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <label htmlFor="vocab-search-input" className="sr-only">
                {t.vocabulary.searchPlaceholder}
              </label>
              <input
                id="vocab-search-input"
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(1);
                }}
                placeholder={t.vocabulary.searchPlaceholder}
                className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none"
              />
            </div>

            {selectedLevel !== 'all' && (
              <div className="lg:col-span-3">
                <label htmlFor="vocab-module-filter" className="sr-only">
                  {t.curriculum.moduleLabel}
                </label>
                <select
                  id="vocab-module-filter"
                  value={moduleFilter}
                  onChange={(e) => {
                    const val = e.target.value;
                    setModuleFilter(val === 'all' ? 'all' : Number(val));
                    setPage(1);
                  }}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:border-blue-700 focus:outline-none"
                >
                  <option value="all">{t.vocabulary.allModules}</option>
                  {levelModules.map((mod) => (
                    <option key={mod.moduleIndex} value={mod.moduleIndex}>
                      {t.curriculum.moduleOption(mod.moduleIndex, mod.moduleTitle)}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className={selectedLevel === 'all' ? 'lg:col-span-4' : 'lg:col-span-2'}>
              <label htmlFor="vocab-pos-filter" className="sr-only">
                {t.vocabulary.allPos}
              </label>
              <select
                id="vocab-pos-filter"
                value={posFilter}
                onChange={(e) => {
                  setPosFilter(e.target.value);
                  setPage(1);
                }}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:border-blue-700 focus:outline-none"
              >
                <option value="all">{t.vocabulary.allPos}</option>
                {distinctPos.map((pos) => (
                  <option key={pos} value={pos}>
                    {pos}
                  </option>
                ))}
              </select>
            </div>

            <div className={selectedLevel === 'all' ? 'lg:col-span-3' : 'lg:col-span-2'}>
              <label htmlFor="vocab-status-filter" className="sr-only">
                {t.vocabulary.statusAll}
              </label>
              <select
                id="vocab-status-filter"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value as VocabularyFilterStatus);
                  setPage(1);
                }}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:border-blue-700 focus:outline-none"
              >
                <option value="all">{t.vocabulary.statusAll}</option>
                <option value="to-study">{t.vocabulary.statusToStudy}</option>
                <option value="mastered">{t.vocabulary.statusMastered}</option>
              </select>
            </div>
          </div>

          {visibleEntries.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-10 text-center space-y-3">
              <p className="text-sm text-slate-600">
                {t.vocabulary.noMatches(searchQuery || posFilter)}
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
              >
                {t.vocabulary.resetFilters}
              </button>
            </div>
          ) : (
            <>
              <div
                data-testid="vocab-word-grid"
                className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"
              >
                {visibleEntries.map((entry) => {
                  const mastered = masteredSet.has(entry.normalizedWord);
                  const levelShort = t.levels[entry.levelId].shortLabel;
                  return (
                    <article
                      key={entry.id}
                      data-testid={`vocab-card-${entry.normalizedWord}`}
                      className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300"
                    >
                      <div className="space-y-3">
                        {/* Unboxed Metadata Line */}
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                          <span>
                            {levelShort} · {entry.partOfSpeech} ·{' '}
                            <span className="font-mono" dir="ltr">
                              {entry.ipa}
                            </span>
                          </span>
                          {mastered && (
                            <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              {t.vocabulary.masteredBadge}
                            </span>
                          )}
                        </div>

                        {/* Primary Word + Listen Button */}
                        <div className="flex items-start justify-between gap-3">
                          <h2
                            dir="ltr"
                            className="font-display text-xl font-semibold tracking-tight text-slate-900"
                          >
                            {entry.word}
                          </h2>
                          <button
                            type="button"
                            onClick={() => playPronunciationAudio(entry.word)}
                            aria-label={`${t.vocabulary.listenWord}: ${entry.word}`}
                            className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-semibold text-slate-700 hover:border-blue-600 hover:bg-blue-50 hover:text-blue-700 whitespace-nowrap"
                          >
                            <Volume2 className="h-3.5 w-3.5 text-blue-700" />
                            {t.lesson.listen}
                          </button>
                        </div>

                        {/* Meaning */}
                        <p className="text-sm leading-relaxed text-slate-700">
                          {entry.meaning}
                        </p>

                        {isBengali && entry.bengaliMeaning && (
                          <p className="text-xs font-semibold text-emerald-800">
                            {t.lesson.dictMeaningPrefix}: {entry.bengaliMeaning}
                          </p>
                        )}

                        {/* Context Example */}
                        <div className="border-t border-slate-100 pt-3">
                          <p className="text-xs leading-relaxed text-slate-600">
                            <ClickableEnglishText
                              text={entry.example}
                              enabled
                              onLookupWord={(w, ctx) => void lookup(w, ctx)}
                            />
                          </p>
                          <div className="mt-2 flex flex-wrap items-center gap-3 text-xs">
                            <button
                              type="button"
                              onClick={() => playPronunciationAudio(entry.example)}
                              className="inline-flex items-center gap-1 font-medium text-slate-600 hover:text-blue-700"
                            >
                              <Volume2 className="h-3.5 w-3.5" />
                              {t.vocabulary.listenExample}
                            </button>
                            <button
                              type="button"
                              onClick={() => void lookup(entry.word, entry.example)}
                              className="font-medium text-blue-700 hover:text-blue-800 underline underline-offset-2"
                            >
                              {t.vocabulary.lookUpMeaning}
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Card Footer Actions */}
                      <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                        <button
                          type="button"
                          data-testid={`vocab-master-btn-${entry.normalizedWord}`}
                          onClick={() => onToggleMastered(entry.word)}
                          className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                            mastered
                              ? 'border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                              : 'border border-slate-300 bg-white text-slate-800 hover:border-blue-600 hover:text-blue-700'
                          }`}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          {mastered ? t.vocabulary.masteredBadge : t.vocabulary.markMastered}
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            const lesson = getLessonById(entry.lessonId);
                            if (lesson) onOpenLesson(lesson);
                          }}
                          className="inline-flex min-h-[36px] items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-800 whitespace-nowrap"
                        >
                          <span>
                            {t.curriculum.lessonNumberLabel(entry.lessonNumber)}
                          </span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between border-t border-slate-200 pt-4">
                  <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-40"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    {t.lesson.prev}
                  </button>
                  <span className="font-mono text-xs font-semibold tabular-nums text-slate-600">
                    {safePage} / {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-40"
                  >
                    {t.lesson.next}
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      )}

      {/* FLASHCARDS TAB */}
      {activeTab === 'flashcards' && (
        <section className="mx-auto max-w-2xl space-y-5">
          {!activeCard ? (
            <div className="rounded-xl border border-slate-200 bg-white p-10 text-center space-y-3">
              <p className="text-sm text-slate-600">{t.vocabulary.deckEmpty}</p>
              <button
                type="button"
                onClick={resetFilters}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
              >
                {t.vocabulary.resetFilters}
              </button>
            </div>
          ) : (
            <div
              data-testid="vocab-flashcard-stage"
              className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div className="space-y-0.5">
                  <p className="font-mono text-xs font-semibold tabular-nums text-blue-700">
                    {t.vocabulary.cardProgress(safeCardIndex + 1, flashcardDeck.length)}
                  </p>
                  <p className="text-xs text-slate-500">
                    {t.levels[activeCard.levelId].shortLabel} · {activeCard.partOfSpeech} ·{' '}
                    {activeCard.moduleTitle}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setShuffleSeed((s) => s + 1);
                    setCardIndex(0);
                    setCardFlipped(false);
                  }}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap"
                >
                  <Shuffle className="h-3.5 w-3.5 text-blue-700" />
                  {t.vocabulary.shuffleDeck}
                </button>
              </div>

              <div className="min-h-[200px] flex flex-col items-center justify-center text-center space-y-4 py-4">
                <h2
                  dir="ltr"
                  data-testid="flashcard-word"
                  className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900"
                >
                  {activeCard.word}
                </h2>
                <p dir="ltr" className="font-mono text-sm text-slate-500">
                  {activeCard.ipa}
                </p>

                <div className="flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => playPronunciationAudio(activeCard.word)}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap"
                  >
                    <Volume2 className="h-4 w-4 text-blue-700" />
                    {t.vocabulary.listenWord}
                  </button>
                  <button
                    type="button"
                    data-testid="flashcard-flip-btn"
                    onClick={() => setCardFlipped((f) => !f)}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 whitespace-nowrap"
                  >
                    <RotateCw className="h-4 w-4" />
                    {cardFlipped
                      ? t.vocabulary.flipHideMeaning
                      : t.vocabulary.flipShowMeaning}
                  </button>
                </div>

                {cardFlipped && (
                  <div
                    data-testid="flashcard-back"
                    className="mt-4 w-full space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-5 text-left"
                  >
                    <p className="text-base font-medium text-slate-900">
                      {activeCard.meaning}
                    </p>
                    {isBengali && activeCard.bengaliMeaning && (
                      <p className="text-sm font-semibold text-emerald-800">
                        {t.lesson.dictMeaningPrefix}: {activeCard.bengaliMeaning}
                      </p>
                    )}
                    <p className="text-sm text-slate-600" dir="ltr">
                      “{activeCard.example}”
                    </p>
                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => playPronunciationAudio(activeCard.example)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 hover:text-blue-700"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                        {t.vocabulary.listenExample}
                      </button>
                      <button
                        type="button"
                        onClick={() => void lookup(activeCard.word, activeCard.example)}
                        className="text-xs font-semibold text-blue-700 underline underline-offset-2 hover:text-blue-800"
                      >
                        {t.vocabulary.lookUpMeaning}
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  data-testid="flashcard-prev-btn"
                  disabled={safeCardIndex <= 0}
                  onClick={() => {
                    setCardIndex((i) => Math.max(0, i - 1));
                    setCardFlipped(false);
                  }}
                  className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-40 whitespace-nowrap"
                >
                  <ChevronLeft className="h-4 w-4" />
                  {t.vocabulary.prevCard}
                </button>

                <button
                  type="button"
                  onClick={() => onToggleMastered(activeCard.word)}
                  className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                    masteredSet.has(activeCard.normalizedWord)
                      ? 'border border-emerald-200 bg-emerald-50 text-emerald-800'
                      : 'border border-slate-300 bg-white text-slate-800 hover:border-blue-600 hover:text-blue-700'
                  }`}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {masteredSet.has(activeCard.normalizedWord)
                    ? t.vocabulary.masteredBadge
                    : t.vocabulary.markMastered}
                </button>

                <button
                  type="button"
                  data-testid="flashcard-next-btn"
                  disabled={safeCardIndex >= flashcardDeck.length - 1}
                  onClick={() => {
                    setCardIndex((i) => Math.min(flashcardDeck.length - 1, i + 1));
                    setCardFlipped(false);
                  }}
                  className="inline-flex min-h-[40px] items-center gap-1 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-40 whitespace-nowrap"
                >
                  {t.vocabulary.nextCard}
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      {/* WORD QUIZ TAB */}
      {activeTab === 'quiz' && (
        <section className="mx-auto max-w-3xl space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5">
            <div>
              <h2 className="font-display text-xl font-semibold text-slate-900">
                {t.vocabulary.quizTitle}
              </h2>
              <p className="mt-1 text-xs text-slate-600">{t.vocabulary.quizSubtitle}</p>
            </div>
            <button
              type="button"
              data-testid="vocab-quiz-new-btn"
              onClick={handleStartNewQuiz}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap"
            >
              <Shuffle className="h-3.5 w-3.5 text-blue-700" />
              {t.vocabulary.quizStartNew}
            </button>
          </div>

          {quizSubmitted && (
            <div
              data-testid="vocab-quiz-result"
              className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-emerald-200 bg-emerald-50 p-5"
            >
              <div>
                <p className="text-sm font-semibold text-emerald-900">
                  {t.vocabulary.quizScoreSummary(
                    quizStats.correct,
                    quizStats.total,
                    quizStats.pct
                  )}
                </p>
              </div>
              <button
                type="button"
                onClick={handleStartNewQuiz}
                className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 whitespace-nowrap"
              >
                {t.vocabulary.quizRetake}
              </button>
            </div>
          )}

          <div className="space-y-4">
            {quizQuestions.map((q, idx) => {
              const chosen = quizAnswers[q.id];
              return (
                <article
                  key={q.id}
                  className="rounded-xl border border-slate-200 bg-white p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="space-y-1">
                      <p className="text-xs font-medium text-slate-500">
                        {t.vocabulary.quizQuestionOf(idx + 1, quizQuestions.length)} ·{' '}
                        {q.partOfSpeech} · <span className="font-mono" dir="ltr">{q.ipa}</span>
                      </p>
                      <h3 dir="ltr" className="font-display text-lg font-semibold text-slate-900">
                        {q.word}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => playPronunciationAudio(q.word)}
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-semibold text-slate-700 hover:border-blue-600 hover:text-blue-700"
                    >
                      <Volume2 className="h-3.5 w-3.5 text-blue-700" />
                      {t.lesson.listen}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {q.options.map((opt, optIdx) => {
                      const isSelected = chosen === optIdx;
                      const isRight = optIdx === q.correctIndex;
                      let stateStyle =
                        'border-slate-200 bg-white text-slate-800 hover:border-blue-400 hover:bg-blue-50/40';
                      if (quizSubmitted) {
                        if (isRight) {
                          stateStyle =
                            'border-emerald-500 bg-emerald-50 text-emerald-900 font-semibold';
                        } else if (isSelected && !isRight) {
                          stateStyle =
                            'border-rose-400 bg-rose-50 text-rose-900';
                        } else {
                          stateStyle = 'border-slate-200 bg-slate-50 text-slate-500';
                        }
                      } else if (isSelected) {
                        stateStyle =
                          'border-blue-700 bg-blue-50 text-blue-900 font-semibold';
                      }

                      return (
                        <button
                          key={optIdx}
                          type="button"
                          disabled={quizSubmitted}
                          onClick={() =>
                            setQuizAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                          }
                          className={`rounded-lg border p-3 text-left text-xs leading-relaxed transition-colors ${stateStyle}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </article>
              );
            })}
          </div>

          {!quizSubmitted && (
            <div className="flex justify-end">
              <button
                type="button"
                data-testid="vocab-quiz-submit-btn"
                disabled={quizStats.answered === 0}
                onClick={handleQuizSubmit}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-blue-700 px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-40"
              >
                {t.vocabulary.quizSubmit(quizStats.answered, quizStats.total)}
              </button>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
