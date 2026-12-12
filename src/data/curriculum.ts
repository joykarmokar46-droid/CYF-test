import type { Lesson, LevelId, VocabItem } from '../types/learning';
import {
  BEGINNER_EXTRA_THEMES,
  BEGINNER_MODULES,
  type CompactModule,
  type ModuleBlueprint,
  type ModuleThemeSpec,
} from './beginnerIntermediateSeeds';
import { BEGINNER_MODULES_4_TO_10 } from './beginnerModulesRemaining';
import { INTERMEDIATE_MODULES } from './intermediateModules';
import { EXPERT_MODULES } from './expertModules';
import { ADVANCED_MODULES } from './advancedModules';

function hashSeed(seed: string): number {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function orderOptionsDeterministically(seed: string, options: string[]): string[] {
  if (options.length <= 1) return options;
  const copy = [...options];
  let state = hashSeed(seed);
  for (let i = copy.length - 1; i > 0; i -= 1) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const j = state % (i + 1);
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

function expandBlueprintModule(
  levelId: LevelId,
  moduleIndex: number,
  globalStart: number,
  xpReward: number,
  durationMinutes: number,
  mod: ModuleBlueprint
): Lesson[] {
  return mod.lessons.map((item, idx) => {
    const lessonNumber = (moduleIndex - 1) * 10 + (idx + 1);
    const globalNumber = globalStart + lessonNumber - 1;
    const id = `${levelId}-${lessonNumber}`;

    return {
      id,
      levelId,
      lessonNumber,
      globalNumber,
      moduleIndex,
      moduleTitle: mod.moduleTitle,
      title: item.title,
      objective: item.objective,
      durationMinutes,
      xpReward,
      grammar: mod.grammar,
      vocabulary: [...item.vocabPair, ...mod.sharedVocab],
      dialogue: mod.dialogue,
      exercises: [
        {
          id: `${id}-ex1`,
          type: 'multiple-choice',
          prompt: item.exerciseQuestion.prompt,
          options: orderOptionsDeterministically(`${id}-ex1`, item.exerciseQuestion.options),
          correctAnswer: item.exerciseQuestion.correct,
          explanation: item.exerciseQuestion.explanation,
        },
        ...mod.extraExercises.map((ex, exIdx) => ({
          id: `${id}-ex${exIdx + 2}`,
          type: ex.type,
          prompt: ex.prompt,
          options: orderOptionsDeterministically(`${id}-ex${exIdx + 2}`, ex.options),
          correctAnswer: ex.correctAnswer,
          explanation: ex.explanation,
        })),
      ],
      speakingPrompt: {
        targetSentence: item.targetSentence,
        contextNote: item.contextNote,
        focusSounds: item.focusSounds,
      },
    };
  });
}

function expandThemeSpecModule(
  levelId: LevelId,
  moduleIndex: number,
  globalStart: number,
  xpReward: number,
  durationMinutes: number,
  mod: ModuleThemeSpec
): Lesson[] {
  return mod.topics.map((item, idx) => {
    const lessonNumber = (moduleIndex - 1) * 10 + (idx + 1);
    const globalNumber = globalStart + lessonNumber - 1;
    const id = `${levelId}-${lessonNumber}`;

    return {
      id,
      levelId,
      lessonNumber,
      globalNumber,
      moduleIndex,
      moduleTitle: mod.moduleTitle,
      title: item.title,
      objective: item.objective,
      durationMinutes,
      xpReward,
      grammar: mod.grammar,
      vocabulary: [item.word1, item.word2, ...mod.sharedVocab],
      dialogue: mod.dialogue,
      exercises: [
        {
          id: `${id}-ex1`,
          type: 'multiple-choice',
          prompt: item.qPrompt,
          options: orderOptionsDeterministically(`${id}-ex1`, item.qOptions),
          correctAnswer: item.qCorrect,
          explanation: item.qExplain,
        },
        ...mod.extraExercises.map((ex, exIdx) => ({
          id: `${id}-ex${exIdx + 2}`,
          type: ex.type,
          prompt: ex.prompt,
          options: orderOptionsDeterministically(`${id}-ex${exIdx + 2}`, ex.options),
          correctAnswer: ex.correctAnswer,
          explanation: ex.explanation,
        })),
      ],
      speakingPrompt: {
        targetSentence: item.targetSentence,
        contextNote: `Focus on steady rhythm and clear ending consonants in "${item.title}".`,
        focusSounds: ['/θ/', '/r/', '/s/'],
      },
    };
  });
}

function toVocab(tuple: [string, string, string, string, string]): VocabItem {
  return {
    word: tuple[0],
    ipa: tuple[1],
    partOfSpeech: tuple[2],
    meaning: tuple[3],
    example: tuple[4],
  };
}

function expandCompactModule(
  levelId: LevelId,
  moduleIndex: number,
  globalStart: number,
  xpReward: number,
  durationMinutes: number,
  mod: CompactModule
): Lesson[] {
  return mod.topics.map((item, idx) => {
    const lessonNumber = (moduleIndex - 1) * 10 + (idx + 1);
    const globalNumber = globalStart + lessonNumber - 1;
    const id = `${levelId}-${lessonNumber}`;

    return {
      id,
      levelId,
      lessonNumber,
      globalNumber,
      moduleIndex,
      moduleTitle: mod.moduleTitle,
      title: item.title,
      objective: item.objective,
      durationMinutes,
      xpReward,
      grammar: mod.grammar,
      vocabulary: [toVocab(item.w1), toVocab(item.w2), ...mod.sharedVocab],
      dialogue: mod.dialogue,
      exercises: [
        {
          id: `${id}-ex1`,
          type: 'multiple-choice',
          prompt: item.q[0],
          options: orderOptionsDeterministically(`${id}-ex1`, item.q[1]),
          correctAnswer: item.q[2],
          explanation: item.q[3],
        },
        ...mod.extraExercises.map((ex, exIdx) => ({
          id: `${id}-ex${exIdx + 2}`,
          type: ex.type,
          prompt: ex.prompt,
          options: orderOptionsDeterministically(`${id}-ex${exIdx + 2}`, ex.options),
          correctAnswer: ex.correctAnswer,
          explanation: ex.explanation,
        })),
      ],
      speakingPrompt: {
        targetSentence: item.targetSentence,
        contextNote: `Articulate key terms clearly for ${mod.moduleTitle}.`,
        focusSounds: ['stress', 'cadence', 'clarity'],
      },
    };
  });
}

const BEGINNER_LESSONS: Lesson[] = [
  ...expandBlueprintModule('beginner', 1, 1, 25, 8, BEGINNER_MODULES[0]),
  ...expandBlueprintModule('beginner', 2, 1, 25, 8, BEGINNER_MODULES[1]),
  ...expandThemeSpecModule('beginner', 3, 1, 25, 8, BEGINNER_EXTRA_THEMES[0]),
  ...BEGINNER_MODULES_4_TO_10.flatMap((mod, i) =>
    expandCompactModule('beginner', i + 4, 1, 25, 8, mod)
  ),
];

const INTERMEDIATE_LESSONS: Lesson[] = INTERMEDIATE_MODULES.flatMap((mod, i) =>
  expandCompactModule('intermediate', i + 1, 101, 35, 10, mod)
);

const EXPERT_LESSONS: Lesson[] = EXPERT_MODULES.flatMap((mod, i) =>
  expandCompactModule('expert', i + 1, 201, 45, 12, mod)
);

const ADVANCED_LESSONS: Lesson[] = ADVANCED_MODULES.flatMap((mod, i) =>
  expandCompactModule('advanced', i + 1, 301, 60, 15, mod)
);

export const CURRICULUM_BY_LEVEL: Record<LevelId, Lesson[]> = {
  beginner: BEGINNER_LESSONS,
  intermediate: INTERMEDIATE_LESSONS,
  expert: EXPERT_LESSONS,
  advanced: ADVANCED_LESSONS,
};

export const ALL_LESSONS: Lesson[] = [
  ...BEGINNER_LESSONS,
  ...INTERMEDIATE_LESSONS,
  ...EXPERT_LESSONS,
  ...ADVANCED_LESSONS,
];

const LESSON_INDEX = new Map<string, Lesson>(
  ALL_LESSONS.map((lesson) => [lesson.id, lesson])
);

export function getLessonsByLevel(level: LevelId): Lesson[] {
  return CURRICULUM_BY_LEVEL[level];
}

export function getLessonById(id: string): Lesson | undefined {
  return LESSON_INDEX.get(id);
}

export interface ModuleGroup {
  moduleIndex: number;
  moduleTitle: string;
  lessons: Lesson[];
}

export function getModulesForLevel(level: LevelId): ModuleGroup[] {
  const lessons = CURRICULUM_BY_LEVEL[level];
  const groups = new Map<number, ModuleGroup>();

  for (const lesson of lessons) {
    const existing = groups.get(lesson.moduleIndex);
    if (existing) {
      existing.lessons.push(lesson);
    } else {
      groups.set(lesson.moduleIndex, {
        moduleIndex: lesson.moduleIndex,
        moduleTitle: lesson.moduleTitle,
        lessons: [lesson],
      });
    }
  }

  return Array.from(groups.values()).sort((a, b) => a.moduleIndex - b.moduleIndex);
}
