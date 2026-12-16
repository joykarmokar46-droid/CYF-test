import type {
  ExamWritingTask,
  GrammarCheckFinding,
  LevelId,
  WritingTaskAttemptReview,
} from '../types/learning';

export const WRITING_PASS_THRESHOLD = 70;

export function countWritingWords(text: string): number {
  const cleaned = text.trim();
  if (!cleaned) return 0;
  return cleaned
    .split(/\s+/)
    .filter((token) => /[a-z0-9]/i.test(token))
    .length;
}

/**
 * Counts how many substantive lines or complete sentences the learner wrote.
 * Supports both line-break writing ("Line 1\nLine 2\nLine 3") and paragraph sentences ("Sent 1. Sent 2. Sent 3.").
 */
export function countWritingLines(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;

  const wordCount = countWritingWords(trimmed);
  if (wordCount === 0) return 0;

  const nonEmptyNewlines = trimmed
    .split(/\n+/)
    .map((line) => line.trim())
    .filter((line) => countWritingWords(line) >= 2).length;

  // Protect decimal numbers (e.g. 6.30, 3.5) and common abbreviations before splitting sentences
  const normalizedDots = trimmed
    .replace(/\b(Mr|Mrs|Ms|Dr|Prof|St|Jr|Sr)\./gi, '$1')
    .replace(/(\d)\.(\d)/g, '$1$2');

  const sentenceUnits = normalizedDots
    .split(/[.!?]+(?:\s+|$)/)
    .map((s) => s.trim())
    .filter((s) => countWritingWords(s) >= 2).length;

  const rawLines = Math.max(nonEmptyNewlines, sentenceUnits, 1);
  // Prevent 1-word-per-line spam from inflating line counts
  const maxCredibleLines = Math.max(1, Math.floor(wordCount / 3));
  return Math.min(rawLines, maxCredibleLines);
}

