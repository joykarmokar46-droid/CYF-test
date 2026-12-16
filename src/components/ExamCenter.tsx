import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  ClipboardCheck,
  Lock,
  PenLine,
  RotateCcw,
  Search,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useUiLanguageMeta } from '../context/UiLanguageContext';
import { getGateWritingTasks } from '../data/examWritingTasks';
import { selectExamQuestionsForAttempt } from '../data/exams';
import { LEVEL_LIST } from '../data/levelsMeta';
import {
  getPracticeExam,
  getPracticeExamSummaries,
  PRACTICE_EXAMS_PER_LEVEL,
  TOTAL_PRACTICE_EXAMS,
} from '../data/practiceExams';
import {
  getBcp47Locale,
  getNativeDisplayName,
  isEnglishLanguageName,
} from '../data/worldLanguages';
import type {
  ExamAttemptResult,
  ExamQuestion,
  ExamWritingTask,
  LevelId,
  PracticeExam,
  SavedExamResultCard,
  UserProgress,
} from '../types/learning';
import {
  buildExamBatchItems,
  fetchStaticContentPack,
  fetchTranslatedBatch,
  getBuiltinCurriculumPack,
  getBuiltinExamPack,
  getCurriculumCacheKey,
  getExamCacheKey,
  getFriendlyErrorMessage,
  readContentPackCache,
  writeContentPackCache,
} from '../utils/contentTranslator';
import {
  buildCategoryBreakdown,
  evaluateExam,
  finalizeExamWithEvaluatedWriting,
  getNextLevel,
  isLevelUnlocked,
  PASS_THRESHOLD,
  type PracticeResultDetails,
} from '../utils/progression';
import {
  countWritingLines,
  countWritingWords,
  evaluateWritingTasksWithAI,
  WRITING_PASS_THRESHOLD,
} from '../utils/writingEvaluator';
import { OfficialResultCard } from './OfficialResultCard';

interface ExamCenterProps {
  initialLevel: LevelId;
  initialMode?: 'gate' | 'practice';
  modeNonce?: number;
  progress: UserProgress;
  onModeChange?: (mode: 'gate' | 'practice') => void;
  onRecordExamResult: (result: ExamAttemptResult) => void;
  onRecordPracticeResult: (
    examId: string,
    scorePercent: number,
    details?: PracticeResultDetails
  ) => void;
  onOpenLevelCurriculum: (level: LevelId) => void;
  onOpenCertificate: () => void;
}

type ActiveExamSession =
  | {
      kind: 'gate';
      levelId: LevelId;
      attemptNumber: number;
      questions: ExamQuestion[];
      writingTasks: ExamWritingTask[];
    }
  | {
      kind: 'practice';
      exam: PracticeExam;
      attemptNumber: number;
      writingTasks: ExamWritingTask[];
    };

