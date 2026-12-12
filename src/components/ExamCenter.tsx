import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Lock,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { LEVEL_EXAMS } from '../data/exams';
import { useUiLanguageMeta } from '../context/UiLanguageContext';
import { LEVEL_LIST } from '../data/levelsMeta';
import { getNativeDisplayName, isEnglishLanguageName } from '../data/worldLanguages';
import type { ExamAttemptResult, LevelId, UserProgress } from '../types/learning';
import {
  buildExamBatchItems,
  fetchStaticContentPack,
  fetchTranslatedBatch,
  getBuiltinExamPack,
  getExamCacheKey,
  getFriendlyErrorMessage,
  readContentPackCache,
  writeContentPackCache,
} from '../utils/contentTranslator';
import {
  evaluateExam,
  getNextLevel,
  isLevelUnlocked,
  PASS_THRESHOLD,
} from '../utils/progression';

interface ExamCenterProps {
  initialLevel: LevelId;
  progress: UserProgress;
  onRecordExamResult: (result: ExamAttemptResult) => void;
  onOpenLevelCurriculum: (level: LevelId) => void;
  onOpenCertificate: () => void;
}

export function ExamCenter({
  initialLevel,
  progress,
  onRecordExamResult,
  onOpenLevelCurriculum,
  onOpenCertificate,
}: ExamCenterProps) {
  const [activeExamLevel, setActiveExamLevel] = useState<LevelId | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [submittedResult, setSubmittedResult] = useState<ExamAttemptResult | null>(
    null
  );
  const [translatedExamMap, setTranslatedExamMap] = useState<Record<string, string>>({});
  const [translatingExam, setTranslatingExam] = useState(false);
  const [examTranslationError, setExamTranslationError] = useState<string | null>(null);
  const [examRetryNonce, setExamRetryNonce] = useState(0);

  const { strings: t, selectedCountry, selectedLanguageName } = useUiLanguageMeta();
  const isEnglish = isEnglishLanguageName(selectedLanguageName);
  const displayLang = getNativeDisplayName(selectedLanguageName);

  useEffect(() => {
    if (!activeExamLevel || isEnglish) {
      setTranslatedExamMap({});
      setTranslatingExam(false);
      setExamTranslationError(null);
      return;
    }

    const questions = LEVEL_EXAMS[activeExamLevel];
    const cacheKey = getExamCacheKey(selectedLanguageName, activeExamLevel);
    const builtin = getBuiltinExamPack(selectedLanguageName, activeExamLevel);
    const cached = { ...readContentPackCache(cacheKey), ...builtin };
    const items = buildExamBatchItems(questions);

    setTranslatedExamMap(cached);
    setExamTranslationError(null);

    let cancelled = false;
    const controller = new AbortController();
    const merged: Record<string, string> = { ...cached };

    const run = async () => {
      try {
        const staticBundle = await fetchStaticContentPack(
          selectedLanguageName,
          controller.signal
        );
        if (cancelled) return;
        const staticExam = staticBundle?.exams?.[activeExamLevel];
        if (staticExam && Object.keys(staticExam).length > 0) {
          Object.assign(merged, staticExam);
          writeContentPackCache(cacheKey, merged);
          setTranslatedExamMap({ ...merged });
        }

        const missing = Object.fromEntries(
          Object.entries(items).filter(([k]) => !merged[k])
        );
        if (Object.keys(missing).length === 0) {
          setTranslatingExam(false);
          return;
        }

        setTranslatingExam(true);
        const respMap = await fetchTranslatedBatch({
          items: missing,
          targetLanguageName: selectedLanguageName,
          countryName: selectedCountry,
          signal: controller.signal,
        });
        if (cancelled) return;
        Object.assign(merged, respMap);
        writeContentPackCache(cacheKey, merged);
        setTranslatedExamMap({ ...merged });
        setExamTranslationError(null);
      } catch (err) {
        if (!cancelled && !(err instanceof DOMException && err.name === 'AbortError')) {
          setExamTranslationError(
            getFriendlyErrorMessage(err, t.errors.highDemand, t)
          );
        }
      } finally {
        if (!cancelled) {
          setTranslatingExam(false);
        }
      }
    };

    void run();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [activeExamLevel, isEnglish, selectedCountry, selectedLanguageName, examRetryNonce]);

  const tr = (key: string, fallback: string): string => {
    if (isEnglish) return fallback;
    const val = translatedExamMap[key];
    return val && val.trim() ? val : fallback;
  };

  const startExam = (levelId: LevelId) => {
    setActiveExamLevel(levelId);
    setCurrentIndex(0);
    setSelectedAnswers({});
    setSubmittedResult(null);
  };

  const handleSubmitExam = () => {
    if (!activeExamLevel) return;
    const questions = LEVEL_EXAMS[activeExamLevel];
    const result = evaluateExam(activeExamLevel, questions, selectedAnswers);
    setSubmittedResult(result);
    onRecordExamResult(result);
  };

  if (activeExamLevel) {
    const locLevel = t.levels[activeExamLevel];
    const questions = LEVEL_EXAMS[activeExamLevel];
    const nextLevel = getNextLevel(activeExamLevel);
    const nextLoc = nextLevel ? t.levels[nextLevel] : null;
    const answeredCount = Object.keys(selectedAnswers).length;

    if (submittedResult) {
      return (
        <div className="mx-auto max-w-[900px] space-y-6 px-4 py-8 sm:px-6">
          <button
            type="button"
            onClick={() => setActiveExamLevel(null)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {t.exams.allGateExams}
          </button>

          <section
            data-testid="exam-result-card"
            className={`rounded-xl border p-6 sm:p-8 ${
              submittedResult.passed
                ? 'border-emerald-200 bg-white'
                : 'border-amber-200 bg-white'
            }`}
          >
            <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
              <div className="space-y-2">
                <p className="text-xs font-medium text-slate-500">
                  {locLevel.examTitle} · {t.exams.passRequirement(PASS_THRESHOLD)}
                </p>
                <h1 className="font-display text-3xl font-semibold text-slate-900">
                  {submittedResult.passed
                    ? nextLoc
                      ? t.exams.passedUnlocked(nextLoc.shortLabel)
                      : t.exams.passedFinal
                    : t.exams.failedTitle(PASS_THRESHOLD)}
                </h1>
                <p className="text-sm text-slate-600">
                  {t.exams.answeredSummary(
                    submittedResult.correctCount,
                    submittedResult.totalCount
                  )}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 px-6 py-4 text-center shrink-0">
                <p className="text-xs font-medium text-slate-500">{t.exams.finalScore}</p>
                <p
                  data-testid="exam-score-percent"
                  className={`mt-1 font-mono text-4xl font-semibold tabular-nums ${
                    submittedResult.passed ? 'text-emerald-700' : 'text-amber-700'
                  }`}
                >
                  {submittedResult.scorePercent}%
                </p>
                <p className="mt-1 text-xs font-semibold text-slate-700">
                  {submittedResult.passed
                    ? t.exams.passedTag
                    : t.exams.needsPassTag(PASS_THRESHOLD)}
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-5">
              {submittedResult.passed && nextLevel && nextLoc && (
                <button
                  type="button"
                  onClick={() => onOpenLevelCurriculum(nextLevel)}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
                >
                  {t.exams.startNextLessons(nextLoc.shortLabel)}
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}

              {submittedResult.passed && activeExamLevel === 'advanced' && (
                <button
                  type="button"
                  onClick={onOpenCertificate}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
                >
                  <Award className="h-4 w-4" />
                  {t.exams.openCertificate}
                </button>
              )}

              <button
                type="button"
                onClick={() => startExam(activeExamLevel)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
              >
                <RotateCcw className="h-4 w-4" />
                {t.exams.retakeExam}
              </button>
            </div>
          </section>

          {/* Question-by-question breakdown */}
          <section className="space-y-4">
            <h2 className="font-display text-xl font-semibold text-slate-900">
              {t.exams.detailedReview}
            </h2>
            {questions.map((q, idx) => {
              const item = submittedResult.breakdown[idx];
              const qCat = tr(`q.${q.id}.category`, q.category);
              const qPrompt = tr(`q.${q.id}.prompt`, q.prompt);
              const qExpl = tr(`q.${q.id}.explanation`, q.explanation);
              return (
                <div
                  key={q.id}
                  className="rounded-xl border border-slate-200 bg-white p-5 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-slate-500">
                      {t.exams.questionCategory(idx + 1, qCat)}
                    </span>
                    {item.isCorrect ? (
                      <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                        <CheckCircle2 className="h-4 w-4" />
                        {t.exams.correct}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 font-semibold text-rose-700">
                        <XCircle className="h-4 w-4" />
                        {t.exams.incorrect}
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-semibold text-slate-900">{qPrompt}</p>
                  <p className="text-xs text-slate-700">
                    <strong>{t.exams.yourAnswer}</strong>{' '}
                    <span dir="ltr">
                      {item.selectedIndex >= 0
                        ? q.options[item.selectedIndex]
                        : t.exams.unanswered}
                    </span>
                  </p>
                  {!item.isCorrect && (
                    <p className="text-xs text-emerald-800">
                      <strong>{t.exams.correctAnswer}</strong>{' '}
                      <span dir="ltr">{q.options[q.correctIndex]}</span>
                    </p>
                  )}
                  <p className="text-xs text-slate-600">{qExpl}</p>
                </div>
              );
            })}
          </section>
        </div>
      );
    }

    const q = questions[currentIndex];
    const selected = selectedAnswers[q.id];
    const qCat = tr(`q.${q.id}.category`, q.category);
    const qPassage = q.passage ? tr(`q.${q.id}.passage`, q.passage) : undefined;
    const qPrompt = tr(`q.${q.id}.prompt`, q.prompt);

    return (
      <div className="mx-auto max-w-[820px] space-y-6 px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
          <div>
            <button
              type="button"
              onClick={() => setActiveExamLevel(null)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-800"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {t.exams.exitExam}
            </button>
            <h1 className="mt-1 font-display text-2xl font-semibold text-slate-900">
              {locLevel.examTitle}
            </h1>
          </div>

          <div className="text-right text-xs text-slate-600">
            <p className="font-mono font-semibold tabular-nums text-slate-900">
              {t.exams.questionOf(currentIndex + 1, questions.length)}
            </p>
            <p>{t.exams.passMark(PASS_THRESHOLD)}</p>
          </div>
        </div>

        {translatingExam && (
          <div
            data-testid="exam-translating-notice"
            className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-2 text-xs font-medium text-blue-800"
          >
            {t.exams.translatingExam(displayLang)}
          </div>
        )}

        {examTranslationError && !translatingExam && (
          <div
            data-testid="exam-translation-error"
            className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-900"
          >
            <span>{examTranslationError}</span>
            <button
              type="button"
              onClick={() => setExamRetryNonce((n) => n + 1)}
              className="rounded-md border border-amber-300 bg-white px-2.5 py-1 font-semibold text-amber-900 hover:bg-amber-100"
            >
              {t.errors.retryBtn}
            </button>
          </div>
        )}

        {/* Question Step Strip */}
        <div className="flex flex-wrap gap-1.5" aria-label="Question navigator">
          {questions.map((item, idx) => {
            const isAnswered = typeof selectedAnswers[item.id] === 'number';
            const isCurrent = idx === currentIndex;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                aria-label={t.exams.questionOf(idx + 1, questions.length)}
                className={`h-9 w-9 rounded-lg font-mono text-xs font-semibold tabular-nums transition-colors ${
                  isCurrent
                    ? 'bg-blue-700 text-white'
                    : isAnswered
                      ? 'border border-emerald-300 bg-emerald-50 text-emerald-800'
                      : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>

        {/* Question Card */}
        <section className="space-y-5 rounded-xl border border-slate-200 bg-white p-6">
          <p className="text-xs font-medium text-slate-500">
            {t.exams.sectionSelectOne(qCat)}
          </p>

          {qPassage && (
            <blockquote className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-700">
              {qPassage}
            </blockquote>
          )}

          <h2 className="font-display text-xl font-semibold text-slate-900">
            {qPrompt}
          </h2>

          <div className="space-y-2.5" role="radiogroup" aria-label={qPrompt}>
            {q.options.map((opt, idx) => {
              const checked = selected === idx;
              return (
                <button
                  key={opt}
                  type="button"
                  role="radio"
                  dir="ltr"
                  aria-checked={checked}
                  onClick={() =>
                    setSelectedAnswers((prev) => ({ ...prev, [q.id]: idx }))
                  }
                  className={`flex min-h-[48px] w-full items-center gap-3 rounded-lg border px-4 py-3 text-left text-sm transition-colors ${
                    checked
                      ? 'border-blue-700 bg-blue-50 font-medium text-blue-950'
                      : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50'
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border font-mono text-[11px] ${
                      checked
                        ? 'border-blue-700 bg-blue-700 text-white'
                        : 'border-slate-300 text-slate-500'
                    }`}
                  >
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-45"
            >
              {t.exams.prevQuestion}
            </button>

            <div className="flex items-center gap-3">
              {currentIndex < questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() =>
                    setCurrentIndex((i) => Math.min(questions.length - 1, i + 1))
                  }
                  className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                >
                  {t.exams.nextQuestion}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSubmitExam}
                  className="rounded-lg bg-blue-700 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-800"
                >
                  {t.exams.submitExam(answeredCount, questions.length)}
                </button>
              )}
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1100px] space-y-8 px-4 py-8 sm:px-6">
      <div className="border-b border-slate-200 pb-6">
        <p className="text-xs font-medium text-slate-500">
          {t.exams.hubEyebrow}
        </p>
        <h1 className="mt-1 font-display text-3xl font-semibold text-slate-900">
          {t.exams.hubTitle}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600">
          {t.exams.hubDescPrefix}{' '}
          <strong className="font-mono tabular-nums text-slate-900">
            {PASS_THRESHOLD}%
          </strong>{' '}
          {t.exams.hubDescSuffix}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {LEVEL_LIST.map((lvl) => {
          const locLevel = t.levels[lvl.id];
          const unlocked = isLevelUnlocked(lvl.id, progress);
          const passed = progress.passedExams.includes(lvl.id);
          const best = progress.bestExamScores[lvl.id];
          const isFocused = initialLevel === lvl.id;

          return (
            <article
              key={lvl.id}
              className={`flex flex-col justify-between rounded-xl border bg-white p-6 ${
                isFocused && unlocked ? 'border-blue-600' : 'border-slate-200'
              }`}
            >
              <div className="space-y-3">
                <p className="text-xs font-medium text-slate-500">
                  {t.exams.gateOf4(lvl.order, lvl.cefrBand, PASS_THRESHOLD)}
                </p>
                <h2 className="font-display text-xl font-semibold text-slate-900">
                  {locLevel.examTitle}
                </h2>
                <p className="text-sm text-slate-600">
                  {t.exams.testsAreas(locLevel.focusAreas[0], locLevel.focusAreas[1])}
                </p>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                <div className="text-xs font-medium">
                  {passed ? (
                    <span className="inline-flex items-center gap-1.5 text-emerald-700">
                      <CheckCircle2 className="h-4 w-4" />
                      {t.exams.passedBest(best ?? 0)}
                    </span>
                  ) : unlocked ? (
                    <span className="text-slate-700">
                      {typeof best === 'number'
                        ? t.exams.bestAttempt(best, PASS_THRESHOLD)
                        : t.exams.readyToAttempt}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-slate-500">
                      <Lock className="h-3.5 w-3.5" />
                      {t.exams.passPreviousGate(PASS_THRESHOLD)}
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  disabled={!unlocked}
                  onClick={() => startExam(lvl.id)}
                  className={`min-h-[40px] rounded-lg px-4 py-2 text-xs font-semibold whitespace-nowrap ${
                    unlocked
                      ? 'bg-blue-700 text-white hover:bg-blue-800'
                      : 'cursor-not-allowed bg-slate-100 text-slate-400'
                  }`}
                >
                  {passed ? t.exams.retakeExam : t.exams.startExamBtn(locLevel.shortLabel)}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
