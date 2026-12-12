import type {
  DailyActivity,
  ExamAttemptResult,
  ExamQuestion,
  LevelId,
  UserProgress,
} from '../types/learning';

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
  attemptedAt: string = new Date().toISOString()
): ExamAttemptResult {
  if (questions.length === 0) {
    return {
      levelId,
      scorePercent: 0,
      correctCount: 0,
      totalCount: 0,
      passed: false,
      attemptedAt,
      breakdown: [],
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

  const scorePercent = Math.round((correctCount / questions.length) * 100);
  return {
    levelId,
    scorePercent,
    correctCount,
    totalCount: questions.length,
    passed: scorePercent >= PASS_THRESHOLD,
    attemptedAt,
    breakdown,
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

  const xpBonus = result.passed ? 150 : 40;
  const nextProgress: UserProgress = {
    ...progress,
    bestExamScores,
    passedExams,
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
