import {
  getBangladeshLanguage,
  isValidBangladeshLanguageId,
} from '../data/bangladeshLanguages';
import {
  findCountryEntry,
  isBengaliLanguageName,
  isEnglishLanguageName,
} from '../data/worldLanguages';
import type {
  CategoryAccuracy,
  ExamCategory,
  LevelId,
  SavedAppView,
  SavedExamResultCard,
  UserProgress,
} from '../types/learning';
import { createInitialProgress } from './progression';

export const STORAGE_KEY = 'cyf_english_progress_v2';
const IDB_NAME = 'cyf_english_device_db_v2';
const IDB_STORE = 'progress';
const IDB_KEY = 'user_progress';

const VALID_VIEWS = new Set<SavedAppView>([
  'roadmap',
  'curriculum',
  'lesson',
  'vocabulary',
  'speaking',
  'exams',
  'certificate',
]);

const VALID_LEVELS = new Set<LevelId>([
  'beginner',
  'intermediate',
  'expert',
  'advanced',
]);

const VALID_CATEGORIES = new Set<ExamCategory>([
  'Grammar',
  'Vocabulary',
  'Structure',
  'Comprehension',
  'Writing',
]);

function sanitizeExamResultCards(raw: unknown): SavedExamResultCard[] {
  if (!Array.isArray(raw)) return [];
  const cards: SavedExamResultCard[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const c = item as Partial<SavedExamResultCard>;
    const kind =
      c.kind === 'gate' || c.kind === 'practice' || c.kind === 'speaking'
        ? c.kind
        : null;
    const levelId = c.levelId && VALID_LEVELS.has(c.levelId) ? c.levelId : null;
    if (!kind || !levelId) continue;
    if (typeof c.id !== 'string' || !c.id.trim()) continue;
    if (typeof c.scorePercent !== 'number' || Number.isNaN(c.scorePercent)) continue;

    const totalCount =
      typeof c.totalCount === 'number' && c.totalCount > 0
        ? c.totalCount
        : kind === 'gate'
          ? 12
          : kind === 'speaking'
            ? 200
            : 5;
    const correctCount =
      typeof c.correctCount === 'number' && c.correctCount >= 0
        ? c.correctCount
        : Math.round((c.scorePercent / 100) * totalCount);

    const categoryBreakdown: CategoryAccuracy[] | undefined = Array.isArray(c.categoryBreakdown)
      ? c.categoryBreakdown
          .filter(
            (b): b is CategoryAccuracy =>
              Boolean(b) &&
              typeof b === 'object' &&
              VALID_CATEGORIES.has((b as CategoryAccuracy).category) &&
              typeof (b as CategoryAccuracy).correct === 'number' &&
              typeof (b as CategoryAccuracy).total === 'number'
          )
      : undefined;

    cards.push({
      id: c.id,
      kind,
      levelId,
      examId: typeof c.examId === 'string' && c.examId.trim() ? c.examId : `${kind}-${levelId}`,
      title: typeof c.title === 'string' ? c.title : '',
      attemptNumber:
        typeof c.attemptNumber === 'number' && c.attemptNumber > 0 ? c.attemptNumber : 1,
      scorePercent: Math.max(0, Math.min(100, Math.round(c.scorePercent))),
      correctCount,
      totalCount,
      passed: typeof c.passed === 'boolean' ? c.passed : c.scorePercent >= 70,
      attemptedAt:
        typeof c.attemptedAt === 'string' && c.attemptedAt.trim()
          ? c.attemptedAt
          : new Date().toISOString(),
      ...(categoryBreakdown && categoryBreakdown.length > 0 ? { categoryBreakdown } : {}),
    });
  }
  return cards;
}

