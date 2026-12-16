import type {
  CategoryAccuracy,
  DailyActivity,
  ExamAttemptResult,
  ExamCategory,
  ExamQuestion,
  ExamWritingTask,
  LevelId,
  SavedExamResultCard,
  UserProgress,
  WritingTaskAttemptReview,
} from '../types/learning';
import { evaluateWritingTask } from './writingEvaluator';

export const LEVEL_ORDER: LevelId[] = [
  'beginner',
  'intermediate',
  'expert',
  'advanced',
];

export const PASS_THRESHOLD = 70;
export const LESSONS_PER_LEVEL = 100;
export const TOTAL_LESSONS = 400;

export function getTodayIso(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function createInitialProgress(learnerName = 'Alex Morgan'): UserProgress {
  return {
    learnerName,
    language: 'bn',
    motherLanguage: 'bn',
    selectedCountry: 'Bangladesh',
    selectedLanguageName: 'Bengali',
    languageConfirmed: false,
    dailyGoalMinutes: 20,
    completedLessonIds: [],
    bestExamScores: {},
    passedExams: [],
    examAttemptsByLevel: {},
    seenExamQuestionIds: {},
    practiceExamScores: {},
    practiceExamAttempts: {},
    speakingTestScores: {},
    speakingTestAttempts: {},
    examResultCards: [],
    masteredVocabularyWords: [],
    xp: 0,
    dailyHistory: {},
    certificateId: null,
    certificateIssuedAt: null,
    activeLevel: 'beginner',
    activeLessonId: 'beginner-1',
    lastView: 'roadmap',
    lastUpdatedAt: null,
  };
}

export function getPreviousLevel(level: LevelId): LevelId | null {
  const idx = LEVEL_ORDER.indexOf(level);
  return idx > 0 ? LEVEL_ORDER[idx - 1] : null;
}

export function getNextLevel(level: LevelId): LevelId | null {
  const idx = LEVEL_ORDER.indexOf(level);
  return idx >= 0 && idx < LEVEL_ORDER.length - 1 ? LEVEL_ORDER[idx + 1] : null;
}

export function isLevelUnlocked(level: LevelId, progress: UserProgress): boolean {
  if (level === 'beginner') return true;
  const prev = getPreviousLevel(level);
  if (!prev) return true;
  return progress.passedExams.includes(prev);
}

export function isCourseCompleted(progress: UserProgress): boolean {
  return LEVEL_ORDER.every((lvl) => progress.passedExams.includes(lvl));
}

export function getLevelCompletedCount(
  level: LevelId,
  completedLessonIds: string[]
): number {
  const prefix = `${level}-`;
  return completedLessonIds.filter((id) => id.startsWith(prefix)).length;
}

export function evaluateExam(
  levelId: LevelId,
  questions: ExamQuestion[],
  selectedAnswers: Record<string, number>,
  attemptedAt: string = new Date().toISOString(),
  writingTasks: ExamWritingTask[] = [],
  writingResponses: Record<string, string> = {}
): ExamAttemptResult {
  if (questions.length === 0 && writingTasks.length === 0) {
    return {
      levelId,
      scorePercent: 0,
      correctCount: 0,
      totalCount: 0,
      passed: false,
      attemptedAt,
      breakdown: [],
      writingBreakdown: [],
    };
  }

  let correctCount = 0;
  const breakdown = questions.map((q) => {
    const selectedIndex =
      typeof selectedAnswers[q.id] === 'number' ? selectedAnswers[q.id] : -1;
    const isCorrect = selectedIndex === q.correctIndex;
    if (isCorrect) correctCount += 1;
    return {
      questionId: q.id,
      category: q.category,
      selectedIndex,
      correctIndex: q.correctIndex,
      isCorrect,
      explanation: q.explanation,
    };
  });

  const writingBreakdown = writingTasks.map((task) => {
    const review = evaluateWritingTask(task, writingResponses[task.id] ?? '');
    if (review.passed) correctCount += 1;
    return review;
  });

  const totalCount = questions.length + writingTasks.length;
  const scorePercent = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;

  return {
    levelId,
    scorePercent,
    correctCount,
    totalCount,
    passed: scorePercent >= PASS_THRESHOLD,
    attemptedAt,
    breakdown,
    ...(writingBreakdown.length > 0 ? { writingBreakdown } : {}),
  };
}

export function finalizeExamWithEvaluatedWriting(
  baseResult: ExamAttemptResult,
  writingBreakdown: WritingTaskAttemptReview[]
): ExamAttemptResult {
  const mcqCorrect = baseResult.breakdown.filter((b) => b.isCorrect).length;
  const writingPassed = writingBreakdown.filter((w) => w.passed).length;
  const totalCount = baseResult.breakdown.length + writingBreakdown.length;
  const correctCount = mcqCorrect + writingPassed;
  const scorePercent =
    totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;

  return {
    ...baseResult,
    correctCount,
    totalCount,
    scorePercent,
    passed: scorePercent >= PASS_THRESHOLD,
    writingBreakdown,
  };
}

export function upsertDailyActivity(
  history: Record<string, DailyActivity>,
  dateIso: string,
  delta: Partial<Omit<DailyActivity, 'date'>>
): Record<string, DailyActivity> {
  const existing = history[dateIso] ?? {
    date: dateIso,
    lessonsCompleted: 0,
    minutesStudied: 0,
    xpEarned: 0,
    speakingSessions: 0,
  };

  return {
    ...history,
    [dateIso]: {
      date: dateIso,
      lessonsCompleted: existing.lessonsCompleted + (delta.lessonsCompleted ?? 0),
      minutesStudied: existing.minutesStudied + (delta.minutesStudied ?? 0),
      xpEarned: existing.xpEarned + (delta.xpEarned ?? 0),
      speakingSessions: existing.speakingSessions + (delta.speakingSessions ?? 0),
    },
  };
}

export function getNextRecommendedLessonId(
  levelId: LevelId,
  completedLessonIds: string[]
): string {
  const completedSet = new Set(completedLessonIds);
  for (let i = 1; i <= LESSONS_PER_LEVEL; i += 1) {
    const candidate = `${levelId}-${i}`;
    if (!completedSet.has(candidate)) {
      return candidate;
    }
  }
  return `${levelId}-${LESSONS_PER_LEVEL}`;
}

export function getResumeLessonId(progress: UserProgress): {
  levelId: LevelId;
  lessonId: string;
} {
  // Find highest unlocked level with incomplete lessons, or honor activeLessonId if incomplete
  const activeMatch = /^(beginner|intermediate|expert|advanced)-(\d+)$/.exec(
    progress.activeLessonId || ''
  );
  if (activeMatch) {
    const lvl = activeMatch[1] as LevelId;
    if (
      isLevelUnlocked(lvl, progress) &&
      !progress.completedLessonIds.includes(progress.activeLessonId)
    ) {
      return { levelId: lvl, lessonId: progress.activeLessonId };
    }
  }

  for (const lvl of LEVEL_ORDER) {
    if (!isLevelUnlocked(lvl, progress)) break;
    const nextInLevel = getNextRecommendedLessonId(lvl, progress.completedLessonIds);
    if (!progress.completedLessonIds.includes(nextInLevel)) {
      return { levelId: lvl, lessonId: nextInLevel };
    }
  }

  return {
    levelId: progress.activeLevel || 'beginner',
    lessonId: progress.activeLessonId || 'beginner-1',
  };
}

export function recordLessonCompletion(
  progress: UserProgress,
  lessonId: string,
  xpReward: number,
  durationMinutes: number,
  todayIso: string = getTodayIso()
): UserProgress {
  const alreadyDone = progress.completedLessonIds.includes(lessonId);
  const completedLessonIds = alreadyDone
    ? progress.completedLessonIds
    : [...progress.completedLessonIds, lessonId];

  const earnedXp = alreadyDone ? Math.round(xpReward * 0.25) : xpReward;

  return {
    ...progress,
    completedLessonIds,
    xp: progress.xp + earnedXp,
    lastUpdatedAt: new Date().toISOString(),
    dailyHistory: upsertDailyActivity(progress.dailyHistory, todayIso, {
      lessonsCompleted: alreadyDone ? 0 : 1,
      minutesStudied: durationMinutes,
      xpEarned: earnedXp,
    }),
  };
}

export function recordSpeakingPractice(
  progress: UserProgress,
  minutes: number = 5,
  xpEarned: number = 35,
  todayIso: string = getTodayIso()
): UserProgress {
  return {
    ...progress,
    xp: progress.xp + xpEarned,
    lastUpdatedAt: new Date().toISOString(),
    dailyHistory: upsertDailyActivity(progress.dailyHistory, todayIso, {
      minutesStudied: minutes,
      xpEarned,
      speakingSessions: 1,
    }),
  };
}

export function generateCertificateId(learnerName: string, issuedIso: string): string {
  const datePart = issuedIso.slice(0, 10).replace(/-/g, '');
  const initials = learnerName
    .trim()
    .split(/\s+/)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
    .slice(0, 3) || 'CYF';
  let hash = 0;
  const seed = `${learnerName}-${issuedIso}`;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 9999;
  }
  return `CYF-${datePart}-${initials}-${String(hash).padStart(4, '0')}`;
}

