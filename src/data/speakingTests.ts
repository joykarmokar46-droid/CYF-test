import type { Lesson, LevelId } from '../types/learning';
import { CURRICULUM_BY_LEVEL } from './curriculum';
import { tokenizeScriptWords } from '../utils/speakingTestMatcher';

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

const LEVEL_CLOSING_BLOCKS: Record<LevelId, string[]> = {
  beginner: [
    'Every clear sentence builds real confidence when we speak slowly, breathe calmly, and pronounce each final sound with steady rhythm.',
    'Daily aloud reading trains our voice, strengthens listening comprehension, and helps everyday English conversations feel natural, polite, and clear.',
    'When we repeat practical phrases at a balanced pace, friends, classmates, and colleagues understand our message immediately without hesitation.',
    'Consistent speaking practice turns simple vocabulary into lasting fluency, preparing us step by step for confident conversations everywhere.',
  ],
  intermediate: [
    'Clear workplace communication relies on organized ideas, accurate verb tenses, and calm phrasing when responding to colleagues and clients.',
    'Practicing full passages aloud strengthens vocal pacing, reduces unnecessary pauses, and sharpens precision during meetings and interviews.',
    'When speakers connect examples smoothly with logical transitions, listeners stay engaged and follow every key recommendation effortlessly.',
    'Steady daily voice training transforms intermediate grammar knowledge into reliable spoken fluency across professional and social settings.',
  ],
  expert: [
    'Persuasive analytical speaking balances nuanced evidence with concise syntax so complex trade-offs remain crystal clear to any audience.',
    'Reading structured arguments aloud calibrates cadence, emphasis, and vocal projection while eliminating rushed phrasing under pressure.',
    'Precision in register and vocabulary empowers speakers to defend thoughtful positions calmly, address counterarguments fairly, and inspire agreement.',
    'Sustained oral practice turns sophisticated written fluency into commanding real-time expression across academic, leadership, and public forums.',
  ],
  advanced: [
    'Executive clarity demands decisive framing, disciplined brevity, and calm authority when presenting high-stakes recommendations to senior stakeholders.',
    'Delivering structured briefings aloud refines vocal poise, strategic pacing, and measured emphasis across pivotal decision points and reviews.',
    'When leaders articulate outcomes, safeguards, and accountability plainly, cross-functional teams align rapidly around shared priorities and measurable milestones.',
    'Deliberate spoken rehearsal bridges strategic thinking and charismatic delivery, ensuring every word carries lasting institutional credibility.',
  ],
};

const EXACT_CLOSING_SENTENCES: Record<number, string> = {
  1: 'Speak.',
  2: 'Speak clearly.',
  3: 'Keep practicing daily.',
  4: 'Speak clearly every day.',
  5: 'Practice brings lasting speaking confidence.',
  6: 'Clear daily practice builds real fluency.',
  7: 'Read every single word aloud with confidence.',
  8: 'Consistent voice practice makes your English sound natural.',
  9: 'Speak at a steady pace and pronounce each word.',
  10: 'Daily speaking practice turns new vocabulary into confident real communication.',
  11: 'Take a calm breath and deliver every final sentence with clarity.',
  12: 'Balanced rhythm and clear ending sounds help listeners follow your message easily.',
  13: 'Reading full passages aloud strengthens memory, improves pronunciation, and builds authentic vocal fluency.',
  14: 'Keep your pace steady, pronounce each word distinctly, and trust your daily speaking progress.',
  15: 'Every complete passage you read aloud brings your English closer to effortless, confident real-world fluency.',
  16: 'Stay relaxed, speak each word clearly, and let regular practice strengthen your everyday English confidence.',
  17: 'When you speak with patience and clarity, every sentence carries natural rhythm and strong professional meaning.',
  18: 'Consistent aloud rehearsal helps you connect grammar and vocabulary smoothly without hesitating during important real conversations.',
  19: 'Focus on crisp consonants, natural pauses, and steady breathing as you complete this full English speaking passage.',
  20: 'Reading structured English aloud every day strengthens your voice, sharpens your phrasing, and prepares you for confident fluency.',
};