function normalizeToken(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[\u2018\u2019']/g, '')
    .replace(/[^a-z0-9]/g, '');
}

function tokenizeNormalizedWords(text: string): string[] {
  return text
    .trim()
    .split(/\s+/)
    .map(normalizeToken)
    .filter(Boolean);
}

function hasExcessiveRepetitionSpam(tokens: string[]): boolean {
  if (tokens.length < 6) return false;
  const counts = new Map<string, number>();
  for (const tok of tokens) {
    counts.set(tok, (counts.get(tok) ?? 0) + 1);
  }
  const maxFreq = Math.max(...counts.values());
  if (maxFreq / tokens.length > 0.48) return true;
  if (tokens.length >= 10 && counts.size < 4) return true;
  return false;
}

const PLURAL_BASE_VERBS =
  'go|come|work|study|play|live|like|want|need|make|take|speak|write|read|eat|walk|help|start|visit|know|see|think|feel|cook|teach|watch|wake|drink|drive';
const THIRD_SINGULAR_VERBS =
  'goes|comes|works|studies|plays|lives|likes|wants|needs|makes|takes|speaks|writes|reads|eats|walks|helps|starts|visits|knows|sees|thinks|feels|cooks|teaches|watches|wakes|drinks|drives';
const IRREGULAR_PAST_TOKENS =
  'went|came|ate|saw|wrote|spoke|took|gave|made|knew|heard|bought|thought|got|had|did|was|were|fell|broke|ran|began|drank|sang|swam|stole|drove';
const WRONG_PAST_PARTICIPLE_AFTER_HAVE =
  'went|came|ate|saw|wrote|spoke|took|gave|broke|ran|did|fell|began|drank|sang|swam|stole|drove|forgot';
const BASE_V_AFTER_BE =
  'go|come|eat|walk|study|write|speak|play|wait|sit|stand|listen|sleep|cook|drive|run|talk|read';

interface RuleSpec {
  pattern: RegExp;
  category: GrammarCheckFinding['category'];
  buildFinding: (match: RegExpExecArray) => Omit<GrammarCheckFinding, 'status'>;
  penalty: number;
}

const VERB_GRAMMAR_RULES: RuleSpec[] = [
  // 1. Wrong "to be" with I / we / they / you
  {
    pattern: /\b(I)\s+(is|are|were)\b/gi,
    category: 'Subject-Verb Agreement',
    penalty: 10,
    buildFinding: (m) => ({
      category: 'Subject-Verb Agreement',
      excerpt: m[0],
      correction: m[2].toLowerCase() === 'were' ? 'I was' : 'I am',
      message: `"${m[0]}" has incorrect subject-verb agreement; use "${m[2].toLowerCase() === 'were' ? 'I was' : 'I am'}".`,
    }),
  },
  {
    pattern: /\b(We|They|You)\s+(is|was|has|does)\b/gi,
    category: 'Subject-Verb Agreement',
    penalty: 10,
    buildFinding: (m) => {
      const subj = m[1];
      const v = m[2].toLowerCase();
      const fix = v === 'is' ? 'are' : v === 'was' ? 'were' : v === 'has' ? 'have' : 'do';
      return {
        category: 'Subject-Verb Agreement',
        excerpt: m[0],
        correction: `${subj} ${fix}`,
        message: `"${m[0]}" disagrees with plural/you subject; use "${subj} ${fix}".`,
      };
    },
  },
  {
    pattern: /\b(He|She|It)\s+(are|were|have|don't|dont)\b/gi,
    category: 'Subject-Verb Agreement',
    penalty: 10,
    buildFinding: (m) => {
      const subj = m[1];
      const v = m[2].toLowerCase();
      const fix =
        v === 'are'
          ? 'is'
          : v === 'were'
            ? 'was'
            : v === 'have'
              ? 'has'
              : "doesn't";
      return {
        category: 'Subject-Verb Agreement',
        excerpt: m[0],
        correction: `${subj} ${fix}`,
        message: `"${m[0]}" needs singular 3rd-person verb "${subj} ${fix}".`,
      };
    },
  },
  {
    pattern: new RegExp(
      `(?<!\\b(?:does|did|will|would|can|could|should|must|may|might|to|let|make|help)\\s+)\\b(He|She|It)\\s+(${PLURAL_BASE_VERBS})\\b`,
      'gi'
    ),
    category: 'Subject-Verb Agreement',
    penalty: 9,
    buildFinding: (m) => ({
      category: 'Subject-Verb Agreement',
      excerpt: m[0],
      correction: `${m[1]} ${m[2].toLowerCase()}s`,
      message: `3rd-person singular subject "${m[1]}" requires "-s/-es" on present verbs ("${m[0]}").`,
    }),
  },
  {
    pattern: new RegExp(`\\b(I|We|They|You)\\s+(${THIRD_SINGULAR_VERBS})\\b`, 'gi'),
    category: 'Subject-Verb Agreement',
    penalty: 9,
    buildFinding: (m) => ({
      category: 'Subject-Verb Agreement',
      excerpt: m[0],
      correction: `${m[1]} ${m[2].toLowerCase().replace(/(?:ies)$/, 'y').replace(/(?:es|s)$/, '')}`,
      message: `"${m[0]}" uses a singular -s verb ending with "${m[1]}"; use the base verb instead.`,
    }),
  },
  {
    pattern: /\b(?:everyone|everybody|someone|somebody|anyone|nobody)\s+(?:are|were|have)\b/gi,
    category: 'Subject-Verb Agreement',
    penalty: 8,
    buildFinding: (m) => ({
      category: 'Subject-Verb Agreement',
      excerpt: m[0],
      correction: m[0].replace(/\bare\b/i, 'is').replace(/\bwere\b/i, 'was').replace(/\bhave\b/i, 'has'),
      message: `Indefinite pronouns ("everyone/nobody") take singular verbs ("is / was / has").`,
    }),
  },

  // 2. Auxiliary & Modal Verb Rules
  {
    pattern: new RegExp(
      `\\b(did|didn't|did not|does|doesn't|does not|do|don't|do not)\\s+(${IRREGULAR_PAST_TOKENS}|goes|works|studies|likes|plays)\\b`,
      'gi'
    ),
    category: 'Auxiliary / Modal Verb',
    penalty: 10,
    buildFinding: (m) => ({
      category: 'Auxiliary / Modal Verb',
      excerpt: m[0],
      message: `After "${m[1]}", always use the base verb—not "${m[2]}" (e.g., "didn't go", "does not work").`,
    }),
  },
  {
    pattern: /\b(will|would|can|could|should|must|may|might)\s+to\s+([a-z]{2,})\b/gi,
    category: 'Auxiliary / Modal Verb',
    penalty: 9,
    buildFinding: (m) => ({
      category: 'Auxiliary / Modal Verb',
      excerpt: m[0],
      correction: `${m[1]} ${m[2]}`,
      message: `Modal verb "${m[1]}" is followed directly by the base verb without "to" ("${m[1]} ${m[2]}").`,
    }),
  },
  {
    pattern: new RegExp(
      `\\b(will|would|can|could|should|must|may|might)\\s+(${IRREGULAR_PAST_TOKENS}|${THIRD_SINGULAR_VERBS}|is|are|has)\\b`,
      'gi'
    ),
    category: 'Auxiliary / Modal Verb',
    penalty: 9,
    buildFinding: (m) => ({
      category: 'Auxiliary / Modal Verb',
      excerpt: m[0],
      message: `After modal verb "${m[1]}", always use the base verb form (not "${m[2]}").`,
    }),
  },
  {
    pattern: new RegExp(
      `\\b(have|has|had)\\s+(${WRONG_PAST_PARTICIPLE_AFTER_HAVE})\\b`,
      'gi'
    ),
    category: 'Verb Tense',
    penalty: 9,
    buildFinding: (m) => ({
      category: 'Verb Tense',
      excerpt: m[0],
      message: `Perfect tense after "${m[1]}" needs a past participle (e.g., "have gone / seen / written / done"), not "${m[2]}".`,
    }),
  },
  {
    pattern: new RegExp(
      `\\b(I|am|is|are|was|were)\\s+(?!am|is|are|was|were)(?:am|is|are|was|were)\\s+(${BASE_V_AFTER_BE})\\b|\\b(am|is|are|was|were)\\s+(${BASE_V_AFTER_BE})\\b(?!\\s+(?:and|or|to)\\b)`,
      'gi'
    ),
    category: 'Verb Tense',
    penalty: 9,
    buildFinding: (m) => {
      const aux = m[1] && /^(am|is|are|was|were)$/i.test(m[1]) ? m[1] : m[3] || m[1];
      const verb = m[2] || m[4];
      return {
        category: 'Verb Tense',
        excerpt: m[0],
        message: `After "${aux}", use the "-ing" continuous form (e.g., "${aux} ${verb}ing" / "${aux} going"), not bare "${verb}".`,
      };
    },
  },
  {
    pattern: new RegExp(`\\bto\\s+(${IRREGULAR_PAST_TOKENS}|${THIRD_SINGULAR_VERBS}|is|are|was|were)\\b`, 'gi'),
    category: 'Verb Tense',
    penalty: 8,
    buildFinding: (m) => ({
      category: 'Verb Tense',
      excerpt: m[0],
      message: `Infinitive "to" requires the base form of the verb, not "${m[1]}".`,
    }),
  },

  // 3. Clear Past Time Marker vs Present Simple Mismatch
  {
    pattern: new RegExp(
      `\\b(yesterday|last (?:week|month|year|night|friday|monday|sunday))\\s*,?\\s+(I|we|they|he|she)\\s+(${PLURAL_BASE_VERBS}|${THIRD_SINGULAR_VERBS}|am|is|are|have|has)\\b`,
      'gi'
    ),
    category: 'Verb Tense',
    penalty: 10,
    buildFinding: (m) => ({
      category: 'Verb Tense',
      excerpt: m[0],
      message: `Past time phrase "${m[1]}" requires a Past Simple verb instead of present "${m[3]}" (e.g., "went / studied / was").`,
    }),
  },

  // 4. Articles & Pronoun Case
  {
    pattern: /\ba\s+(?!university|uniform|unit|unique|useful|user|european|one\b)([aeiou][a-z]{2,})\b/gi,
    category: 'Grammar & Articles',
    penalty: 5,
    buildFinding: (m) => ({
      category: 'Grammar & Articles',
      excerpt: m[0],
      correction: `an ${m[1]}`,
      message: `Use "an" before vowel sound "${m[1]}" ("an ${m[1]}").`,
    }),
  },
  {
    pattern: /\ban\s+(?!hour|honest|honor|heir\b)([bcdfgjklmnpqrstvwxyz][a-z]{2,})\b/gi,
    category: 'Grammar & Articles',
    penalty: 5,
    buildFinding: (m) => ({
      category: 'Grammar & Articles',
      excerpt: m[0],
      correction: `a ${m[1]}`,
      message: `Use "a" before consonant sound "${m[1]}" ("a ${m[1]}").`,
    }),
  },
  {
    pattern: /(?:^|\s)(i)(?=\s|['’](?:m|ve|ll|d)\b|[,.!?])/g,
    category: 'Sentence Mechanics',
    penalty: 4,
    buildFinding: () => ({
      category: 'Sentence Mechanics',
      excerpt: '"i"',
      correction: '"I"',
      message: `Always capitalize the personal pronoun "I".`,
    }),
  },
];

export function checkVerbAndGrammar(
  text: string
): {
  findings: GrammarCheckFinding[];
  errorCount: number;
  totalPenalty: number;
  grammarCorrect: boolean;
} {
  const trimmed = text.trim();
  const findings: GrammarCheckFinding[] = [];
  const seenKeys = new Set<string>();
  let totalPenalty = 0;
  let errorCount = 0;

  for (const rule of VERB_GRAMMAR_RULES) {
    const regex = new RegExp(rule.pattern.source, rule.pattern.flags);
    let match: RegExpExecArray | null;
    while ((match = regex.exec(trimmed)) !== null) {
      const f = rule.buildFinding(match);
      const dedupeKey = `${f.category}:${(f.excerpt ?? '').toLowerCase()}`;
      if (!seenKeys.has(dedupeKey)) {
        seenKeys.add(dedupeKey);
        findings.push({ status: 'incorrect', ...f });
        totalPenalty += rule.penalty;
        errorCount += 1;
      }
      if (match.index === regex.lastIndex) regex.lastIndex += 1;
    }
  }

  // Check Sentence Capitalization & Ending Punctuation
  const rawLines = trimmed
    .split(/\n+/)
    .map((l) => l.trim())
    .filter((l) => countWritingWords(l) >= 2);
  const lowercaseLine = rawLines.find((line) => {
    const firstAlpha = /[a-zA-Z]/.exec(line);
    return firstAlpha && firstAlpha[0] === firstAlpha[0].toLowerCase();
  });

  if (lowercaseLine) {
    findings.push({
      status: 'incorrect',
      category: 'Sentence Mechanics',
      excerpt: lowercaseLine.slice(0, 28),
      message: 'Start each sentence or line with an uppercase capital letter.',
    });
    totalPenalty += 4;
    errorCount += 1;
  }

  const endsWithPunct = /[.!?]["'\u201d\u2019)]?$/.test(trimmed);
  if (!endsWithPunct && countWritingWords(trimmed) >= 3) {
    findings.push({
      status: 'incorrect',
      category: 'Sentence Mechanics',
      message: 'End your final sentence clearly with a period (.), question mark (?), or exclamation mark (!).',
    });
    totalPenalty += 4;
    errorCount += 1;
  }

  // Add positive Verb & Grammar confirmations when clauses check out
  const hasSubjectVerbErrors = findings.some(
    (f) => f.category === 'Subject-Verb Agreement'
  );
  const hasTenseOrAuxErrors = findings.some(
    (f) => f.category === 'Verb Tense' || f.category === 'Auxiliary / Modal Verb'
  );
  const hasMechanicsErrors = findings.some(
    (f) => f.category === 'Sentence Mechanics'
  );

  if (countWritingWords(trimmed) >= 6) {
    if (!hasSubjectVerbErrors) {
      findings.push({
        status: 'correct',
        category: 'Subject-Verb Agreement',
        message: 'Subject-verb agreement is correct across your sentences.',
      });
    }
    if (!hasTenseOrAuxErrors) {
      findings.push({
        status: 'correct',
        category: 'Verb Tense',
        message: 'Verb forms, tense sequence, and auxiliary/modal verbs are used accurately.',
      });
    }
    if (!hasMechanicsErrors) {
      findings.push({
        status: 'correct',
        category: 'Sentence Mechanics',
        message: 'Capitalization and sentence-ending punctuation are clean.',
      });
    }
  }

  return {
    findings,
    errorCount,
    totalPenalty,
    grammarCorrect: errorCount === 0,
  };
}

function computeTopicRelevanceMarks(
  task: ExamWritingTask,
  tokens: string[],
  lowerText: string,
  wordCount: number,
  minWords: number
): { topicMarks: number; onTopic: boolean } {
  if (wordCount === 0) return { topicMarks: 0, onTopic: false };

  const uniqueTokenCount = new Set(tokens).size;
  const kwMatches = task.topicKeywords.filter((kw) => {
    const clean = kw.toLowerCase().trim();
    if (!clean) return false;
    if (lowerText.includes(clean)) return true;
    const stem = clean.slice(0, Math.min(4, clean.length));
    return stem.length >= 4 && tokens.some((t) => t.startsWith(stem));
  }).length;

  const minExpectedWords = Math.max(8, minWords);
  const lengthPts = Math.round(Math.min(1, wordCount / minExpectedWords) * 10);

  // Award up to 10 pts for genuine topic vocabulary & varied English phrasing
  let relevancePts = 0;
  if (kwMatches >= 2) {
    relevancePts = 10;
  } else if (kwMatches === 1 && uniqueTokenCount >= 8) {
    relevancePts = 9;
  } else if (uniqueTokenCount >= Math.max(10, Math.round(minExpectedWords * 0.6))) {
    relevancePts = 8;
  } else if (uniqueTokenCount >= 5) {
    relevancePts = 5;
  }

  return {
    topicMarks: Math.min(20, lengthPts + relevancePts),
    onTopic: relevancePts >= 5,
  };
}

export function evaluateWritingTask(
  task: ExamWritingTask,
  rawResponse: string = ''
): WritingTaskAttemptReview {
  const trimmed = rawResponse.trim();
  const tokens = tokenizeNormalizedWords(trimmed);
  const wordCount = countWritingWords(trimmed);
  const linesWritten = countWritingLines(trimmed);
  const minLines = Math.max(2, task.minLines);
  const minWords = Math.max(8, task.minWords);
  const maxMarks = task.maxMarks || 100;

  if (!trimmed || wordCount === 0) {
    return {
      taskId: task.id,
      partNumber: task.partNumber,
      title: task.title,
      prompt: task.prompt,
      responseText: '',
      linesWritten: 0,
      minLines,
      wordCount: 0,
      minWords,
      marksEarned: 0,
      maxMarks,
      grammarMarks: 0,
      lineMarks: 0,
      topicMarks: 0,
      scorePercent: 0,
      passed: false,
      grammarCorrect: false,
      findings: [
        {
          status: 'incorrect',
          category: 'Sentence Mechanics',
          message: `No writing submitted. Write at least ${minLines} lines on this topic.`,
        },
      ],
      feedback: `No writing submitted yet. Write at least ${minLines} lines (${minWords}+ words) about "${task.title}".`,
      modelAnswer: task.modelAnswer,
      evaluatedBy: 'local',
    };
  }

  const spamDetected = hasExcessiveRepetitionSpam(tokens);
  const grammarCheck = checkVerbAndGrammar(trimmed);

  // 1. Verb & Grammar Accuracy Marks (50 max)
  const grammarCeiling = wordCount >= 8 ? 50 : Math.round((wordCount / 8) * 35);
  let grammarMarks = Math.max(0, grammarCeiling - grammarCheck.totalPenalty);

  // 2. Lines Written Marks (30 max)
  const lineRatio = Math.min(1, linesWritten / minLines);
  let lineMarks = Math.round(lineRatio * 30);

  // 3. Topic Relevance & Completeness Marks (20 max)
  const topicRes = computeTopicRelevanceMarks(
    task,
    tokens,
    trimmed.toLowerCase(),
    wordCount,
    minWords
  );
  let topicMarks = topicRes.topicMarks;

  if (spamDetected) {
    grammarMarks = Math.min(grammarMarks, 12);
    lineMarks = Math.min(lineMarks, 8);
    topicMarks = Math.min(topicMarks, 5);
  } else if (wordCount < Math.max(5, Math.ceil(minWords * 0.4))) {
    // Very short single-fragment replies cannot reach pass mark
    grammarMarks = Math.min(grammarMarks, 22);
    topicMarks = Math.min(topicMarks, 8);
  }

  const marksEarned = Math.max(
    0,
    Math.min(maxMarks, grammarMarks + lineMarks + topicMarks)
  );
  const scorePercent = Math.round((marksEarned / maxMarks) * 100);
  const passed = scorePercent >= WRITING_PASS_THRESHOLD && !spamDetected;

  const incorrectFindings = grammarCheck.findings.filter(
    (f) => f.status === 'incorrect'
  );
  const notes: string[] = [];
  if (spamDetected) {
    notes.push('Repeated words detected—write original full sentences about the topic.');
  }
  if (incorrectFindings.length === 0 && !spamDetected && wordCount >= 6) {
    notes.push('All checked verbs and grammar structures are correct.');
  } else if (incorrectFindings.length > 0) {
    notes.push(
      `Found ${incorrectFindings.length} verb/grammar issue${incorrectFindings.length === 1 ? '' : 's'} to fix.`
    );
  }
  if (linesWritten < minLines) {
    notes.push(`Write ${minLines - linesWritten} more line${minLines - linesWritten === 1 ? '' : 's'} to reach the ${minLines}-line target.`);
  } else {
    notes.push(`Completed ${linesWritten} lines (meets ${minLines}-line target).`);
  }

  return {
    taskId: task.id,
    partNumber: task.partNumber,
    title: task.title,
    prompt: task.prompt,
    responseText: trimmed,
    linesWritten,
    minLines,
    wordCount,
    minWords,
    marksEarned,
    maxMarks,
    grammarMarks,
    lineMarks,
    topicMarks,
    scorePercent,
    passed,
    grammarCorrect: grammarCheck.grammarCorrect && !spamDetected,
    findings: grammarCheck.findings,
    feedback: notes.join(' '),
    modelAnswer: task.modelAnswer,
    evaluatedBy: 'local',
  };
}

interface AiTopicEvaluation {
  taskId: string;
  grammarMarks: number;
  topicMarks: number;
  grammarCorrect: boolean;
  findings: GrammarCheckFinding[];
  feedback: string;
}

/**
 * Enhances local deterministic grading with server-side Gemini verb/grammar verification when connected.
 * Falls back transparently to deterministic evaluation if offline, in static Live Server mode, or on API error.
 */
export async function evaluateWritingTasksWithAI(
  levelId: LevelId,
  tasks: ExamWritingTask[],
  responses: Record<string, string>,
  localReviews: WritingTaskAttemptReview[]
): Promise<WritingTaskAttemptReview[]> {
  if (typeof window === 'undefined' || tasks.length === 0) {
    return localReviews;
  }

  const nonEmptyPayload = tasks
    .map((task, idx) => ({
      taskId: task.id,
      title: task.title,
      prompt: task.prompt,
      minLines: task.minLines,
      responseText: (responses[task.id] ?? '').trim(),
      linesWritten: localReviews[idx]?.linesWritten ?? 0,
      wordCount: localReviews[idx]?.wordCount ?? 0,
    }))
    .filter((item) => item.wordCount >= 4 && !hasExcessiveRepetitionSpam(tokenizeNormalizedWords(item.responseText)));

  if (nonEmptyPayload.length === 0) {
    return localReviews;
  }

  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 9000);
    const resp = await fetch('/api/evaluate-writing', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        levelId,
        items: nonEmptyPayload,
      }),
      signal: controller.signal,
    });
    window.clearTimeout(timer);

    if (!resp.ok) return localReviews;
    const contentType = resp.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) return localReviews;

    const data = (await resp.json()) as { evaluations?: AiTopicEvaluation[] };
    const aiMap = new Map<string, AiTopicEvaluation>(
      (data.evaluations ?? []).map((e) => [e.taskId, e])
    );

    return localReviews.map((local) => {
      const aiItem = aiMap.get(local.taskId);
      if (!aiItem || local.wordCount < 4) return local;

      const aiGrammar = Math.max(0, Math.min(50, Math.round(aiItem.grammarMarks)));
      const aiTopic = Math.max(0, Math.min(20, Math.round(aiItem.topicMarks)));
      // Keep deterministic lineMarks (30 max) consistent with displayed linesWritten!
      // And respect local rule penalties if AI missed a blatant regex-caught error
      const localHasErrors = !local.grammarCorrect;
      const mergedGrammar = localHasErrors
        ? Math.min(aiGrammar, local.grammarMarks + 6)
        : aiGrammar;

      const marksEarned = Math.max(
        0,
        Math.min(local.maxMarks, mergedGrammar + local.lineMarks + aiTopic)
      );
      const scorePercent = Math.round((marksEarned / local.maxMarks) * 100);
      const mergedFindings =
        Array.isArray(aiItem.findings) && aiItem.findings.length > 0
          ? aiItem.findings.slice(0, 6)
          : local.findings;

      return {
        ...local,
        grammarMarks: mergedGrammar,
        topicMarks: aiTopic,
        marksEarned,
        scorePercent,
        passed: scorePercent >= WRITING_PASS_THRESHOLD,
        grammarCorrect: Boolean(aiItem.grammarCorrect) && local.grammarCorrect,
        findings: mergedFindings,
        feedback: aiItem.feedback?.trim() || local.feedback,
        evaluatedBy: 'ai',
      };
    });
  } catch {
    return localReviews;
  }
}