const CATEGORY_ORDER: ExamCategory[] = [
  'Grammar',
  'Vocabulary',
  'Structure',
  'Comprehension',
  'Writing',
];

export function buildCategoryBreakdown(result: ExamAttemptResult): CategoryAccuracy[] {
  const tally = new Map<ExamCategory, { correct: number; total: number }>();
  for (const item of result.breakdown) {
    const curr = tally.get(item.category) ?? { correct: 0, total: 0 };
    curr.total += 1;
    if (item.isCorrect) curr.correct += 1;
    tally.set(item.category, curr);
  }
  if (result.writingBreakdown && result.writingBreakdown.length > 0) {
    tally.set('Writing', {
      correct: result.writingBreakdown.filter((w) => w.passed).length,
      total: result.writingBreakdown.length,
    });
  }
  const out: CategoryAccuracy[] = [];
  for (const cat of CATEGORY_ORDER) {
    const entry = tally.get(cat);
    if (entry && entry.total > 0) {
      out.push({ category: cat, correct: entry.correct, total: entry.total });
    }
  }
  return out;
}

export function recordExamAttempt(
  progress: UserProgress,
  result: ExamAttemptResult,
  todayIso: string = getTodayIso()
): UserProgress {
  const prevBest = progress.bestExamScores[result.levelId] ?? 0;
  const bestExamScores = {
    ...progress.bestExamScores,
    [result.levelId]: Math.max(prevBest, result.scorePercent),
  };

  const passedExams =
    result.passed && !progress.passedExams.includes(result.levelId)
      ? [...progress.passedExams, result.levelId]
      : progress.passedExams;

  const nextAttemptNumber = (progress.examAttemptsByLevel?.[result.levelId] ?? 0) + 1;
  const examAttemptsByLevel = {
    ...(progress.examAttemptsByLevel ?? {}),
    [result.levelId]: nextAttemptNumber,
  };

  const prevSeen = progress.seenExamQuestionIds?.[result.levelId] ?? [];
  const currentIds = result.breakdown.map((b) => b.questionId);
  const currentIdSet = new Set(currentIds);
  const updatedSeenForLevel = [
    ...prevSeen.filter((id) => !currentIdSet.has(id)),
    ...currentIds,
  ];
  const seenExamQuestionIds = {
    ...(progress.seenExamQuestionIds ?? {}),
    [result.levelId]: updatedSeenForLevel,
  };

  const attemptedAt = result.attemptedAt || new Date().toISOString();
  const card: SavedExamResultCard = {
    id: `gate-${result.levelId}-a${nextAttemptNumber}-${attemptedAt}`,
    kind: 'gate',
    levelId: result.levelId,
    examId: `gate-${result.levelId}`,
    title: '',
    attemptNumber: nextAttemptNumber,
    scorePercent: result.scorePercent,
    correctCount: result.correctCount,
    totalCount: result.totalCount,
    passed: result.passed,
    attemptedAt,
    categoryBreakdown: buildCategoryBreakdown(result),
  };

  const existingCards = progress.examResultCards ?? [];
  const examResultCards = [card, ...existingCards].slice(0, 500);

  const xpBonus = result.passed ? 150 : 40;
  const nextProgress: UserProgress = {
    ...progress,
    bestExamScores,
    passedExams,
    examAttemptsByLevel,
    seenExamQuestionIds,
    examResultCards,
    xp: progress.xp + xpBonus,
    lastUpdatedAt: new Date().toISOString(),
    dailyHistory: upsertDailyActivity(progress.dailyHistory, todayIso, {
      minutesStudied: 15,
      xpEarned: xpBonus,
    }),
  };

  if (isCourseCompleted(nextProgress) && !nextProgress.certificateId) {
    const issuedAt = result.attemptedAt || new Date().toISOString();
    nextProgress.certificateIssuedAt = issuedAt;
    nextProgress.certificateId = generateCertificateId(
      nextProgress.learnerName,
      issuedAt
    );
  }

  return nextProgress;
}