function sanitizeProse(text: string): string {
  const cleaned = text
    .replace(/&/g, ' and ')
    .replace(/\+/g, ' plus ')
    .replace(/=/g, ' equals ')
    .replace(/→|->/g, ' leads to ')
    .replace(/[\u2014\u2013]/g, ', ')
    .replace(/\([^)]*\)/g, '')
    .replace(/["'\u2018\u2019\u201C\u201D]([.,!?;:\-]+)["'\u2018\u2019\u201C\u201D]/g, 'marks')
    .replace(/[/_*`#%~|]/g, ' ')
    .replace(/\s+([.,!?;:])/g, '$1')
    .replace(/([.,!?;:])\1+/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
  return cleaned
    .split(/\s+/)
    .filter((w) => /[a-z0-9]/i.test(w))
    .join(' ');
}

function ensureSentenceEnd(text: string): string {
  const clean = sanitizeProse(text);
  if (!clean) return '';
  return /[.!?]$/.test(clean) ? clean : `${clean}.`;
}

function wordLen(text: string): number {
  return text.split(/\s+/).filter(Boolean).length;
}

function takeSentencesUpTo(sentences: string[], maxWords: number): string[] {
  const picked: string[] = [];
  let total = 0;
  for (const s of sentences) {
    const clean = ensureSentenceEnd(s);
    if (!clean) continue;
    const len = wordLen(clean);
    if (len === 0) continue;
    if (total + len <= maxWords) {
      picked.push(clean);
      total += len;
    }
  }
  return picked;
}

function buildExact200WordScript(
  levelId: LevelId,
  testNumber: number,
  lessonA: Lesson,
  lessonB: Lesson
): string {
  const vocabA = lessonA.vocabulary.slice(0, 3);
  const vocabB = lessonB.vocabulary.slice(0, 3);
  const dialogueLinesA = lessonA.dialogue.lines.slice(0, 2).map((l) => l.text);
  const dialogueLinesB = lessonB.dialogue.lines.slice(0, 2).map((l) => l.text);

  const p1Pool = [
    `Welcome to speaking test ${testNumber}, where our focus today is ${lessonA.title} and ${lessonB.title}.`,
    lessonA.objective,
    lessonA.speakingPrompt.targetSentence,
    lessonA.grammar.correctExample,
    ...vocabA.map((v) => v.example),
    ...dialogueLinesA,
  ];

  const p2Pool = [
    `In the second part of this passage, we apply ${lessonB.title} in real conversation.`,
    lessonB.objective,
    lessonB.speakingPrompt.targetSentence,
    lessonB.grammar.correctExample,
    ...vocabB.map((v) => v.example),
    ...dialogueLinesB,
    lessonA.grammar.tip,
    lessonB.grammar.tip,
  ];

  const p1Sentences = takeSentencesUpTo(p1Pool, 72);
  const p2Sentences = takeSentencesUpTo(p2Pool, 74);

  const usedSoFar = wordLen(p1Sentences.join(' ')) + wordLen(p2Sentences.join(' '));
  const targetP3Words = SPEAKING_TEST_WORD_TARGET - usedSoFar;

  const p3Sentences: string[] = [];
  let p3Count = 0;
  const closingPool = LEVEL_CLOSING_BLOCKS[levelId];
  let poolIdx = 0;

  while (targetP3Words - p3Count > 20 && poolIdx < 12) {
    const candidate = ensureSentenceEnd(closingPool[poolIdx % closingPool.length]);
    const len = wordLen(candidate);
    if (p3Count + len <= targetP3Words - 4) {
      p3Sentences.push(candidate);
      p3Count += len;
    } else if (poolIdx >= closingPool.length) {
      break;
    }
    poolIdx += 1;
  }

  let remainder = targetP3Words - p3Count;
  while (remainder > 20) {
    const filler = EXACT_CLOSING_SENTENCES[12];
    p3Sentences.push(filler);
    p3Count += wordLen(filler);
    remainder = targetP3Words - p3Count;
  }

  if (remainder >= 1 && EXACT_CLOSING_SENTENCES[remainder]) {
    p3Sentences.push(EXACT_CLOSING_SENTENCES[remainder]);
    p3Count += remainder;
  }

  const finalScript = [
    p1Sentences.join(' '),
    p2Sentences.join(' '),
    p3Sentences.join(' '),
  ]
    .filter(Boolean)
    .join('\n\n');

  // Guaranteed invariant check during generation
  const tokens = tokenizeScriptWords(finalScript);
  if (tokens.length !== SPEAKING_TEST_WORD_TARGET) {
    // Adjust if multi-sentence edge case occurs
    const diff = SPEAKING_TEST_WORD_TARGET - tokens.length;
    if (diff > 0 && diff <= 20 && EXACT_CLOSING_SENTENCES[diff]) {
      return `${finalScript} ${EXACT_CLOSING_SENTENCES[diff]}`;
    }
  }

  return finalScript;
}

const SPEAKING_TESTS_CACHE: Partial<Record<LevelId, SpeakingTestItem[]>> = {};

export function getSpeakingTestsForLevel(levelId: LevelId): SpeakingTestItem[] {
  const cached = SPEAKING_TESTS_CACHE[levelId];
  if (cached) return cached;

  const lessons = CURRICULUM_BY_LEVEL[levelId];
  const offset = LEVEL_OFFSETS[levelId];
  const tests: SpeakingTestItem[] = [];

  for (let i = 0; i < SPEAKING_TESTS_PER_LEVEL; i += 1) {
    const lessonA = lessons[i * 2] ?? lessons[lessons.length - 1];
    const lessonB = lessons[i * 2 + 1] ?? lessonA;
    const testNumber = i + 1;
    const globalNumber = offset + testNumber;
    const script = buildExact200WordScript(levelId, testNumber, lessonA, lessonB);
    const wordCount = tokenizeScriptWords(script).length;

    tests.push({
      id: `${levelId}-speaking-${testNumber}`,
      levelId,
      testNumber,
      globalNumber,
      moduleIndex: lessonA.moduleIndex,
      moduleTitle: lessonA.moduleTitle,
      title: `${lessonA.title} & ${lessonB.title}`,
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
