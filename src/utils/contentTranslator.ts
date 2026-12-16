import {
  getBuiltinBengaliCurriculumPack,
  getBuiltinBengaliExamPack,
  getBuiltinBengaliLessonPack,
} from '../data/bengaliContentPack';
import {
  getBuiltinHindiCurriculumPack,
  getBuiltinHindiExamPack,
  getBuiltinHindiLessonPack,
} from '../data/hindiContentPack';
import type { ModuleGroup } from '../data/curriculum';
import type { UiStrings } from '../data/i18n';
import {
  getLanguageSlug,
  isBengaliLanguageName,
  isEnglishLanguageName,
  isHindiLanguageName,
} from '../data/worldLanguages';
import type { ExamQuestion, ExamWritingTask, Lesson, LevelId } from '../types/learning';
import { isStaticLiveServerMode } from './localSpeechFallback';

export interface StaticContentBundle {
  curriculum?: Partial<Record<LevelId, Record<string, string>>>;
  lessons?: Record<string, Record<string, string>>;
  exams?: Partial<Record<LevelId, Record<string, string>>>;
}

const staticContentMemCache = new Map<string, StaticContentBundle | null>();

const CURRICULUM_PACK_PREFIX = 'cyf_curriculum_pack_v2:';
const LESSON_PACK_PREFIX = 'cyf_lesson_pack_v2:';
const EXAM_PACK_PREFIX = 'cyf_exam_pack_v2:';

export function getCurriculumCacheKey(languageName: string, levelId: LevelId): string {
  return `${CURRICULUM_PACK_PREFIX}${languageName.trim().toLowerCase()}:${levelId}`;
}

export function getLessonCacheKey(languageName: string, lessonId: string): string {
  return `${LESSON_PACK_PREFIX}${languageName.trim().toLowerCase()}:${lessonId}`;
}

export function getExamCacheKey(languageName: string, levelId: LevelId): string {
  return `${EXAM_PACK_PREFIX}${languageName.trim().toLowerCase()}:${levelId}`;
}

export function readContentPackCache(storageKey: string): Record<string, string> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(storageKey);
    return raw ? (JSON.parse(raw) as Record<string, string>) : {};
  } catch {
    return {};
  }
}

export function writeContentPackCache(
  storageKey: string,
  map: Record<string, string>
): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(map));
  } catch {
    // ignore storage quota errors
  }
}

export function getBuiltinCurriculumPack(
  languageName: string,
  levelId: LevelId
): Record<string, string> {
  if (isBengaliLanguageName(languageName)) {
    return getBuiltinBengaliCurriculumPack(levelId);
  }
  if (isHindiLanguageName(languageName)) {
    return getBuiltinHindiCurriculumPack(levelId);
  }
  return {};
}

export function getBuiltinLessonPack(
  languageName: string,
  lessonId: string
): Record<string, string> {
  if (isBengaliLanguageName(languageName)) {
    return getBuiltinBengaliLessonPack(lessonId);
  }
  if (isHindiLanguageName(languageName)) {
    return getBuiltinHindiLessonPack(lessonId);
  }
  return {};
}

export function getBuiltinExamPack(
  languageName: string,
  levelId: LevelId
): Record<string, string> {
  if (isBengaliLanguageName(languageName)) {
    return getBuiltinBengaliExamPack(levelId);
  }
  if (isHindiLanguageName(languageName)) {
    return getBuiltinHindiExamPack(levelId);
  }
  return {};
}

export async function fetchStaticContentPack(
  languageName: string,
  signal?: AbortSignal
): Promise<StaticContentBundle | null> {
  if (typeof window === 'undefined') return null;
  if (
    isEnglishLanguageName(languageName) ||
    isBengaliLanguageName(languageName) ||
    isHindiLanguageName(languageName)
  ) {
    return null;
  }
  const slug = getLanguageSlug(languageName);
  if (!slug) return null;
  if (staticContentMemCache.has(slug)) {
    return staticContentMemCache.get(slug) ?? null;
  }

  const candidates = isStaticLiveServerMode()
    ? [`./public/content/${encodeURIComponent(slug)}.json`]
    : [
        `./content/${encodeURIComponent(slug)}.json`,
        `./public/content/${encodeURIComponent(slug)}.json`,
      ];

  for (const url of candidates) {
    try {
      const resp = await fetch(url, { signal });
      if (!resp.ok) continue;
      const text = await resp.text();
      if (text.trimStart().startsWith('<')) continue;
      const data = JSON.parse(text) as StaticContentBundle;
      if (data && typeof data === 'object') {
        staticContentMemCache.set(slug, data);
        return data;
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        throw err;
      }
    }
  }

  staticContentMemCache.set(slug, null);
  return null;
}