export interface PracticeResultDetails {
  correctCount?: number;
  totalCount?: number;
  title?: string;
  attemptedAt?: string;
  categoryBreakdown?: CategoryAccuracy[];
}

function extractLevelFromTestId(examId: string): LevelId {
  const match = /^(beginner|intermediate|expert|advanced)-(?:practice|speaking)-/.exec(examId);
  return (match?.[1] as LevelId) ?? 'beginner';
}

export function recordPracticeExamAttempt(
  progress: UserProgress,
  examId: string,
  scorePercent: number,
  todayIso: string = getTodayIso(),
  details?: PracticeResultDetails
): UserProgress {
  const prevBest = progress.practiceExamScores?.[examId] ?? 0;
  const nextAttempt = (progress.practiceExamAttempts?.[examId] ?? 0) + 1;
  const xpEarned = scorePercent >= PASS_THRESHOLD ? 35 : 15;

  const totalCount = details?.totalCount && details.totalCount > 0 ? details.totalCount : 5;
  const correctCount =
    typeof details?.correctCount === 'number'
      ? details.correctCount
      : Math.round((scorePercent / 100) * totalCount);
  const attemptedAt = details?.attemptedAt || new Date().toISOString();
  const levelId = extractLevelFromTestId(examId);

  const card: SavedExamResultCard = {
    id: `${examId}-a${nextAttempt}-${attemptedAt}`,
    kind: 'practice',
    levelId,
    examId,
    title: details?.title ?? '',
    attemptNumber: nextAttempt,
    scorePercent,
    correctCount,
    totalCount,
    passed: scorePercent >= PASS_THRESHOLD,
    attemptedAt,
    ...(details?.categoryBreakdown && details.categoryBreakdown.length > 0
      ? { categoryBreakdown: details.categoryBreakdown }
      : {}),
  };

  const existingCards = progress.examResultCards ?? [];

  return {
    ...progress,
    practiceExamScores: {
      ...(progress.practiceExamScores ?? {}),
      [examId]: Math.max(prevBest, scorePercent),
    },
    practiceExamAttempts: {
      ...(progress.practiceExamAttempts ?? {}),
      [examId]: nextAttempt,
    },
    examResultCards: [card, ...existingCards].slice(0, 500),
    xp: progress.xp + xpEarned,
    lastUpdatedAt: new Date().toISOString(),
    dailyHistory: upsertDailyActivity(progress.dailyHistory, todayIso, {
      minutesStudied: 10,
      xpEarned,
    }),
  };
}