export function sanitizeProgress(raw: unknown): UserProgress {
  const base = createInitialProgress();
  if (!raw || typeof raw !== 'object') {
    return base;
  }

  const parsed = raw as Partial<UserProgress>;
  const motherLanguage = isValidBangladeshLanguageId(parsed.motherLanguage)
    ? parsed.motherLanguage
    : parsed.language === 'en'
      ? 'en'
      : 'bn';

  const countryEntry = findCountryEntry(
    typeof parsed.selectedCountry === 'string'
      ? parsed.selectedCountry
      : motherLanguage === 'en'
        ? 'United Kingdom'
        : 'Bangladesh'
  );

  const selectedLanguageName =
    typeof parsed.selectedLanguageName === 'string' && parsed.selectedLanguageName.trim()
      ? parsed.selectedLanguageName.trim()
      : motherLanguage === 'en'
        ? 'English'
        : countryEntry.languages[0] || 'Bengali';

  const uiBase = isEnglishLanguageName(selectedLanguageName)
    ? 'en'
    : isBengaliLanguageName(selectedLanguageName)
      ? 'bn'
      : getBangladeshLanguage(motherLanguage).uiBase === 'en'
        ? 'en'
        : 'bn';

  const activeLevel: LevelId =
    parsed.activeLevel && VALID_LEVELS.has(parsed.activeLevel)
      ? parsed.activeLevel
      : 'beginner';

  const lastView: SavedAppView =
    parsed.lastView && VALID_VIEWS.has(parsed.lastView)
      ? parsed.lastView
      : 'roadmap';

  return {
    ...base,
    ...parsed,
    learnerName:
      typeof parsed.learnerName === 'string' && parsed.learnerName.trim()
        ? parsed.learnerName
        : base.learnerName,
    motherLanguage,
    selectedCountry: countryEntry.country,
    selectedLanguageName,
    language: uiBase,
    languageConfirmed: Boolean(parsed.languageConfirmed),
    dailyGoalMinutes:
      typeof parsed.dailyGoalMinutes === 'number' && parsed.dailyGoalMinutes > 0
        ? parsed.dailyGoalMinutes
        : base.dailyGoalMinutes,
    completedLessonIds: Array.isArray(parsed.completedLessonIds)
      ? Array.from(
          new Set(parsed.completedLessonIds.filter((x): x is string => typeof x === 'string'))
        )
      : [],
    passedExams: Array.isArray(parsed.passedExams)
      ? Array.from(
          new Set(
            parsed.passedExams.filter(
              (x): x is LevelId => typeof x === 'string' && VALID_LEVELS.has(x as LevelId)
            )
          )
        )
      : [],
    bestExamScores:
      parsed.bestExamScores && typeof parsed.bestExamScores === 'object'
        ? parsed.bestExamScores
        : {},
    examAttemptsByLevel:
      parsed.examAttemptsByLevel && typeof parsed.examAttemptsByLevel === 'object'
        ? parsed.examAttemptsByLevel
        : {},
    seenExamQuestionIds:
      parsed.seenExamQuestionIds && typeof parsed.seenExamQuestionIds === 'object'
        ? parsed.seenExamQuestionIds
        : {},
    practiceExamScores:
      parsed.practiceExamScores && typeof parsed.practiceExamScores === 'object'
        ? parsed.practiceExamScores
        : {},
    practiceExamAttempts:
      parsed.practiceExamAttempts && typeof parsed.practiceExamAttempts === 'object'
        ? parsed.practiceExamAttempts
        : {},
    speakingTestScores:
      parsed.speakingTestScores && typeof parsed.speakingTestScores === 'object'
        ? parsed.speakingTestScores
        : {},
    speakingTestAttempts:
      parsed.speakingTestAttempts && typeof parsed.speakingTestAttempts === 'object'
        ? parsed.speakingTestAttempts
        : {},
    examResultCards: sanitizeExamResultCards(parsed.examResultCards),
    masteredVocabularyWords: Array.isArray(parsed.masteredVocabularyWords)
      ? Array.from(
          new Set(
            parsed.masteredVocabularyWords
              .filter((x): x is string => typeof x === 'string' && x.trim().length > 0)
              .map((x) => x.trim().toLowerCase())
          )
        )
      : [],
    xp: typeof parsed.xp === 'number' && parsed.xp >= 0 ? parsed.xp : 0,
    dailyHistory:
      parsed.dailyHistory && typeof parsed.dailyHistory === 'object'
        ? parsed.dailyHistory
        : {},
    activeLevel,
    activeLessonId:
      typeof parsed.activeLessonId === 'string' && parsed.activeLessonId.trim()
        ? parsed.activeLessonId
        : `${activeLevel}-1`,
    lastView,
    certificateId:
      typeof parsed.certificateId === 'string' ? parsed.certificateId : null,
    certificateIssuedAt:
      typeof parsed.certificateIssuedAt === 'string'
        ? parsed.certificateIssuedAt
        : null,
    lastUpdatedAt:
      typeof parsed.lastUpdatedAt === 'string' ? parsed.lastUpdatedAt : null,
  };
}

export function loadProgressFromDevice(): UserProgress {
  if (typeof window === 'undefined') {
    return createInitialProgress();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createInitialProgress();
    }
    return sanitizeProgress(JSON.parse(raw));
  } catch {
    return createInitialProgress();
  }
}

function openProgressDb(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const request = window.indexedDB.open(IDB_NAME, 1);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function mirrorProgressToIndexedDb(progress: UserProgress): Promise<void> {
  const db = await openProgressDb();
  if (!db) return;
  try {
    await new Promise<void>((resolve) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      const store = tx.objectStore(IDB_STORE);
      store.put(progress, IDB_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // ignore IndexedDB mirror failures
  } finally {
    db.close();
  }
}

export async function hydrateProgressFromIndexedDbIfEmpty(): Promise<UserProgress | null> {
  if (typeof window === 'undefined') return null;
  try {
    const existingRaw = window.localStorage.getItem(STORAGE_KEY);
    if (existingRaw) {
      const parsed = sanitizeProgress(JSON.parse(existingRaw));
      if (parsed.xp > 0 || parsed.completedLessonIds.length > 0 || parsed.languageConfirmed) {
        return null;
      }
    }
  } catch {
    // continue to check IndexedDB
  }

  const db = await openProgressDb();
  if (!db) return null;
  try {
    const stored = await new Promise<unknown>((resolve) => {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const store = tx.objectStore(IDB_STORE);
      const req = store.get(IDB_KEY);
      req.onsuccess = () => resolve(req.result ?? null);
      req.onerror = () => resolve(null);
    });
    if (!stored) return null;
    const sanitized = sanitizeProgress(stored);
    if (
      sanitized.xp > 0 ||
      sanitized.completedLessonIds.length > 0 ||
      sanitized.languageConfirmed
    ) {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(sanitized));
      } catch {
        // ignore quota errors
      }
      return sanitized;
    }
    return null;
  } catch {
    return null;
  } finally {
    db.close();
  }
}

export function saveProgressToDevice(progress: UserProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // ignore quota errors
  }
  void mirrorProgressToIndexedDb(progress);
}

export async function clearDeviceProgress(): Promise<void> {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    window.localStorage.removeItem('cyf_english_progress_v1');
  } catch {
    // ignore storage errors
  }
  const db = await openProgressDb();
  if (db) {
    try {
      await new Promise<void>((resolve) => {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).clear();
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      });
    } catch {
      // ignore IndexedDB clear errors
    } finally {
      db.close();
    }
  }
}
