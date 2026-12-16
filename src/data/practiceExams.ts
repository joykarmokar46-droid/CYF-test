import type {
  ExamQuestion,
  LevelId,
  PracticeExam,
  PracticeExamSummary,
} from '../types/learning';
import { CURRICULUM_BY_LEVEL } from './curriculum';
import { getPracticeWritingTasks } from './examWritingTasks';
import { deterministicShuffle, getLevelExamPool } from './exams';

export const PRACTICE_EXAMS_PER_LEVEL = 100;
export const TOTAL_PRACTICE_EXAMS = 400;

const LEVEL_GLOBAL_OFFSET: Record<LevelId, number> = {
  beginner: 0,
  intermediate: 100,
  expert: 200,
  advanced: 300,
};

export function getPracticeExamId(levelId: LevelId, examNumber: number): string {
  return `${levelId}-practice-${examNumber}`;
}

export function getPracticeExamSummaries(levelId: LevelId): PracticeExamSummary[] {
  const lessons = CURRICULUM_BY_LEVEL[levelId];
  const offset = LEVEL_GLOBAL_OFFSET[levelId];
  return lessons.map((lesson, idx) => {
    const examNumber = idx + 1;
    return {
      id: getPracticeExamId(levelId, examNumber),
      levelId,
      examNumber,
      globalNumber: offset + examNumber,
      moduleIndex: lesson.moduleIndex,
      moduleTitle: lesson.moduleTitle,
      title: lesson.title,
      objective: lesson.objective,
      lessonId: lesson.id,
    };
  });
}

export function getAllPracticeExamSummaries(): PracticeExamSummary[] {
  return [
    ...getPracticeExamSummaries('beginner'),
    ...getPracticeExamSummaries('intermediate'),
    ...getPracticeExamSummaries('expert'),
    ...getPracticeExamSummaries('advanced'),
  ];
}

function buildFourOptionQuestion(
  id: string,
  category: ExamQuestion['category'],
  prompt: string,
  correctOption: string,
  distractors: string[],
  explanation: string,
  seed: string,
  passage?: string
): ExamQuestion {
  const cleanCorrect = correctOption.trim();
  const poolOpts = [cleanCorrect];
  for (const d of distractors) {
    const trimmed = d.trim();
    if (trimmed && !poolOpts.some((x) => x.toLowerCase() === trimmed.toLowerCase())) {
      poolOpts.push(trimmed);
    }
    if (poolOpts.length === 4) break;
  }
  const shuffled = deterministicShuffle(poolOpts, seed);
  return {
    id,
    category,
    prompt,
    passage,
    options: shuffled,
    correctIndex: Math.max(0, shuffled.indexOf(cleanCorrect)),
    explanation,
  };
}