export interface SpeakingTestResultDetails {
  matchedWords: number;
  totalWords: number;
  title: string;
  attemptedAt: string;
  durationMinutes?: number;
}

export function recordSpeakingTestAttempt(
  progress: UserProgress,
  testId: string,
  accuracyPercent: number,
  details: SpeakingTestResultDetails,
  todayIso: string = getTodayIso()
): UserProgress {
  const prevBest = progress.speakingTestScores?.[testId] ?? 0;
  const prevAttempts = progress.speakingTestAttempts?.[testId] ?? 0;
  const nextAttempt = prevAttempts + 1;
  const levelId = extractLevelFromTestId(testId);
  const xpEarned = accuracyPercent >= PASS_THRESHOLD ? 45 : 20;
  const minutesStudied = Math.max(1, details.durationMinutes ?? 3);

  const card: SavedExamResultCard = {
    id: `${testId}-a${nextAttempt}-${details.attemptedAt}`,
    kind: 'speaking',
    levelId,
    examId: testId,
    title: details.title,
    attemptNumber: nextAttempt,
    scorePercent: accuracyPercent,
    correctCount: details.matchedWords,
    totalCount: details.totalWords,
    passed: accuracyPercent >= PASS_THRESHOLD,
    attemptedAt: details.attemptedAt,
  };

  const existingCards = progress.examResultCards ?? [];

  return {
    ...progress,
    speakingTestScores: {
      ...(progress.speakingTestScores ?? {}),
      [testId]: Math.max(prevBest, accuracyPercent),
    },
    speakingTestAttempts: {
      ...(progress.speakingTestAttempts ?? {}),
      [testId]: nextAttempt,
    },
    examResultCards: [card, ...existingCards].slice(0, 500),
    xp: progress.xp + xpEarned,
    lastUpdatedAt: new Date().toISOString(),
    dailyHistory: upsertDailyActivity(progress.dailyHistory, todayIso, {
      minutesStudied,
      xpEarned,
      speakingSessions: 1,
    }),
  };
}

