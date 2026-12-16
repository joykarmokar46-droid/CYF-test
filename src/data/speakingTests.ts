import type { LevelId } from '../types/learning';
import { CURRICULUM_BY_LEVEL } from './curriculum';
import {
  fitStoryToExact200Words,
  STORY_GENRES,
  type StoryGenre,
  type StorySeed,
} from './speakingStoriesPool';
import { ADVANCED_STORIES } from './stories/advancedStories';
import { BEGINNER_STORIES } from './stories/beginnerStories';
import { EXPERT_STORIES } from './stories/expertStories';
import { INTERMEDIATE_STORIES } from './stories/intermediateStories';
import { tokenizeScriptWords } from '../utils/speakingTestMatcher';

export { STORY_GENRES, type StoryGenre };

export const SPEAKING_TESTS_PER_LEVEL = 50;
export const TOTAL_SPEAKING_TESTS = 200;
export const SPEAKING_TEST_WORD_TARGET = 200;

export interface SpeakingTestItem {
  id: string;
  levelId: LevelId;
  testNumber: number; // 1..50 within level
  globalNumber: number; // 1..200 overall
  moduleIndex: number;
  moduleTitle: string;
  genre: StoryGenre;
  title: string;
  focusArea: string;
  wordCount: number;
  script: string;
}

const LEVEL_OFFSETS: Record<LevelId, number> = {
  beginner: 0,
  intermediate: 50,
  expert: 100,
  advanced: 150,
};

const STORIES_BY_LEVEL: Record<LevelId, StorySeed[]> = {
  beginner: BEGINNER_STORIES,
  intermediate: INTERMEDIATE_STORIES,
  expert: EXPERT_STORIES,
  advanced: ADVANCED_STORIES,
};

const SPEAKING_TESTS_CACHE: Partial<Record<LevelId, SpeakingTestItem[]>> = {};

export function getSpeakingTestsForLevel(levelId: LevelId): SpeakingTestItem[] {
  const cached = SPEAKING_TESTS_CACHE[levelId];
  if (cached) return cached;

  const lessons = CURRICULUM_BY_LEVEL[levelId];
  const stories = STORIES_BY_LEVEL[levelId];
  const offset = LEVEL_OFFSETS[levelId];
  const tests: SpeakingTestItem[] = [];

  for (let i = 0; i < SPEAKING_TESTS_PER_LEVEL; i += 1) {
    const lessonA = lessons[i * 2] ?? lessons[lessons.length - 1];
    const seed = stories[i];
    const testNumber = i + 1;
    const globalNumber = offset + testNumber;

    const script = fitStoryToExact200Words(seed.p1, seed.p2, seed.p3, seed.genre, levelId);
    const wordCount = tokenizeScriptWords(script).length;

    tests.push({
      id: `${levelId}-speaking-${testNumber}`,
      levelId,
      testNumber,
      globalNumber,
      moduleIndex: lessonA.moduleIndex,
      moduleTitle: lessonA.moduleTitle,
      genre: seed.genre,
      title: seed.title,
      focusArea: lessonA.grammar.title,
      wordCount,
      script,
    });
  }

  SPEAKING_TESTS_CACHE[levelId] = tests;
  return tests;
}

export function getAllSpeakingTests(): SpeakingTestItem[] {
  return [
    ...getSpeakingTestsForLevel('beginner'),
    ...getSpeakingTestsForLevel('intermediate'),
    ...getSpeakingTestsForLevel('expert'),
    ...getSpeakingTestsForLevel('advanced'),
  ];
}

export function getSpeakingTestById(id: string): SpeakingTestItem | undefined {
  return getAllSpeakingTests().find((item) => item.id === id);
}