export function getPracticeExam(
  levelId: LevelId,
  examNumber: number,
  attemptNumber = 1
): PracticeExam {
  const lessons = CURRICULUM_BY_LEVEL[levelId];
  const safeNum = Math.min(Math.max(1, Math.floor(examNumber)), lessons.length);
  const safeAttempt = Math.max(1, Math.floor(attemptNumber));
  const idx = safeNum - 1;
  const lesson = lessons[idx];
  const offset = LEVEL_GLOBAL_OFFSET[levelId];
  const examId = getPracticeExamId(levelId, safeNum);
  const pool = getLevelExamPool(levelId);

  const questions: ExamQuestion[] = [];

  // 1. Core lesson exercise or rotated pool exercise on retakes
  if (safeAttempt === 1 && lesson.exercises[0]) {
    const ex0 = lesson.exercises[0];
    questions.push(
      buildFourOptionQuestion(
        `${examId}-a${safeAttempt}-q1`,
        'Grammar',
        ex0.prompt,
        ex0.correctAnswer,
        ex0.options.filter((o) => o !== ex0.correctAnswer),
        ex0.explanation,
        `${examId}-a${safeAttempt}-q1`
      )
    );
  } else {
    const altPoolIdx = (idx + safeAttempt * 17) % pool.length;
    const altQ = pool[altPoolIdx];
    questions.push({
      ...altQ,
      id: `${examId}-a${safeAttempt}-q1`,
    });
  }

  // 2. Vocabulary word recognition from this lesson (rotates word index on retakes)
  const vocabIdx = (safeAttempt - 1) % lesson.vocabulary.length;
  const primaryVocab = lesson.vocabulary[vocabIdx] ?? lesson.vocabulary[0];
  const wordDistractors: string[] = [];
  for (let step = 1; wordDistractors.length < 3 && step < lessons.length; step += 1) {
    const other = lessons[(idx + step * (5 + safeAttempt)) % lessons.length]?.vocabulary[0]?.word;
    if (other && other.toLowerCase() !== primaryVocab.word.toLowerCase()) {
      wordDistractors.push(other);
    }
  }
  questions.push(
    buildFourOptionQuestion(
      `${examId}-a${safeAttempt}-q2`,
      'Vocabulary',
      `Choose the English word that means: "${primaryVocab.meaning}"`,
      primaryVocab.word,
      wordDistractors,
      `"${primaryVocab.word}" (${primaryVocab.ipa}) means "${primaryVocab.meaning}"`,
      `${examId}-a${safeAttempt}-q2`
    )
  );

  // 3. Module structure / grammar drill
  const drillPool = lesson.exercises.slice(1);
  const drillEx =
    drillPool.length > 0
      ? drillPool[(safeNum + safeAttempt - 1) % drillPool.length]
      : lesson.exercises[0];
  if (drillEx) {
    questions.push(
      buildFourOptionQuestion(
        `${examId}-a${safeAttempt}-q3`,
        'Structure',
        drillEx.prompt,
        drillEx.correctAnswer,
        drillEx.options.filter((o) => o !== drillEx.correctAnswer),
        drillEx.explanation,
        `${examId}-a${safeAttempt}-q3`
      )
    );
  }

  // 4. Context meaning check
  const contextVocab =
    lesson.vocabulary[(vocabIdx + 1) % lesson.vocabulary.length] ?? lesson.vocabulary[0];
  const meaningDistractors: string[] = [];
  for (let step = 1; meaningDistractors.length < 3 && step < lessons.length; step += 1) {
    const otherMeaning =
      lessons[(idx + step * (9 + safeAttempt)) % lessons.length]?.vocabulary[1]?.meaning;
    if (otherMeaning && otherMeaning !== contextVocab.meaning) {
      meaningDistractors.push(otherMeaning);
    }
  }
  questions.push(
    buildFourOptionQuestion(
      `${examId}-a${safeAttempt}-q4`,
      'Comprehension',
      `What does "${contextVocab.word}" mean in this sentence: "${contextVocab.example}"?`,
      contextVocab.meaning,
      meaningDistractors,
      `In this sentence, "${contextVocab.word}" means: ${contextVocab.meaning}`,
      `${examId}-a${safeAttempt}-q4`
    )
  );

  // 5. Stage Gate mastery challenge from the 212-item level pool (distinct per attempt)
  const challengeIdx = (idx * 3 + safeAttempt * 13 + 5) % pool.length;
  const challengeQ = pool[challengeIdx];
  const rotatedChallengeOpts = deterministicShuffle(
    challengeQ.options,
    `${examId}-a${safeAttempt}-q5`
  );
  const challengeCorrectText = challengeQ.options[challengeQ.correctIndex];
  questions.push({
    ...challengeQ,
    id: `${examId}-a${safeAttempt}-q5`,
    options: rotatedChallengeOpts,
    correctIndex: Math.max(0, rotatedChallengeOpts.indexOf(challengeCorrectText)),
  });

  const writingParts = getPracticeWritingTasks(
    levelId,
    lesson,
    safeNum,
    safeAttempt
  );

  return {
    id: examId,
    levelId,
    examNumber: safeNum,
    globalNumber: offset + safeNum,
    moduleIndex: lesson.moduleIndex,
    moduleTitle: lesson.moduleTitle,
    title: lesson.title,
    objective: lesson.objective,
    lessonId: lesson.id,
    questions,
    writingParts,
  };
}