export function toggleVocabularyWordMastered(
  progress: UserProgress,
  rawWord: string,
  todayIso: string = getTodayIso()
): UserProgress {
  const word = rawWord.trim().toLowerCase();
  if (!word) return progress;

  const current = progress.masteredVocabularyWords ?? [];
  const exists = current.includes(word);
  const nextWords = exists
    ? current.filter((w) => w !== word)
    : [...current, word];
  const xpEarned = exists ? 0 : 5;

  return {
    ...progress,
    masteredVocabularyWords: nextWords,
    xp: progress.xp + xpEarned,
    lastUpdatedAt: new Date().toISOString(),
    dailyHistory:
      xpEarned > 0
        ? upsertDailyActivity(progress.dailyHistory, todayIso, {
            minutesStudied: 2,
            xpEarned,
          })
        : progress.dailyHistory,
  };
}

export function recordVocabularyQuizCompletion(
  progress: UserProgress,
  correctlyAnsweredWords: string[],
  correctCount: number,
  todayIso: string = getTodayIso()
): UserProgress {
  const existingSet = new Set(
    (progress.masteredVocabularyWords ?? []).map((w) => w.trim().toLowerCase())
  );
  for (const raw of correctlyAnsweredWords) {
    const clean = raw.trim().toLowerCase();
    if (clean) existingSet.add(clean);
  }
  const xpEarned = Math.max(5, correctCount * 5);

  return {
    ...progress,
    masteredVocabularyWords: Array.from(existingSet),
    xp: progress.xp + xpEarned,
    lastUpdatedAt: new Date().toISOString(),
    dailyHistory: upsertDailyActivity(progress.dailyHistory, todayIso, {
      minutesStudied: 5,
      xpEarned,
    }),
  };
}