export function ExamCenter({
  initialLevel,
  initialMode = 'gate',
  modeNonce = 0,
  progress,
  onModeChange,
  onRecordExamResult,
  onRecordPracticeResult,
  onOpenLevelCurriculum,
  onOpenCertificate,
}: ExamCenterProps) {
  const [hubTab, setHubTab] = useState<'gate' | 'practice'>(initialMode);
  const [practiceLevel, setPracticeLevel] = useState<LevelId>(initialLevel);
  const [practiceModuleFilter, setPracticeModuleFilter] = useState<number | 'all'>('all');
  const [practiceSearch, setPracticeSearch] = useState('');

  const [activeSession, setActiveSession] = useState<ActiveExamSession | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [writingResponses, setWritingResponses] = useState<Record<string, string>>({});
  const [submittingExam, setSubmittingExam] = useState(false);
  const [submittedResult, setSubmittedResult] = useState<ExamAttemptResult | null>(null);

  const [translatedExamMap, setTranslatedExamMap] = useState<Record<string, string>>({});
  const [translatedCurriculumMap, setTranslatedCurriculumMap] = useState<Record<string, string>>({});
  const [translatingExam, setTranslatingExam] = useState(false);
  const [examTranslationError, setExamTranslationError] = useState<string | null>(null);
  const [examRetryNonce, setExamRetryNonce] = useState(0);

  const { strings: t, selectedCountry, selectedLanguageName } = useUiLanguageMeta();
  const isEnglish = isEnglishLanguageName(selectedLanguageName);
  const displayLang = getNativeDisplayName(selectedLanguageName);

  useEffect(() => {
    setHubTab(initialMode);
    setActiveSession(null);
    setSubmittedResult(null);
  }, [initialMode, modeNonce]);

  // Load localized curriculum titles for the 400 Practice Exams hub
  useEffect(() => {
    if (hubTab !== 'practice' || isEnglish) {
      setTranslatedCurriculumMap({});
      return;
    }

    const cacheKey = getCurriculumCacheKey(selectedLanguageName, practiceLevel);
    const builtin = getBuiltinCurriculumPack(selectedLanguageName, practiceLevel);
    const cached = { ...readContentPackCache(cacheKey), ...builtin };
    setTranslatedCurriculumMap(cached);

    let cancelled = false;
    const controller = new AbortController();

    void fetchStaticContentPack(selectedLanguageName, controller.signal)
      .then((bundle) => {
        if (cancelled) return;
        const staticCurr = bundle?.curriculum?.[practiceLevel];
        if (staticCurr && Object.keys(staticCurr).length > 0) {
          const merged = { ...cached, ...staticCurr };
          writeContentPackCache(cacheKey, merged);
          setTranslatedCurriculumMap(merged);
        }
      })
      .catch(() => {
        // fallback cleanly to English titles when offline
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [hubTab, isEnglish, practiceLevel, selectedLanguageName]);

  // Load translations for the active Gate or Practice exam questions
  useEffect(() => {
    if (!activeSession || isEnglish) {
      setTranslatedExamMap({});
      setTranslatingExam(false);
      setExamTranslationError(null);
      return;
    }

    const questions =
      activeSession.kind === 'gate'
        ? activeSession.questions
        : activeSession.exam.questions;
    const writingTasks = activeSession.writingTasks;
    const sessionLevel =
      activeSession.kind === 'gate'
        ? activeSession.levelId
        : activeSession.exam.levelId;
    const cacheSuffix =
      activeSession.kind === 'gate'
        ? `${sessionLevel}-a${activeSession.attemptNumber}`
        : `${activeSession.exam.id}-a${activeSession.attemptNumber}`;
    const cacheKey = getExamCacheKey(selectedLanguageName, sessionLevel) + `:${cacheSuffix}`;
    const builtin = getBuiltinExamPack(selectedLanguageName, sessionLevel);
    const cached = {
      ...readContentPackCache(getExamCacheKey(selectedLanguageName, sessionLevel)),
      ...readContentPackCache(cacheKey),
      ...builtin,
    };
    const items = buildExamBatchItems(questions, writingTasks);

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
        const staticExam = staticBundle?.exams?.[sessionLevel];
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
  }, [activeSession, isEnglish, selectedCountry, selectedLanguageName, examRetryNonce]);

  const tr = (key: string, fallback: string): string => {
    if (isEnglish) return fallback;
    const val = translatedExamMap[key];
    return val && val.trim() ? val : fallback;
  };

  const trCurr = (key: string, fallback: string): string => {
    if (isEnglish) return fallback;
    const val = translatedCurriculumMap[key];
    return val && val.trim() ? val : fallback;
  };

  const startGateExam = (levelId: LevelId, fromRetakeSession = false) => {
    const prevAttempts = progress.examAttemptsByLevel?.[levelId] ?? 0;
    const currentAttempt =
      fromRetakeSession && activeSession?.kind === 'gate' && activeSession.levelId === levelId
        ? Math.max(prevAttempts + 1, activeSession.attemptNumber + 1)
        : prevAttempts + 1;

    const storedSeen = progress.seenExamQuestionIds?.[levelId] ?? [];
    const extraSeen =
      fromRetakeSession && activeSession?.kind === 'gate' && activeSession.levelId === levelId
        ? activeSession.questions.map((q) => q.id)
        : [];
    const combinedSeen = Array.from(new Set([...storedSeen, ...extraSeen]));

    const questions = selectExamQuestionsForAttempt(
      levelId,
      currentAttempt,
      combinedSeen,
      12
    );
    const writingTasks = getGateWritingTasks(levelId, currentAttempt);

    setActiveSession({
      kind: 'gate',
      levelId,
      attemptNumber: currentAttempt,
      questions,
      writingTasks,
    });
    setCurrentIndex(0);
    setSelectedAnswers({});
    setWritingResponses({});
    setSubmittedResult(null);
  };

  const startPracticeExam = (
    levelId: LevelId,
    examNumber: number,
    fromRetakeSession = false
  ) => {
    const examId = `${levelId}-practice-${examNumber}`;
    const prevAttempts = progress.practiceExamAttempts?.[examId] ?? 0;
    const nextAttempt =
      fromRetakeSession &&
      activeSession?.kind === 'practice' &&
      activeSession.exam.id === examId
        ? Math.max(prevAttempts + 1, activeSession.attemptNumber + 1)
        : prevAttempts + 1;

    const exam = getPracticeExam(levelId, examNumber, nextAttempt);
    setActiveSession({
      kind: 'practice',
      exam,
      attemptNumber: nextAttempt,
      writingTasks: exam.writingParts ?? [],
    });
    setCurrentIndex(0);
    setSelectedAnswers({});
    setWritingResponses({});
    setSubmittedResult(null);
  };

  const handleSubmitExam = async () => {
    if (!activeSession || submittingExam) return;
    setSubmittingExam(true);
    try {
      const submittedAt = new Date().toISOString();
      const sessionLevel =
        activeSession.kind === 'gate'
          ? activeSession.levelId
          : activeSession.exam.levelId;
      const questions =
        activeSession.kind === 'gate'
          ? activeSession.questions
          : activeSession.exam.questions;

      let result = evaluateExam(
        sessionLevel,
        questions,
        selectedAnswers,
        submittedAt,
        activeSession.writingTasks,
        writingResponses
      );

      if (result.writingBreakdown && result.writingBreakdown.length > 0) {
        const aiVerified = await evaluateWritingTasksWithAI(
          sessionLevel,
          activeSession.writingTasks,
          writingResponses,
          result.writingBreakdown
        );
        result = finalizeExamWithEvaluatedWriting(result, aiVerified);
      }

      setSubmittedResult(result);
      if (activeSession.kind === 'gate') {
        onRecordExamResult(result);
      } else {
        onRecordPracticeResult(activeSession.exam.id, result.scorePercent, {
          correctCount: result.correctCount,
          totalCount: result.totalCount,
          title: `#${activeSession.exam.examNumber} · ${activeSession.exam.title}`,
          attemptedAt: result.attemptedAt,
          categoryBreakdown: buildCategoryBreakdown(result),
        });
      }
    } finally {
      setSubmittingExam(false);
    }
  };

  const practiceSummaries = useMemo(
    () => getPracticeExamSummaries(practiceLevel),
    [practiceLevel]
  );

  const filteredPracticeSummaries = useMemo(() => {
    const q = practiceSearch.trim().toLowerCase();
    return practiceSummaries.filter((item) => {
      if (practiceModuleFilter !== 'all' && item.moduleIndex !== practiceModuleFilter) {
        return false;
      }
      if (!q) return true;
      const localTitle = trCurr(`lesson:${item.lessonId}:title`, item.title).toLowerCase();
      const localMod = trCurr(`mod:${item.moduleIndex}:title`, item.moduleTitle).toLowerCase();
      return (
        item.title.toLowerCase().includes(q) ||
        item.moduleTitle.toLowerCase().includes(q) ||
        localTitle.includes(q) ||
        localMod.includes(q) ||
        String(item.examNumber) === q ||
        `#${item.examNumber}` === q
      );
    });
  }, [practiceSummaries, practiceModuleFilter, practiceSearch, translatedCurriculumMap, isEnglish]);

  const totalPracticePassed = useMemo(() => {
    return Object.values(progress.practiceExamScores ?? {}).filter(
      (score) => typeof score === 'number' && score >= PASS_THRESHOLD
    ).length;
  }, [progress.practiceExamScores]);

  const practicePassedByLevel = useMemo(() => {
    const counts: Record<LevelId, number> = {
      beginner: 0,
      intermediate: 0,
      expert: 0,
      advanced: 0,
    };
    for (const [id, score] of Object.entries(progress.practiceExamScores ?? {})) {
      if (typeof score !== 'number' || score < PASS_THRESHOLD) continue;
      for (const lvl of ['beginner', 'intermediate', 'expert', 'advanced'] as const) {
        if (id.startsWith(`${lvl}-practice-`)) {
          counts[lvl] += 1;
          break;
        }
      }
    }
    return counts;
  }, [progress.practiceExamScores]);

  // Active Exam Runner & Results Screen (works for both Gate Exams and 400 Practice Exams)
  if (activeSession) {
    const isGate = activeSession.kind === 'gate';
    const sessionLevel = isGate ? activeSession.levelId : activeSession.exam.levelId;
    const locLevel = t.levels[sessionLevel];
    const questions = isGate ? activeSession.questions : activeSession.exam.questions;
    const writingTasks = activeSession.writingTasks;
    const totalSteps = questions.length + writingTasks.length;
    const nextLevel = isGate ? getNextLevel(sessionLevel) : null;
    const nextLoc = nextLevel ? t.levels[nextLevel] : null;
    const answeredMcqCount = Object.keys(selectedAnswers).length;
    const startedWritingCount = writingTasks.filter((task) => {
      const text = writingResponses[task.id] ?? '';
      return countWritingLines(text) >= task.minLines;
    }).length;
    const completedCount = answeredMcqCount + startedWritingCount;
    const examTitle = isGate
      ? locLevel.examTitle
      : `${locLevel.shortLabel} · #${activeSession.exam.examNumber} (${activeSession.exam.title})`;

    if (submittedResult) {
      const resultCard: SavedExamResultCard = {
        id: isGate
          ? `${sessionLevel}-gate-a${activeSession.attemptNumber}-${submittedResult.attemptedAt}`
          : `${activeSession.exam.id}-a${activeSession.attemptNumber}-${submittedResult.attemptedAt}`,
        kind: isGate ? 'gate' : 'practice',
        examId: isGate ? `${sessionLevel}-gate` : activeSession.exam.id,
        levelId: sessionLevel,
        title: isGate
          ? locLevel.examTitle
          : `#${activeSession.exam.examNumber} · ${activeSession.exam.title}`,
        attemptNumber: activeSession.attemptNumber,
        scorePercent: submittedResult.scorePercent,
        correctCount: submittedResult.correctCount,
        totalCount: submittedResult.totalCount,
        passed: submittedResult.passed,
        attemptedAt: submittedResult.attemptedAt,
        categoryBreakdown: buildCategoryBreakdown(submittedResult),
      };

      const localeCode = getBcp47Locale(selectedLanguageName);
      let formattedDate = submittedResult.attemptedAt.slice(0, 10);
      try {
        formattedDate = new Date(submittedResult.attemptedAt).toLocaleDateString(
          localeCode,
          { year: 'numeric', month: 'short', day: 'numeric' }
        );
      } catch {
        // Fallback already set
      }

      const statusHeadline = submittedResult.passed
        ? isGate
          ? nextLoc
            ? t.exams.passedUnlocked(nextLoc.shortLabel)
            : t.exams.passedFinal
          : t.exams.practicePassedBadge(submittedResult.scorePercent)
        : t.exams.failedTitle(PASS_THRESHOLD);

      return (
        <div className="mx-auto max-w-[900px] space-y-6 px-4 py-8 sm:px-6">
          <button
            type="button"
            onClick={() => {
              setActiveSession(null);
              setSubmittedResult(null);
            }}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {isGate ? t.exams.allGateExams : t.exams.allPracticeExamsBack}
          </button>

          <OfficialResultCard
            card={resultCard}
            examTitle={examTitle}
            statusHeadline={statusHeadline}
            levelLabel={locLevel.shortLabel}
            kindLabel={
              isGate ? t.settings.gateExamBadge : t.settings.practiceExamBadge
            }
            attemptLabel={t.exams.attemptBadge(activeSession.attemptNumber)}
            learnerName={progress.learnerName}
            formattedDate={formattedDate}
            accuracySummary={t.exams.answeredSummary(
              submittedResult.correctCount,
              submittedResult.totalCount
            )}
            passedLabel={t.exams.passedTag}
            needsPassLabel={t.exams.needsPassTag(PASS_THRESHOLD)}
            downloadLabel={t.settings.downloadCardBtn}
            passMarkLabel={t.exams.passMark(PASS_THRESHOLD)}
            testId="exam-result-card"
            scoreTestId="exam-score-percent"
            downloadBtnTestId="exam-download-result-card-btn"
            extraActions={
              <>
                {isGate && submittedResult.passed && nextLevel && nextLoc && (
                  <button
                    type="button"
                    onClick={() => onOpenLevelCurriculum(nextLevel)}
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                  >
                    {t.exams.startNextLessons(nextLoc.shortLabel)}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}

                {isGate && submittedResult.passed && sessionLevel === 'advanced' && (
                  <button
                    type="button"
                    onClick={onOpenCertificate}
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                  >
                    <Award className="h-3.5 w-3.5" />
                    {t.exams.openCertificate}
                  </button>
                )}

                <button
                  type="button"
                  data-testid="retake-new-questions-btn"
                  onClick={() =>
                    isGate
                      ? startGateExam(activeSession.levelId, true)
                      : startPracticeExam(
                          activeSession.exam.levelId,
                          activeSession.exam.examNumber,
                          true
                        )
                  }
                  className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold ${
                    !submittedResult.passed
                      ? 'bg-blue-700 text-white hover:bg-blue-800'
                      : 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
                  }`}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  {!submittedResult.passed
                    ? t.exams.retakeNewQuestions
                    : t.exams.retakeExam}
                </button>
              </>
            }
          />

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

          {/* 4-Topic Writing Assessment Review (Verb/Grammar Check + Lines Written + Marks) */}
          {submittedResult.writingBreakdown && submittedResult.writingBreakdown.length > 0 && (() => {
            const totalMarksEarned = submittedResult.writingBreakdown.reduce(
              (sum, w) => sum + w.marksEarned,
              0
            );
            const totalMaxMarks = submittedResult.writingBreakdown.reduce(
              (sum, w) => sum + w.maxMarks,
              0
            );
            return (
              <section className="space-y-4" data-testid="writing-review-section">
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-t border-slate-200 pt-6">
                  <div>
                    <h2 className="font-display text-xl font-semibold text-slate-900">
                      Writing Topics Review ({submittedResult.writingBreakdown.length} Topics)
                    </h2>
                    <p className="text-xs text-slate-500">
                      Verb & grammar accuracy check, lines written, and marks earned per topic (pass mark: {WRITING_PASS_THRESHOLD}/100)
                    </p>
                  </div>
                  <div className="text-right">
                    <span
                      data-testid="writing-total-marks"
                      className="font-mono text-sm font-semibold tabular-nums text-slate-900"
                    >
                      Total Writing Marks: {totalMarksEarned} / {totalMaxMarks}
                    </span>
                  </div>
                </div>

                {submittedResult.writingBreakdown.map((wItem) => (
                  <article
                    key={wItem.taskId}
                    data-testid={`writing-review-part-${wItem.partNumber}`}
                    className="rounded-xl border border-slate-200 bg-white p-5 space-y-3.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-medium text-slate-600">
                        Writing Topic {wItem.partNumber} of {submittedResult.writingBreakdown?.length ?? 4} · {wItem.title}
                      </span>
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="font-mono tabular-nums text-slate-700">
                          {wItem.linesWritten}/{wItem.minLines} lines · {wItem.wordCount} words
                        </span>
                        <span
                          data-testid={`writing-marks-${wItem.partNumber}`}
                          className={`inline-flex items-center gap-1 font-mono font-semibold tabular-nums ${
                            wItem.passed ? 'text-emerald-700' : 'text-rose-700'
                          }`}
                        >
                          {wItem.passed ? (
                            <CheckCircle2 className="h-4 w-4" />
                          ) : (
                            <XCircle className="h-4 w-4" />
                          )}
                          {wItem.marksEarned} / {wItem.maxMarks} Marks ·{' '}
                          {wItem.passed ? t.exams.correct : 'Needs Work'}
                        </span>
                      </div>
                    </div>

                    <p className="text-sm font-semibold text-slate-900">{wItem.prompt}</p>

                    {/* Criteria Marks Strip */}
                    <div className="grid grid-cols-3 gap-3 border-y border-slate-100 py-2.5 text-xs">
                      <div>
                        <p className="text-slate-500">Verb & Grammar</p>
                        <p className="font-mono font-semibold tabular-nums text-slate-900">
                          {wItem.grammarMarks} / 50 marks
                        </p>
                      </div>
                      <div>
                        <p className="text-slate-500">Lines Written</p>
                        <p className="font-mono font-semibold tabular-nums text-slate-900">
                          {wItem.lineMarks} / 30 marks
                        </p>
                      </div>
                      <div>
                        <p className="text-slate-500">Topic & Length</p>
                        <p className="font-mono font-semibold tabular-nums text-slate-900">
                          {wItem.topicMarks} / 20 marks
                        </p>
                      </div>
                    </div>

                    <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-800 space-y-1">
                      <p className="font-semibold text-slate-600">{t.exams.yourAnswer}</p>
                      <p dir="ltr" className="whitespace-pre-line leading-relaxed">
                        {wItem.responseText || t.exams.unanswered}
                      </p>
                    </div>

                    {/* Verb & Grammar Findings: Correct vs Incorrect */}
                    {wItem.findings.length > 0 && (
                      <div className="space-y-1.5" data-testid={`writing-grammar-findings-${wItem.partNumber}`}>
                        <p className="text-xs font-semibold text-slate-700">
                          Verb & Grammar Check:
                        </p>
                        <ul className="space-y-1.5">
                          {wItem.findings.map((finding, fIdx) => (
                            <li
                              key={`${wItem.taskId}-f-${fIdx}`}
                              className={`flex items-start gap-2 rounded-lg border px-3 py-2 text-xs ${
                                finding.status === 'correct'
                                  ? 'border-emerald-200 bg-emerald-50/70 text-emerald-900'
                                  : 'border-rose-200 bg-rose-50/80 text-rose-900'
                              }`}
                            >
                              {finding.status === 'correct' ? (
                                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                              ) : (
                                <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-600" />
                              )}
                              <div className="space-y-0.5">
                                <p>
                                  <strong className="font-semibold">{finding.category}:</strong>{' '}
                                  {finding.message}
                                </p>
                                {finding.status === 'incorrect' && finding.correction && (
                                  <p dir="ltr" className="font-mono text-[11px] text-emerald-800">
                                    Suggested fix: {finding.correction}
                                  </p>
                                )}
                              </div>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <p className="text-xs text-slate-700">{wItem.feedback}</p>

                    <p className="text-xs text-emerald-800">
                      <strong>Sample Response:</strong>{' '}
                      <span dir="ltr">{wItem.modelAnswer}</span>
                    </p>
                  </article>
                ))}
              </section>
            );
          })()}
        </div>
      );
    }

    const isWritingStep = currentIndex >= questions.length;
    const writingIndex = currentIndex - questions.length;
    const activeQuestion = !isWritingStep ? questions[currentIndex] : null;
    const activeWritingTask = isWritingStep ? writingTasks[writingIndex] : null;

    return (
      <div className="mx-auto max-w-[820px] space-y-6 px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
          <div>
            <button
              type="button"
              onClick={() => setActiveSession(null)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-800"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {t.exams.exitExam}
            </button>
            <h1 className="mt-1 font-display text-2xl font-semibold text-slate-900">
              {examTitle}
            </h1>
          </div>

          <div className="text-right text-xs text-slate-600">
            <p className="font-mono font-semibold tabular-nums text-slate-900">
              {isWritingStep && activeWritingTask
                ? `Writing Part ${activeWritingTask.partNumber} of ${writingTasks.length} (${currentIndex + 1}/${totalSteps})`
                : `${t.exams.questionOf(currentIndex + 1, questions.length)} (${currentIndex + 1}/${totalSteps})`}
            </p>
            <p>
              {t.exams.attemptBadge(activeSession.attemptNumber)} ·{' '}
              {t.exams.passMark(PASS_THRESHOLD)}
            </p>
          </div>
        </div>

        {activeSession.attemptNumber > 1 && (
          <div
            data-testid="new-question-set-banner"
            className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-medium text-emerald-900"
          >
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-emerald-700" />
            <span>{t.exams.newSetNotice(activeSession.attemptNumber)}</span>
          </div>
        )}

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

        {/* Question + Writing Step Navigator */}
        <div
          className="flex flex-wrap items-center gap-1.5"
          aria-label="Exam section navigator"
        >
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

          {writingTasks.length > 0 && (
            <>
              <span aria-hidden="true" className="mx-1 h-5 w-px bg-slate-300" />
              {writingTasks.map((wTask, wIdx) => {
                const stepIdx = questions.length + wIdx;
                const isCurrent = stepIdx === currentIndex;
                const wText = writingResponses[wTask.id] ?? '';
                const isReady = countWritingLines(wText) >= wTask.minLines;
                return (
                  <button
                    key={wTask.id}
                    type="button"
                    data-testid={`exam-writing-step-${wTask.partNumber}`}
                    onClick={() => setCurrentIndex(stepIdx)}
                    aria-label={`Writing Part ${wTask.partNumber} of ${writingTasks.length}`}
                    className={`h-9 min-w-[40px] rounded-lg px-2.5 font-mono text-xs font-semibold tabular-nums transition-colors ${
                      isCurrent
                        ? 'bg-blue-700 text-white'
                        : isReady
                          ? 'border border-emerald-300 bg-emerald-50 text-emerald-800'
                          : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    W{wTask.partNumber}
                  </button>
                );
              })}
            </>
          )}
        </div>

        {/* Active MCQ Card OR Active Writing Part Card */}
        {activeQuestion ? (
          (() => {
            const q = activeQuestion;
            const selected = selectedAnswers[q.id];
            const qCat = tr(`q.${q.id}.category`, q.category);
            const qPassage = q.passage ? tr(`q.${q.id}.passage`, q.passage) : undefined;
            const qPrompt = tr(`q.${q.id}.prompt`, q.prompt);

            return (
              <section
                data-testid="active-exam-question-card"
                data-question-id={q.id}
                className="space-y-5 rounded-xl border border-slate-200 bg-white p-6"
              >
                <p className="text-xs font-medium text-slate-500">
                  {t.exams.sectionSelectOne(qCat)}
                </p>

                {qPassage && (
                  <blockquote className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-700">
                    {qPassage}
                  </blockquote>
                )}

                <h2
                  data-testid="active-question-prompt"
                  className="font-display text-xl font-semibold text-slate-900"
                >
                  {qPrompt}
                </h2>

                <div className="space-y-2.5" role="radiogroup" aria-label={qPrompt}>
                  {q.options.map((opt, idx) => {
                    const checked = selected === idx;
                    return (
                      <button
                        key={`${q.id}-${idx}-${opt}`}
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
                    {currentIndex < totalSteps - 1 ? (
                      <button
                        type="button"
                        data-testid="next-step-btn"
                        onClick={() =>
                          setCurrentIndex((i) => Math.min(totalSteps - 1, i + 1))
                        }
                        className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                      >
                        {currentIndex === questions.length - 1
                          ? 'Continue to Writing Part 1'
                          : t.exams.nextQuestion}
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={submittingExam}
                        data-testid="submit-exam-btn"
                        onClick={() => void handleSubmitExam()}
                        className="rounded-lg bg-blue-700 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
                      >
                        {submittingExam
                          ? 'Checking Verbs & Grammar...'
                          : t.exams.submitExam(completedCount, totalSteps)}
                      </button>
                    )}
                  </div>
                </div>
              </section>
            );
          })()
        ) : activeWritingTask ? (
          (() => {
            const task = activeWritingTask;
            const currentResponse = writingResponses[task.id] ?? '';
            const linesWritten = countWritingLines(currentResponse);
            const wordCount = countWritingWords(currentResponse);
            const meetsLines = linesWritten >= task.minLines;
            const wTitle = tr(`w.${task.id}.title`, task.title);
            const wPrompt = tr(`w.${task.id}.prompt`, task.prompt);
            const wHint = tr(`w.${task.id}.rubricHint`, task.rubricHint);

            return (
              <section
                data-testid="active-exam-writing-card"
                data-writing-id={task.id}
                className="space-y-5 rounded-xl border border-slate-200 bg-white p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-slate-500">
                  <span className="inline-flex items-center gap-1.5 text-blue-700 font-semibold">
                    <PenLine className="h-3.5 w-3.5" />
                    Writing · Topic {task.partNumber} of {writingTasks.length} · {wTitle}
                  </span>
                  <div className="flex items-center gap-3 font-mono font-semibold tabular-nums">
                    <span
                      data-testid="writing-line-counter"
                      className={meetsLines ? 'text-emerald-700' : 'text-slate-700'}
                    >
                      {linesWritten} / {task.minLines} lines
                    </span>
                    <span className="text-slate-300" aria-hidden="true">
                      ·
                    </span>
                    <span
                      data-testid="writing-word-counter"
                      className="text-slate-600"
                    >
                      {wordCount} words
                    </span>
                  </div>
                </div>

                {task.contextText && (
                  <p className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-xs leading-relaxed text-slate-700">
                    {task.contextText}
                  </p>
                )}

                <h2
                  data-testid="active-writing-prompt"
                  className="font-display text-xl font-semibold text-slate-900"
                >
                  {wPrompt}
                </h2>

                <div className="flex flex-wrap items-center justify-between gap-2 border-y border-slate-100 py-2 text-xs text-slate-600">
                  <span>
                    <strong className="text-slate-800">Grading Criteria (100 Marks):</strong>{' '}
                    Verb & Grammar Accuracy (50) · Lines Written (30) · Topic & Structure (20)
                  </span>
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor={`writing-input-${task.id}`}
                    className="block text-xs font-medium text-slate-600"
                  >
                    Write freely about this topic below — {wHint}
                  </label>
                  <textarea
                    id={`writing-input-${task.id}`}
                    data-testid="writing-response-input"
                    dir="ltr"
                    rows={6}
                    value={currentResponse}
                    onChange={(e) =>
                      setWritingResponses((prev) => ({
                        ...prev,
                        [task.id]: e.target.value,
                      }))
                    }
                    placeholder={`Write at least ${task.minLines} lines about "${wTitle}" in complete English sentences. The system will check your verbs, grammar, lines written, and award your marks...`}
                    className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none"
                  />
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
                    {currentIndex < totalSteps - 1 ? (
                      <button
                        type="button"
                        data-testid="next-step-btn"
                        onClick={() =>
                          setCurrentIndex((i) => Math.min(totalSteps - 1, i + 1))
                        }
                        className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                      >
                        Next Writing Topic
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={submittingExam}
                        data-testid="submit-exam-btn"
                        onClick={() => void handleSubmitExam()}
                        className="rounded-lg bg-blue-700 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
                      >
                        {submittingExam
                          ? 'Checking Verbs & Grammar...'
                          : t.exams.submitExam(completedCount, totalSteps)}
                      </button>
                    )}
                  </div>
                </div>
              </section>
            );
          })()
        ) : null}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1140px] space-y-8 px-4 py-8 sm:px-6">
      {/* Hub Header + Mode Switcher */}
      <div className="flex flex-col justify-between gap-5 border-b border-slate-200 pb-6 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-medium text-slate-500">
            {t.exams.hubEyebrow}
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-slate-900">
            {hubTab === 'gate' ? t.exams.hubTitle : t.exams.practiceHubTitle}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            {hubTab === 'gate' ? (
              <>
                {t.exams.hubDescPrefix}{' '}
                <strong className="font-mono tabular-nums text-slate-900">
                  {PASS_THRESHOLD}%
                </strong>{' '}
                {t.exams.hubDescSuffix}
              </>
            ) : (
              t.exams.practiceHubSubtitle
            )}
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Exam mode"
          className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1 shrink-0"
        >
          <button
            type="button"
            role="tab"
            data-testid="tab-gate-exams"
            aria-selected={hubTab === 'gate'}
            onClick={() => {
              setHubTab('gate');
              onModeChange?.('gate');
            }}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              hubTab === 'gate'
                ? 'bg-white text-blue-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Award className="h-4 w-4" />
            {t.exams.tabGate}
          </button>
          <button
            type="button"
            role="tab"
            data-testid="tab-practice-exams"
            aria-selected={hubTab === 'practice'}
            onClick={() => {
              setHubTab('practice');
              onModeChange?.('practice');
            }}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              hubTab === 'practice'
                ? 'bg-white text-blue-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ClipboardCheck className="h-4 w-4" />
            {t.exams.tabPractice}
          </button>
        </div>
      </div>

      {hubTab === 'gate' ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {LEVEL_LIST.map((lvl) => {
            const locLevel = t.levels[lvl.id];
            const unlocked = isLevelUnlocked(lvl.id, progress);
            const passed = progress.passedExams.includes(lvl.id);
            const best = progress.bestExamScores[lvl.id];
            const attempts = progress.examAttemptsByLevel?.[lvl.id] ?? 0;
            const isFocused = initialLevel === lvl.id;

            return (
              <article
                key={lvl.id}
                data-testid={`gate-exam-card-${lvl.id}`}
                className={`flex flex-col justify-between rounded-xl border bg-white p-6 ${
                  isFocused && unlocked ? 'border-blue-600' : 'border-slate-200'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-slate-500">
                    <span>{t.exams.gateOf4(lvl.order, lvl.cefrBand, PASS_THRESHOLD)}</span>
                    {attempts > 0 && (
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-700">
                        {t.exams.attemptBadge(attempts)}
                      </span>
                    )}
                  </div>
                  <h2 className="font-display text-xl font-semibold text-slate-900">
                    {locLevel.examTitle}
                  </h2>
                  <p className="text-sm text-slate-600">
                    {t.exams.testsAreas(locLevel.focusAreas[0], locLevel.focusAreas[1])}
                  </p>
                  <p className="font-mono text-xs text-slate-500">
                    12 Multiple-Choice · 4 Writing Parts (16 Total)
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
                    data-testid={`start-gate-exam-${lvl.id}`}
                    onClick={() => startGateExam(lvl.id)}
                    className={`min-h-[40px] rounded-lg px-4 py-2 text-xs font-semibold whitespace-nowrap ${
                      unlocked
                        ? 'bg-blue-700 text-white hover:bg-blue-800'
                        : 'cursor-not-allowed bg-slate-100 text-slate-400'
                    }`}
                  >
                    {passed
                      ? t.exams.retakeExam
                      : typeof best === 'number' && best < PASS_THRESHOLD
                        ? t.exams.retakeNewQuestions
                        : t.exams.startExamBtn(locLevel.shortLabel)}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="space-y-6" data-testid="practice-exams-hub">
          {/* Level Switcher for all 400 Practice Exams (100 per level) */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="grid w-full grid-cols-2 gap-2.5 sm:grid-cols-4 lg:w-auto lg:flex lg:flex-wrap">
              {LEVEL_LIST.map((lvl) => {
                const loc = t.levels[lvl.id];
                const isSelected = practiceLevel === lvl.id;
                const doneCount = practicePassedByLevel[lvl.id];
                return (
                  <button
                    key={lvl.id}
                    type="button"
                    data-testid={`practice-level-tab-${lvl.id}`}
                    onClick={() => {
                      setPracticeLevel(lvl.id);
                      setPracticeModuleFilter('all');
                      setPracticeSearch('');
                    }}
                    className={`flex flex-col items-start rounded-xl border px-4 py-2.5 text-left transition-colors ${
                      isSelected
                        ? 'border-blue-700 bg-blue-50 text-blue-950'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span className="text-xs font-semibold">
                      {loc.shortLabel} · {PRACTICE_EXAMS_PER_LEVEL}
                    </span>
                    <span className="mt-0.5 font-mono text-[11px] text-slate-500">
                      {doneCount}/{PRACTICE_EXAMS_PER_LEVEL} {t.exams.passedTag}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 font-mono tabular-nums">
              {totalPracticePassed} / {TOTAL_PRACTICE_EXAMS} {t.exams.passedTag}
            </div>
          </div>

          {/* Search & Module Filter */}
          <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={practiceSearch}
                onChange={(e) => setPracticeSearch(e.target.value)}
                placeholder={t.exams.practiceSearchPlaceholder}
                className="w-full rounded-lg border border-slate-300 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2">
              <label
                htmlFor="practice-module-filter"
                className="text-xs font-medium text-slate-600 whitespace-nowrap"
              >
                {t.curriculum.moduleLabel}
              </label>
              <select
                id="practice-module-filter"
                value={practiceModuleFilter}
                onChange={(e) =>
                  setPracticeModuleFilter(
                    e.target.value === 'all' ? 'all' : Number(e.target.value)
                  )
                }
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:border-blue-600 focus:outline-none"
              >
                <option value="all">{t.curriculum.allModulesOption}</option>
                {Array.from({ length: 10 }, (_, idx) => {
                  const modNum = idx + 1;
                  const sample = practiceSummaries.find((s) => s.moduleIndex === modNum);
                  const modTitle = sample
                    ? trCurr(`mod:${modNum}:title`, sample.moduleTitle)
                    : String(modNum);
                  return (
                    <option key={modNum} value={modNum}>
                      {t.curriculum.moduleOption(modNum, modTitle)}
                    </option>
                  );
                })}
              </select>
            </div>
          </div>

          {/* 100 Practice Exams Grid for Selected Level */}
          {filteredPracticeSummaries.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center space-y-3">
              <p className="text-sm text-slate-600">
                {t.curriculum.noMatches(practiceSearch)}
              </p>
              <button
                type="button"
                onClick={() => {
                  setPracticeSearch('');
                  setPracticeModuleFilter('all');
                }}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
              >
                {t.curriculum.resetFilters}
              </button>
            </div>
          ) : (
            <div
              data-testid="practice-exams-grid"
              className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
            >
              {filteredPracticeSummaries.map((item) => {
                const best = progress.practiceExamScores?.[item.id];
                const isPassed = typeof best === 'number' && best >= PASS_THRESHOLD;
                const hasFailedAttempt = typeof best === 'number' && best < PASS_THRESHOLD;
                const localizedTitle = trCurr(`lesson:${item.lessonId}:title`, item.title);
                const localizedModule = trCurr(
                  `mod:${item.moduleIndex}:title`,
                  item.moduleTitle
                );

                return (
                  <article
                    key={item.id}
                    data-testid={`practice-exam-card-${item.id}`}
                    className={`flex flex-col justify-between rounded-xl border bg-white p-5 transition-colors ${
                      isPassed
                        ? 'border-emerald-200'
                        : hasFailedAttempt
                          ? 'border-amber-200'
                          : 'border-slate-200 hover:border-blue-300'
                    }`}
                  >
                    <div className="space-y-2">
                      <p className="font-mono text-[11px] font-semibold text-blue-700">
                        {t.exams.practiceExamCardMeta(item.examNumber, item.globalNumber, 5)} · +4 Writing
                      </p>
                      <h3 className="font-display text-base font-semibold leading-snug text-slate-900">
                        {localizedTitle}
                      </h3>
                      <p className="text-xs text-slate-500">
                        {t.curriculum.moduleOption(item.moduleIndex, localizedModule)}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                      <span
                        className={`text-xs font-semibold ${
                          isPassed
                            ? 'text-emerald-700'
                            : hasFailedAttempt
                              ? 'text-amber-700'
                              : 'text-slate-500'
                        }`}
                      >
                        {isPassed
                          ? t.exams.practicePassedBadge(best)
                          : hasFailedAttempt
                            ? t.exams.practiceRetryBadge(best)
                            : `${PASS_THRESHOLD}%+`}
                      </span>

                      <button
                        type="button"
                        data-testid={`start-practice-btn-${item.id}`}
                        onClick={() => startPracticeExam(item.levelId, item.examNumber)}
                        className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                          isPassed
                            ? 'border border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                            : 'bg-blue-700 text-white hover:bg-blue-800'
                        }`}
                      >
                        {hasFailedAttempt
                          ? t.exams.retakeNewQuestions
                          : t.exams.startPracticeBtn}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