export function buildCurriculumBatchItems(modules: ModuleGroup[]): {
  priority: Record<string, string>;
  remaining: Record<string, string>;
} {
  const priority: Record<string, string> = {};
  const remaining: Record<string, string> = {};

  modules.forEach((mod, modPos) => {
    priority[`mod:${mod.moduleIndex}:title`] = mod.moduleTitle;
    const grammarTitle = mod.lessons[0]?.grammar.title;
    if (grammarTitle) {
      priority[`mod:${mod.moduleIndex}:grammar`] = grammarTitle;
    }

    const bucket = modPos < 2 ? priority : remaining;
    for (const lesson of mod.lessons) {
      bucket[`lesson:${lesson.id}:title`] = lesson.title;
      bucket[`lesson:${lesson.id}:objective`] = lesson.objective;
    }
  });

  return { priority, remaining };
}

export function buildLessonBatchItems(lesson: Lesson): Record<string, string> {
  const items: Record<string, string> = {
    'meta.moduleTitle': lesson.moduleTitle,
    'meta.title': lesson.title,
    'meta.objective': lesson.objective,
    'grammar.title': lesson.grammar.title,
    'grammar.explanation': lesson.grammar.explanation,
    'grammar.correctExample': lesson.grammar.correctExample,
    'grammar.tip': lesson.grammar.tip,
    'dialogue.context': lesson.dialogue.context,
    'speak.contextNote': lesson.speakingPrompt.contextNote,
    'speak.targetSentence': lesson.speakingPrompt.targetSentence,
  };

  lesson.vocabulary.forEach((v, idx) => {
    items[`vocab.${idx}.wordMeaning`] = v.meaning;
    items[`vocab.${idx}.partOfSpeech`] = v.partOfSpeech;
    items[`vocab.${idx}.example`] = v.example;
  });

  lesson.dialogue.lines.forEach((line, idx) => {
    items[`dialogue.line.${idx}`] = line.text;
  });

  lesson.exercises.forEach((ex, idx) => {
    items[`ex.${idx}.prompt`] = ex.prompt;
    items[`ex.${idx}.explanation`] = ex.explanation;
  });

  return items;
}

export function buildExamBatchItems(
  questions: ExamQuestion[],
  writingTasks: ExamWritingTask[] = []
): Record<string, string> {
  const items: Record<string, string> = {};
  for (const q of questions) {
    items[`q.${q.id}.category`] = q.category;
    items[`q.${q.id}.prompt`] = q.prompt;
    if (q.passage) {
      items[`q.${q.id}.passage`] = q.passage;
    }
    items[`q.${q.id}.explanation`] = q.explanation;
  }
  for (const w of writingTasks) {
    items[`w.${w.id}.title`] = w.title;
    items[`w.${w.id}.prompt`] = w.prompt;
    items[`w.${w.id}.rubricHint`] = w.rubricHint;
  }
  return items;
}

export async function fetchTranslatedBatch(params: {
  items: Record<string, string>;
  targetLanguageName: string;
  countryName: string;
  signal?: AbortSignal;
}): Promise<Record<string, string>> {
  const { items, targetLanguageName, countryName, signal } = params;
  if (
    isEnglishLanguageName(targetLanguageName) ||
    Object.keys(items).length === 0 ||
    isStaticLiveServerMode()
  ) {
    return {};
  }

  try {
    const resp = await fetch('/api/translate-batch', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        targetLanguageName,
        countryName,
        items,
      }),
      signal,
    });

    if (resp.status === 404 || resp.status === 405) {
      return {};
    }

    const contentType = resp.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      return {};
    }

    if (!resp.ok) {
      const errPayload = await resp.json().catch(() => null);
      throw errPayload ?? new Error('Translation request failed');
    }

    const data = (await resp.json()) as { translatedMap?: Record<string, string> };
    return data.translatedMap ?? {};
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    if (err instanceof TypeError) {
      return {};
    }
    throw err;
  }
}

export function getFriendlyErrorMessage(
  payload: unknown,
  fallback: string,
  uiStrings: UiStrings
): string {
  const obj =
    payload && typeof payload === 'object'
      ? (payload as { errorCode?: string; error?: string; rateLimited?: boolean })
      : null;

  if (obj?.errorCode === 'HIGH_DEMAND') {
    return uiStrings.errors.highDemand;
  }
  if (obj?.errorCode === 'RATE_LIMITED' || obj?.rateLimited) {
    return uiStrings.errors.rateLimited;
  }

  const raw =
    typeof payload === 'string'
      ? payload
      : typeof obj?.error === 'string'
        ? obj.error
        : '';
  const lower = raw.toLowerCase();

  if (
    lower.includes('high demand') ||
    lower.includes('unavailable') ||
    lower.includes('503') ||
    lower.includes('timed out') ||
    lower.includes('temporary')
  ) {
    return uiStrings.errors.highDemand;
  }
  if (
    lower.includes('429') ||
    lower.includes('quota') ||
    lower.includes('resource_exhausted')
  ) {
    return uiStrings.errors.rateLimited;
  }

  if (raw.trim() && !lower.includes('unexpected server error')) {
    return raw.trim();
  }
  return fallback;
}
