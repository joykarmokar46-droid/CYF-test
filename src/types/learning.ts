import type { BangladeshLanguageId } from '../data/bangladeshLanguages';

export type LevelId = 'beginner' | 'intermediate' | 'expert' | 'advanced';
export type AppLanguage = 'bn' | 'en';
export type SavedAppView =
  | 'roadmap'
  | 'curriculum'
  | 'lesson'
  | 'vocabulary'
  | 'speaking'
  | 'exams'
  | 'certificate';

export interface LevelMeta {
  id: LevelId;
  order: number;
  title: string;
  shortLabel: string;
  cefrBand: string;
  subtitle: string;
  description: string;
  lessonCount: number;
  imagePath: string;
  accentColor: string;
  examTitle: string;
  passThreshold: number;
  focusAreas: string[];
}

export interface VocabItem {
  word: string;
  ipa: string;
  partOfSpeech: string;
  meaning: string;
  example: string;
}

export interface GrammarRule {
  title: string;
  formula: string;
  explanation: string;
  correctExample: string;
  commonMistake: string;
  tip: string;
}

export interface PracticeExercise {
  id: string;
  type: 'multiple-choice' | 'fill-blank' | 'sentence-order';
  prompt: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export interface Lesson {
  id: string;
  levelId: LevelId;
  lessonNumber: number; // 1 to 100 within level
  globalNumber: number; // 1 to 400 overall
  moduleIndex: number; // 1 to 10
  moduleTitle: string;
  title: string;
  objective: string;
  durationMinutes: number;
  xpReward: number;
  grammar: GrammarRule;
  vocabulary: VocabItem[];
  dialogue: {
    context: string;
    lines: { speaker: string; text: string }[];
  };
  exercises: PracticeExercise[];
  speakingPrompt: {
    targetSentence: string;
    contextNote: string;
    focusSounds: string[];
  };
}

export interface ExamQuestion {
  id: string;
  category: 'Grammar' | 'Vocabulary' | 'Structure' | 'Comprehension';
  prompt: string;
  passage?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export type ExamCategory = ExamQuestion['category'] | 'Writing';

export type WritingTaskType =
  | 'topic'
  | 'experience'
  | 'dialogue'
  | 'opinion';

export interface ExamWritingTask {
  id: string;
  partNumber: 1 | 2 | 3 | 4;
  taskType: WritingTaskType;
  title: string;
  prompt: string;
  contextText?: string;
  topicKeywords: string[];
  minLines: number;
  minWords: number;
  maxMarks: number;
  modelAnswer: string;
  rubricHint: string;
}

export interface GrammarCheckFinding {
  status: 'correct' | 'incorrect';
  category:
    | 'Verb Tense'
    | 'Subject-Verb Agreement'
    | 'Auxiliary / Modal Verb'
    | 'Grammar & Articles'
    | 'Sentence Mechanics';
  excerpt?: string;
  correction?: string;
  message: string;
}

export interface WritingTaskAttemptReview {
  taskId: string;
  partNumber: 1 | 2 | 3 | 4;
  title: string;
  prompt: string;
  responseText: string;
  linesWritten: number;
  minLines: number;
  wordCount: number;
  minWords: number;
  marksEarned: number;
  maxMarks: number;
  grammarMarks: number;
  lineMarks: number;
  topicMarks: number;
  scorePercent: number;
  passed: boolean;
  grammarCorrect: boolean;
  findings: GrammarCheckFinding[];
  feedback: string;
  modelAnswer: string;
  evaluatedBy?: 'ai' | 'local';
}

export interface CategoryAccuracy {
  category: ExamCategory;
  correct: number;
  total: number;
}

export interface SavedExamResultCard {
  id: string;
  kind: 'gate' | 'practice' | 'speaking';
  levelId: LevelId;
  examId: string;
  title: string;
  attemptNumber: number;
  scorePercent: number;
  correctCount: number;
  totalCount: number;
  passed: boolean;
  attemptedAt: string;
  categoryBreakdown?: CategoryAccuracy[];
  isBackfilled?: boolean;
}

export interface ExamAttemptResult {
  levelId: LevelId;
  scorePercent: number;
  correctCount: number;
  totalCount: number;
  passed: boolean;
  attemptedAt: string;
  breakdown: {
    questionId: string;
    category: ExamQuestion['category'];
    selectedIndex: number;
    correctIndex: number;
    isCorrect: boolean;
    explanation: string;
  }[];
  writingBreakdown?: WritingTaskAttemptReview[];
}

export interface PracticeExam {
  id: string;
  levelId: LevelId;
  examNumber: number;
  globalNumber: number;
  moduleIndex: number;
  moduleTitle: string;
  title: string;
  objective: string;
  lessonId: string;
  questions: ExamQuestion[];
  writingParts?: ExamWritingTask[];
}

export interface PracticeExamSummary {
  id: string;
  levelId: LevelId;
  examNumber: number;
  globalNumber: number;
  moduleIndex: number;
  moduleTitle: string;
  title: string;
  objective: string;
  lessonId: string;
}

export interface DailyActivity {
  date: string; // YYYY-MM-DD
  lessonsCompleted: number;
  minutesStudied: number;
  xpEarned: number;
  speakingSessions: number;
}

export interface UserProgress {
  learnerName: string;
  language: AppLanguage;
  motherLanguage: BangladeshLanguageId;
  selectedCountry: string;
  selectedLanguageName: string;
  languageConfirmed: boolean;
  dailyGoalMinutes: number;
  completedLessonIds: string[];
  bestExamScores: Partial<Record<LevelId, number>>;
  passedExams: LevelId[];
  examAttemptsByLevel: Partial<Record<LevelId, number>>;
  seenExamQuestionIds: Partial<Record<LevelId, string[]>>;
  practiceExamScores: Record<string, number>;
  practiceExamAttempts: Record<string, number>;
  speakingTestScores: Record<string, number>;
  speakingTestAttempts: Record<string, number>;
  examResultCards: SavedExamResultCard[];
  masteredVocabularyWords: string[];
  xp: number;
  dailyHistory: Record<string, DailyActivity>;
  certificateId: string | null;
  certificateIssuedAt: string | null;
  activeLevel: LevelId;
  activeLessonId: string;
  lastView: SavedAppView;
  lastUpdatedAt: string | null;
}

export interface PronunciationFeedback {
  transcript: string;
  accuracyScore: number;
  fluencyScore: number;
  clarityScore: number;
  overallScore: number;
  wordAnalysis: {
    word: string;
    status: 'clear' | 'needs-focus' | 'missed';
    note: string;
  }[];
  actionableTips: string[];
  encouragingNote: string;
}