export function calculateStreak(
  dailyHistory: Record<string, DailyActivity>,
  todayIso: string = getTodayIso()
): number {
  const activeDates = new Set(
    Object.values(dailyHistory)
      .filter((d) => d.minutesStudied > 0 || d.lessonsCompleted > 0 || d.xpEarned > 0)
      .map((d) => d.date)
  );

  if (activeDates.size === 0) return 0;

  const cursor = new Date(`${todayIso}T00:00:00Z`);
  const format = (d: Date) => d.toISOString().slice(0, 10);

  if (!activeDates.has(format(cursor))) {
    cursor.setUTCDate(cursor.getUTCDate() - 1);
    if (!activeDates.has(format(cursor))) {
      return 0;
    }
  }

  let streak = 0;
  while (activeDates.has(format(cursor))) {
    streak += 1;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  return streak;
}

export function getLast7DaysActivity(
  dailyHistory: Record<string, DailyActivity>,
  todayIso: string = getTodayIso()
): DailyActivity[] {
  const base = new Date(`${todayIso}T00:00:00Z`);
  const days: DailyActivity[] = [];
  for (let offset = 6; offset >= 0; offset -= 1) {
    const d = new Date(base);
    d.setUTCDate(d.getUTCDate() - offset);
    const iso = d.toISOString().slice(0, 10);
    days.push(
      dailyHistory[iso] ?? {
        date: iso,
        lessonsCompleted: 0,
        minutesStudied: 0,
        xpEarned: 0,
        speakingSessions: 0,
      }
    );
  }
  return days;
}

export function getAverageExamScore(progress: UserProgress): number {
  const scores = LEVEL_ORDER.map((lvl) => progress.bestExamScores[lvl]).filter(
    (v): v is number => typeof v === 'number'
  );
  if (scores.length === 0) return 0;
  return Math.round(scores.reduce((sum, s) => sum + s, 0) / scores.length);
}

export function getAllExamResultCards(progress: UserProgress): SavedExamResultCard[] {
  const saved = [...(progress.examResultCards ?? [])];
  const recordedGateLevels = new Set(
    saved.filter((c) => c.kind === 'gate').map((c) => c.levelId)
  );
  const recordedPracticeIds = new Set(
    saved.filter((c) => c.kind === 'practice').map((c) => c.examId)
  );

  const backfilled: SavedExamResultCard[] = [];
  const fallbackDate = progress.lastUpdatedAt || new Date().toISOString();

  for (const levelId of LEVEL_ORDER) {
    const best = progress.bestExamScores?.[levelId];
    if (typeof best === 'number' && !recordedGateLevels.has(levelId)) {
      const totalCount = 12;
      backfilled.push({
        id: `legacy-gate-${levelId}`,
        kind: 'gate',
        levelId,
        examId: `gate-${levelId}`,
        title: '',
        attemptNumber: progress.examAttemptsByLevel?.[levelId] ?? 1,
        scorePercent: best,
        correctCount: Math.round((best / 100) * totalCount),
        totalCount,
        passed: progress.passedExams.includes(levelId) || best >= PASS_THRESHOLD,
        attemptedAt: fallbackDate,
        isBackfilled: true,
      });
    }
  }

  for (const [examId, score] of Object.entries(progress.practiceExamScores ?? {})) {
    if (typeof score === 'number' && !recordedPracticeIds.has(examId)) {
      const levelId = extractLevelFromTestId(examId);
      const totalCount = 5;
      backfilled.push({
        id: `legacy-${examId}`,
        kind: 'practice',
        levelId,
        examId,
        title: '',
        attemptNumber: progress.practiceExamAttempts?.[examId] ?? 1,
        scorePercent: score,
        correctCount: Math.round((score / 100) * totalCount),
        totalCount,
        passed: score >= PASS_THRESHOLD,
        attemptedAt: fallbackDate,
        isBackfilled: true,
      });
    }
  }

  return [...saved, ...backfilled].sort((a, b) =>
    b.attemptedAt.localeCompare(a.attemptedAt)
  );
}

export function getResultCardStats(cards: SavedExamResultCard[]): {
  totalCards: number;
  passedCount: number;
  gateCount: number;
  practiceCount: number;
  averageScore: number;
} {
  if (cards.length === 0) {
    return {
      totalCards: 0,
      passedCount: 0,
      gateCount: 0,
      practiceCount: 0,
      averageScore: 0,
    };
  }
  const passedCount = cards.filter((c) => c.passed).length;
  const gateCount = cards.filter((c) => c.kind === 'gate').length;
  const practiceCount = cards.filter((c) => c.kind === 'practice').length;
  const averageScore = Math.round(
    cards.reduce((sum, c) => sum + c.scorePercent, 0) / cards.length
  );
  return {
    totalCards: cards.length,
    passedCount,
    gateCount,
    practiceCount,
    averageScore,
  };
}
