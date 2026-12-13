import { ALL_LESSONS } from './curriculum';
import { getLocalBengaliMeaning } from './bengaliVocabDict';
import { deterministicShuffle } from './exams';
import type { LevelId } from '../types/learning';

export interface VocabularyCatalogEntry {
  id: string;
  word: string;
  normalizedWord: string;
  ipa: string;
  partOfSpeech: string;
  meaning: string;
  bengaliMeaning: string | null;
  example: string;
  levelId: LevelId;
  moduleIndex: number;
  moduleTitle: string;
  lessonId: string;
  lessonNumber: number;
  lessonTitle: string;
}

export interface VocabularyQuizQuestion {
  id: string;
  word: string;
  normalizedWord: string;
  ipa: string;
  partOfSpeech: string;
  example: string;
  options: string[];
  correctIndex: number;
  correctMeaning: string;
}

export type VocabularyFilterStatus = 'all' | 'to-study' | 'mastered';

const LEVEL_CATALOG_CACHE: Partial<Record<LevelId, VocabularyCatalogEntry[]>> = {};
let ALL_CATALOG_CACHE: VocabularyCatalogEntry[] | null = null;

function buildCatalog(): VocabularyCatalogEntry[] {
  if (ALL_CATALOG_CACHE) return ALL_CATALOG_CACHE;

  const entries: VocabularyCatalogEntry[] = [];
  const seenPerLevel = new Set<string>();

  for (const lesson of ALL_LESSONS) {
    for (const item of lesson.vocabulary) {
      const normalized = item.word.trim().toLowerCase();
      if (!normalized) continue;
      const levelWordKey = `${lesson.levelId}:${normalized}`;
      if (seenPerLevel.has(levelWordKey)) continue;
      seenPerLevel.add(levelWordKey);

      entries.push({
        id: levelWordKey,
        word: item.word.trim(),
        normalizedWord: normalized,
        ipa: item.ipa,
        partOfSpeech: item.partOfSpeech,
        meaning: item.meaning,
        bengaliMeaning: getLocalBengaliMeaning(item.word),
        example: item.example,
        levelId: lesson.levelId,
        moduleIndex: lesson.moduleIndex,
        moduleTitle: lesson.moduleTitle,
        lessonId: lesson.id,
        lessonNumber: lesson.lessonNumber,
        lessonTitle: lesson.title,
      });
    }
  }

  ALL_CATALOG_CACHE = entries;
  return entries;
}

export function getAllVocabularyEntries(): VocabularyCatalogEntry[] {
  return buildCatalog();
}

export function getVocabularyForLevel(
  level: LevelId | 'all'
): VocabularyCatalogEntry[] {
  const all = buildCatalog();
  if (level === 'all') return all;
  if (!LEVEL_CATALOG_CACHE[level]) {
    LEVEL_CATALOG_CACHE[level] = all.filter((entry) => entry.levelId === level);
  }
  return LEVEL_CATALOG_CACHE[level]!;
}

export function getDistinctPartsOfSpeech(entries: VocabularyCatalogEntry[]): string[] {
  const set = new Set<string>();
  for (const item of entries) {
    const clean = item.partOfSpeech.trim();
    if (clean) set.add(clean);
  }
  return Array.from(set).sort((a, b) => a.localeCompare(b));
}

export function filterVocabularyEntries(
  entries: VocabularyCatalogEntry[],
  opts: {
    query?: string;
    partOfSpeech?: string;
    moduleIndex?: number | 'all';
    status?: VocabularyFilterStatus;
    masteredWords?: string[];
  }
): VocabularyCatalogEntry[] {
  const q = (opts.query ?? '').trim().toLowerCase();
  const pos = (opts.partOfSpeech ?? 'all').toLowerCase();
  const mod = opts.moduleIndex ?? 'all';
  const status = opts.status ?? 'all';
  const masteredSet = new Set(
    (opts.masteredWords ?? []).map((w) => w.trim().toLowerCase())
  );

  return entries.filter((entry) => {
    if (mod !== 'all' && entry.moduleIndex !== mod) return false;
    if (pos !== 'all' && entry.partOfSpeech.toLowerCase() !== pos) return false;
    const isMastered = masteredSet.has(entry.normalizedWord);
    if (status === 'mastered' && !isMastered) return false;
    if (status === 'to-study' && isMastered) return false;
    if (!q) return true;
    return (
      entry.normalizedWord.includes(q) ||
      entry.meaning.toLowerCase().includes(q) ||
      entry.example.toLowerCase().includes(q) ||
      entry.lessonTitle.toLowerCase().includes(q) ||
      entry.moduleTitle.toLowerCase().includes(q) ||
      (entry.bengaliMeaning?.toLowerCase().includes(q) ?? false)
    );
  });
}

export function buildVocabularyQuiz(
  level: LevelId | 'all',
  attemptSeed: number = 1,
  count: number = 10
): VocabularyQuizQuestion[] {
  const levelPool = getVocabularyForLevel(level);
  const fullPool = getAllVocabularyEntries();
  const shuffledTargets = deterministicShuffle(
    levelPool,
    `vocab-quiz:${level}:attempt-${attemptSeed}`
  );
  const selected = shuffledTargets.slice(0, Math.min(count, shuffledTargets.length));

  return selected.map((entry, idx) => {
    const distractorsPool = deterministicShuffle(
      fullPool.filter(
        (candidate) =>
          candidate.normalizedWord !== entry.normalizedWord &&
          candidate.meaning.trim().toLowerCase() !== entry.meaning.trim().toLowerCase()
      ),
      `vocab-distractors:${entry.id}:attempt-${attemptSeed}:${idx}`
    );

    const uniqueMeanings: string[] = [entry.meaning];
    const seenMeaning = new Set<string>([entry.meaning.trim().toLowerCase()]);
    for (const d of distractorsPool) {
      const norm = d.meaning.trim().toLowerCase();
      if (!seenMeaning.has(norm)) {
        seenMeaning.add(norm);
        uniqueMeanings.push(d.meaning);
      }
      if (uniqueMeanings.length === 4) break;
    }

    const orderedOptions = deterministicShuffle(
      uniqueMeanings,
      `vocab-opts:${entry.id}:attempt-${attemptSeed}`
    );
    const correctIndex = orderedOptions.indexOf(entry.meaning);

    return {
      id: `${entry.id}-quiz-${attemptSeed}-${idx}`,
      word: entry.word,
      normalizedWord: entry.normalizedWord,
      ipa: entry.ipa,
      partOfSpeech: entry.partOfSpeech,
      example: entry.example,
      options: orderedOptions,
      correctIndex: correctIndex >= 0 ? correctIndex : 0,
      correctMeaning: entry.meaning,
    };
  });
}
