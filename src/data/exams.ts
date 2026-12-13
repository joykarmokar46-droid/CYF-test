import type { ExamQuestion, LevelId } from '../types/learning';
import { CURRICULUM_BY_LEVEL } from './curriculum';

const RAW_LEVEL_EXAMS: Record<LevelId, ExamQuestion[]> = {
  beginner: [
    {
      id: 'beg-ex-1',
      category: 'Grammar',
      prompt: 'Choose the correct sentence using the verb "to be":',
      options: [
        'My colleagues are ready, and Elena is leading the warm-up.',
        'My colleagues is ready, and Elena are leading the warm-up.',
        'My colleagues be ready, and Elena leading.',
        'My colleagues am ready, and Elena is leading.',
      ],
      correctIndex: 0,
      explanation: 'Plural "My colleagues" takes "are"; singular "Elena" takes "is".',
    },
    {
      id: 'beg-ex-2',
      category: 'Grammar',
      prompt: 'Complete the Present Simple question: "___ your brother study English in the evening?"',
      options: ['Does', 'Do', 'Is', 'Are'],
      correctIndex: 0,
      explanation: 'Singular third-person ("your brother") uses "Does" + base verb ("study").',
    },
    {
      id: 'beg-ex-3',
      category: 'Vocabulary',
      prompt: 'Which word is an UNCOUNTABLE noun in English and never takes "-s"?',
      options: ['advice', 'notebook', 'classmate', 'question'],
      correctIndex: 0,
      explanation: '"Advice" (like "information" and "luggage") is always uncountable.',
    },
    {
      id: 'beg-ex-4',
      category: 'Grammar',
      prompt: 'Choose the right prepositions: "Our speaking workshop meets ___ Mondays ___ 6:30 p.m. ___ Room 12."',
      options: ['on / at / in', 'in / on / at', 'at / in / on', 'on / in / at'],
      correctIndex: 0,
      explanation: 'Days take "on", clock times take "at", and enclosed rooms take "in".',
    },
    {
      id: 'beg-ex-5',
      category: 'Structure',
      prompt: 'Contrast routine vs. right now accurately:',
      options: [
        'Usually I take the train, but today I am walking to the studio.',
        'Usually I am taking the train, but today I walk to the studio.',
        'Usually I took the train, but today I walks.',
        'Usually I take the train, but today I walking.',
      ],
      correctIndex: 0,
      explanation: 'Habits use Present Simple ("take"); temporary actions today use Present Continuous ("am walking").',
    },
    {
      id: 'beg-ex-6',
      category: 'Grammar',
      prompt: 'Select the error-free Past Simple negative sentence:',
      options: [
        'They didn\'t hear the announcement at the station.',
        'They didn\'t heard the announcement at the station.',
        'They weren\'t hear the announcement at the station.',
        'They not heard the announcement.',
      ],
      correctIndex: 0,
      explanation: 'Past Simple negatives always use "didn\'t" + base verb ("hear").',
    },
    {
      id: 'beg-ex-7',
      category: 'Vocabulary',
      prompt: 'Which question politely asks for the price of two tickets?',
      options: [
        'Excuse me, how much are two tickets to Central Station?',
        'How many cost two tickets?',
        'Give me two tickets price.',
        'What much is tickets?',
      ],
      correctIndex: 0,
      explanation: 'Always ask prices with "How much is/are...?".',
    },
    {
      id: 'beg-ex-8',
      category: 'Grammar',
      prompt: 'Complete the comparison: "Speaking aloud daily is much ___ than silent reading alone."',
      options: ['more effective', 'most effective', 'effectiver', 'more effectiver'],
      correctIndex: 0,
      explanation: 'Multi-syllable comparatives with "than" use "more + adjective".',
    },
    {
      id: 'beg-ex-9',
      category: 'Structure',
      prompt: 'A phone rings and you offer immediately: "Hold on—I ___ answer it!"',
      options: ['will', 'am going to', 'going to', 'answered'],
      correctIndex: 0,
      explanation: 'Spontaneous offers made in the moment use "will".',
    },
    {
      id: 'beg-ex-10',
      category: 'Grammar',
      prompt: 'Choose the sentence with NO double-conjunction mistake:',
      options: [
        'Although the lesson was challenging, I completed every exercise.',
        'Although the lesson was challenging, but I completed every exercise.',
        'Because the lesson was challenging, so I finished it.',
        'But although I studied, so I passed.',
      ],
      correctIndex: 0,
      explanation: 'Never pair "although" with "but", or "because" with "so", in the same sentence.',
    },
    {
      id: 'beg-ex-11',
      category: 'Comprehension',
      passage:
        'Maya starts every weekday at 7:00 a.m. First, she reads one short English article while having tea. Next, she records three sentences aloud to check her pronunciation. Yesterday she felt tired, so she reviewed only vocabulary cards before bed.',
      prompt: 'According to the passage, what did Maya do yesterday evening?',
      options: [
        'She reviewed vocabulary cards before going to sleep.',
        'She skipped all study completely.',
        'She recorded ten long speeches.',
        'She drank coffee at midnight.',
      ],
      correctIndex: 0,
      explanation: 'The final sentence directly states she reviewed vocabulary cards before bed.',
    },
    {
      id: 'beg-ex-12',
      category: 'Vocabulary',
      prompt: 'What does "You don\'t have to print your ticket" mean?',
      options: [
        'Printing the ticket is optional, not required.',
        'Printing the ticket is strictly forbidden.',
        'You must print two copies.',
        'You forgot your printer.',
      ],
      correctIndex: 0,
      explanation: '"Don\'t have to" indicates lack of obligation (optional).',
    },
  ],

  intermediate: [
    {
      id: 'int-ex-1',
      category: 'Grammar',
      prompt: 'Select the accurate Present Perfect vs. Past Simple contrast:',
      options: [
        'I have worked at this firm since 2023, and I led my first workshop last October.',
        'I work at this firm since 2023, and I have led a workshop last October.',
        'I have led my first workshop last October.',
        'I am working here since 2023.',
      ],
      correctIndex: 0,
      explanation: '"Since 2023" connects to now (Present Perfect); finished "last October" takes Past Simple.',
    },
    {
      id: 'int-ex-2',
      category: 'Structure',
      prompt: 'Complete the three-tense narrative: "When I reached the gate, I realized I ___ my boarding pass at the cafe while I ___ coffee."',
      options: [
        'had left / was buying',
        'left / bought',
        'was leaving / had bought',
        'have left / am buying',
      ],
      correctIndex: 0,
      explanation: 'Earlier action -> Past Perfect ("had left"); ongoing background -> Past Continuous ("was buying").',
    },
    {
      id: 'int-ex-3',
      category: 'Grammar',
      prompt: 'Complete the logical deduction: "That answer ___ be correct—every light in the office has been off for hours!"',
      options: ['can\'t', 'mustn\'t', 'shouldn\'t to', 'wouldn\'t'],
      correctIndex: 0,
      explanation: 'Present logical impossibility uses "can\'t be", never "mustn\'t be".',
    },
    {
      id: 'int-ex-4',
      category: 'Grammar',
      prompt: 'Choose the grammatically accurate 2nd Conditional sentence:',
      options: [
        'If I had an extra hour each morning, I would join the live debate group.',
        'If I would have an extra hour, I will join.',
        'If I have an extra hour, I would joined.',
        'If I am having extra time, I would join.',
      ],
      correctIndex: 0,
      explanation: '2nd Conditional: If + Past Simple ("had"), would + base verb ("would join").',
    },
    {
      id: 'int-ex-5',
      category: 'Structure',
      prompt: 'Which passive sentence accurately describes a live ongoing process?',
      options: [
        'The pronunciation studio is being upgraded right now.',
        'The pronunciation studio is upgrade right now.',
        'The studio upgrading right now.',
        'The studio has being upgraded right now.',
      ],
      correctIndex: 0,
      explanation: 'Present Continuous Passive: is/are + being + past participle.',
    },
    {
      id: 'int-ex-6',
      category: 'Vocabulary',
      prompt: 'Complete with the accurate phrasal verb grammar: "That form is urgent—please fill ___ before leaving."',
      options: ['it out', 'out it', 'on it', 'it away'],
      correctIndex: 0,
      explanation: 'Pronoun objects ("it") sit between verb and particle in separable phrasal verbs.',
    },
    {
      id: 'int-ex-7',
      category: 'Grammar',
      prompt: 'Convert to reported speech: "Where did they host the seminar?" -> "She asked ___."',
      options: [
        'where they had hosted the seminar',
        'where had they hosted the seminar',
        'where did they host the seminar',
        'that where they hosted',
      ],
      correctIndex: 0,
      explanation: 'Reported Wh- questions drop "did" and keep subject-before-verb order.',
    },
    {
      id: 'int-ex-8',
      category: 'Structure',
      prompt: 'Choose the flawless non-defining relative clause:',
      options: [
        'My mentor Nadia, who speaks four languages, leads Friday\'s seminar.',
        'My mentor Nadia, that speaks four languages, leads Friday\'s seminar.',
        'My mentor Nadia, which speaks four languages, leads it.',
        'My mentor Nadia, who\'s speaks four languages, leads it.',
      ],
      correctIndex: 0,
      explanation: 'Non-defining clauses for people inside commas require "who", never "that".',
    },
    {
      id: 'int-ex-9',
      category: 'Vocabulary',
      prompt: 'Choose the natural English business collocation: "Before signing, we must ___ thorough research and ___ a realistic deadline."',
      options: ['do / set', 'make / touch', 'create / do', 'take / make'],
      correctIndex: 0,
      explanation: 'Natural collocations: "do research" and "set/meet a deadline".',
    },
    {
      id: 'int-ex-10',
      category: 'Grammar',
      prompt: 'Complete: "I look forward to ___ your voice sample tomorrow afternoon."',
      options: ['hearing', 'hear', 'heard', 'be hear'],
      correctIndex: 0,
      explanation: '"Look forward to" ends in preposition "to", requiring a gerund (-ing).',
    },
    {
      id: 'int-ex-11',
      category: 'Comprehension',
      passage:
        'Remote teams often mistake silence for agreement. When a coordinator asks, "Any concerns?" and moves on within two seconds, colleagues joining across time zones rarely have time to unmute. Pausing five seconds—and inviting specific perspectives—doubles meaningful input.',
      prompt: 'What main communication flaw does the passage identify?',
      options: [
        'Moving on too quickly after asking for concerns prevents remote colleagues from speaking up.',
        'Remote teams talk too slowly in every meeting.',
        'Coordinators should stop asking questions entirely.',
        'Time zones make written agendas useless.',
      ],
      correctIndex: 0,
      explanation: 'The passage highlights moving on within two seconds without pausing.',
    },
    {
      id: 'int-ex-12',
      category: 'Vocabulary',
      prompt: 'Spot the sentence with ONE subtle preposition mistake:',
      options: [
        'Let\'s discuss about the exam schedule tomorrow.',
        'Let\'s discuss the exam schedule tomorrow.',
        'We talked about the exam schedule.',
        'They agreed on the final schedule.',
      ],
      correctIndex: 0,
      explanation: '"Discuss" is transitive and never takes "about".',
    },
  ],

  expert: [
    {
      id: 'exp-ex-1',
      category: 'Grammar',
      prompt: 'Complete the Mixed Conditional: "If she had accepted the Geneva fellowship in 2022, she ___ leading international policy today."',
      options: ['would be', 'would have been', 'will be', 'had been'],
      correctIndex: 0,
      explanation: 'Past unreal condition ("had accepted") affecting a present state ("today") -> "would be".',
    },
    {
      id: 'exp-ex-2',
      category: 'Structure',
      prompt: 'Choose the flawless negative inversion:',
      options: [
        'Not until the final audit did the board uncover the discrepancy.',
        'Not until did the final audit the board uncover the discrepancy.',
        'Not until the final audit the board uncovered the discrepancy.',
        'Not until the final audit had uncovered the board it.',
      ],
      correctIndex: 0,
      explanation: 'With "Not until...", inversion ("did the board uncover") occurs in the main clause.',
    },
    {
      id: 'exp-ex-3',
      category: 'Structure',
      prompt: 'Identify the sentence completely FREE of a dangling participle:',
      options: [
        'Having reviewed every transcript carefully, the committee updated two grading criteria.',
        'Having reviewed every transcript carefully, two grading criteria changed.',
        'Walking into the sunlit studio, the oak bookshelves immediately impressed us.',
        'Exhausted after four hours of practice, the sofa looked extraordinarily inviting.',
      ],
      correctIndex: 0,
      explanation: 'The committee is the true agent performing "Having reviewed...".',
    },
    {
      id: 'exp-ex-4',
      category: 'Grammar',
      prompt: 'Complete the mandative subjunctive: "The ethics charter stipulates that every candidate ___ assessed transparently."',
      options: ['be', 'is', 'was', 'being'],
      correctIndex: 0,
      explanation: 'Formal mandative clauses after "stipulates that" require bare infinitive "be".',
    },
    {
      id: 'exp-ex-5',
      category: 'Vocabulary',
      prompt: 'Distinguish precision lexicon: "While the speaker ___ a shift in policy, analysts ___ deeper budget strain from the figures."',
      options: ['implied / inferred', 'inferred / implied', 'affected / effected', 'complimented / complemented'],
      correctIndex: 0,
      explanation: 'Speakers imply (hint outward); analysts/listeners infer (conclude from evidence).',
    },
    {
      id: 'exp-ex-6',
      category: 'Vocabulary',
      prompt: 'Which word means "to make an existing problem less severe"?',
      options: ['mitigate', 'exacerbate', 'precipitate', 'fabricate'],
      correctIndex: 0,
      explanation: '"Mitigate" reduces harm/severity; "exacerbate" worsens it.',
    },
    {
      id: 'exp-ex-7',
      category: 'Grammar',
      prompt: 'Choose the accurate formal conditional inversion:',
      options: [
        'Should any ambiguity arise during review, consult the appendix immediately.',
        'Should any ambiguity arises during review, consult it.',
        'Were any ambiguity arise, consult it.',
        'Had any ambiguity arise, consult it.',
      ],
      correctIndex: 0,
      explanation: '"Should + subject + bare verb (arise)" replaces "If any ambiguity should arise".',
    },
    {
      id: 'exp-ex-8',
      category: 'Structure',
      prompt: 'Spot the completely parallel rhetorical triad:',
      options: [
        'Evaluate evidence rigorously, frame disagreements respectfully, and articulate conclusions concisely.',
        'Evaluate evidence rigorously, framing disagreements respectfully, and to articulate concisely.',
        'Rigorous evaluation, frame respectfully, and concise conclusions.',
        'Evaluating evidence, frame respectfully, and articulated concisely.',
      ],
      correctIndex: 0,
      explanation: 'All three clauses lead with matching imperative base verbs + -ly adverbs.',
    },
    {
      id: 'exp-ex-9',
      category: 'Vocabulary',
      prompt: 'Complete the academic collocation: "Long-term fluency is predicated ___ consistent spoken recall, completely devoid ___ shortcuts."',
      options: ['on / of', 'at / from', 'with / by', 'in / for'],
      correctIndex: 0,
      explanation: 'Fixed prepositions: "predicated on" and "devoid of".',
    },
    {
      id: 'exp-ex-10',
      category: 'Structure',
      prompt: 'Choose the sleekest elliptical & reference phrasing:',
      options: [
        'Accuracy and fluency both matter; the former builds trust, while the latter sustains flow—and rightly so.',
        'Accuracy and fluency matter; the former one builds trust while latter sustains it.',
        'Both matter, and the former builds trust and accuracy too.',
        'Has she passed? I think yes she has passed.',
      ],
      correctIndex: 0,
      explanation: 'Accurate "former/latter" reference + crisp ellipsis ("and rightly so").',
    },
    {
      id: 'exp-ex-11',
      category: 'Comprehension',
      passage:
        'Preliminary trials suggest that pairing immediate phonetic feedback with short daily speaking prompts reduces fossilized pronunciation habits. Albeit tested initially across two university cohorts, the magnitude of improvement—particularly among adult learners who previously avoided live dialogue—warrants broader adoption.',
      prompt: 'What balanced limitation does the author explicitly acknowledge?',
      options: [
        'The study was initially tested on only two university cohorts.',
        'Adult learners cannot improve pronunciation habits.',
        'Immediate feedback increased anxiety for every participant.',
        'Grammar drills are completely useless.',
      ],
      correctIndex: 0,
      explanation: '"Albeit tested initially across two university cohorts" states the explicit scope caveat.',
    },
    {
      id: 'exp-ex-12',
      category: 'Vocabulary',
      prompt: 'Which expression removes a classic redundancy?',
      options: [
        'revert to the earlier draft',
        'revert back to the earlier draft',
        'completely unanimous consensus of opinion',
        'new innovative breakthrough innovation',
      ],
      correctIndex: 0,
      explanation: '"Revert" already contains "back"; "revert to" is clean and unpadded.',
    },
  ],

  advanced: [
    {
      id: 'adv-ex-1',
      category: 'Structure',
      prompt: 'Select the executive BLUF opening best suited for a board briefing:',
      options: [
        'We recommend consolidating regional platforms in Q4, reducing annual operating costs by 18% while safeguarding uptime.',
        'Before stating our conclusion, let me spend ten slides walking through 2021 emails.',
        'I kind of think maybe consolidating platforms could sort of help a bit.',
        'Platforms are interesting and teams discussed them at length.',
      ],
      correctIndex: 0,
      explanation: 'Leads immediately with decision, quantified impact, and risk safeguard.',
    },
    {
      id: 'adv-ex-2',
      category: 'Structure',
      prompt: 'Which negotiation response uses conditional reciprocity effectively?',
      options: [
        'Provided your team signs off on scope by Friday, we can absorb expedited onboarding at no added cost.',
        'Sure, take everything free whenever you feel like replying.',
        'Your deadline is unrealistic and rude.',
        'We refuse to discuss terms.',
      ],
      correctIndex: 0,
      explanation: 'Links a specific concession directly to a reciprocal milestone.',
    },
    {
      id: 'adv-ex-3',
      category: 'Grammar',
      prompt: 'In modern plain-English contracts, which modal unambiguously sets a mandatory duty?',
      options: ['must', 'should', 'might', 'could'],
      correctIndex: 0,
      explanation: '"Must" establishes unmistakable obligation without "should" ambiguity.',
    },
    {
      id: 'adv-ex-4',
      category: 'Vocabulary',
      prompt: 'Which phrasing removes dangerous pronoun ambiguity in a legal clause?',
      options: [
        'If the Vendor misses delivery, the Client may terminate the agreement upon written notice.',
        'If they miss delivery, they may cancel it right away.',
        'When someone misses it, the other party cancels same.',
        'It terminates thereof if delayed.',
      ],
      correctIndex: 0,
      explanation: 'Explicit capitalized party titles ("Vendor", "Client") eliminate reference confusion.',
    },
    {
      id: 'adv-ex-5',
      category: 'Structure',
      prompt: 'Which technical explanation translates mechanism into clear executive impact?',
      options: [
        'Streaming audio in lightweight packets cuts turn-taking lag by half, keeping live coaching effortless.',
        'Binary PCM L16 frames traverse stateful WebSocket sockets.',
        'The code runs faster because servers are modern.',
        'Things happen asynchronously inside the cloud.',
      ],
      correctIndex: 0,
      explanation: 'Connects technical mechanism cleanly to measurable human experience.',
    },
    {
      id: 'adv-ex-6',
      category: 'Vocabulary',
      prompt: 'Which global leadership phrasing avoids obscure local sports metaphors?',
      options: [
        'Let\'s begin fresh with clear written goals across all time zones.',
        'Let\'s punt on fourth down and hit a home run out of left field.',
        'Wait for the sticky wicket in extra innings.',
        'Move the goalposts past the red zone ASAP.',
      ],
      correctIndex: 0,
      explanation: 'Plain international phrasing avoids region-specific sports jargon.',
    },
    {
      id: 'adv-ex-7',
      category: 'Structure',
      prompt: 'Which response applies the Acknowledge-Answer-Bridge crisis framework best?',
      options: [
        'Users deserve uninterrupted access, and yesterday\'s outage fell short; service resumed in 35 minutes, and automated failover is now active.',
        'We are NOT incompetent! Stop blaming our engineers!',
        'No comment at this time, please leave.',
        'Maybe an external cable broke somewhere, not our fault.',
      ],
      correctIndex: 0,
      explanation: 'Acknowledges user expectation, states honest resolution facts, and bridges to safeguard.',
    },
    {
      id: 'adv-ex-8',
      category: 'Grammar',
      prompt: 'Choose the sentence completely free of punctuation or Known-New flow flaws:',
      options: [
        'Consistent coaching builds spoken reflex; that reflex transforms high-stakes interviews.',
        'Consistent coaching builds spoken reflex, that reflex transforms interviews.',
        'Reflex is built, interviews happen, coaching is good.',
        'Coaching builds reflex, however interviews transform.',
      ],
      correctIndex: 0,
      explanation: 'Fixes the comma splice with a semicolon and chains "spoken reflex" -> "that reflex".',
    },
    {
      id: 'adv-ex-9',
      category: 'Vocabulary',
      prompt: 'In two-syllable noun/verb stress pairs, which pronunciation is accurate?',
      options: [
        'We will preSENT the final PROject tomorrow after we reCORD our PROgress.',
        'We will PREsent the final proJECT after we REcord proGRESS.',
        'Every noun and verb stresses the exact same syllable.',
        'Stress falls exclusively on suffixes.',
      ],
      correctIndex: 0,
      explanation: 'Nouns stress syllable 1 (PROject, PROgress); verbs stress syllable 2 (preSENT, reCORD).',
    },
    {
      id: 'adv-ex-10',
      category: 'Vocabulary',
      prompt: 'Which feedback sentence follows the objective SBI (Situation-Behavior-Impact) model?',
      options: [
        'During Monday\'s pitch, skipping the Q3 recap left partners uncertain about budget scope.',
        'You were super disorganized and careless on Monday.',
        'Everyone hated your slides somehow.',
        'Just try harder next time.',
      ],
      correctIndex: 0,
      explanation: 'Captures exact Situation, observable Behavior, and concrete Impact without personal labels.',
    },
    {
      id: 'adv-ex-11',
      category: 'Comprehension',
      passage:
        'Executive clarity is rarely achieved by adding more adjectives; it emerges when writers strip away defensive qualifiers, pair active verbs with accountable owners, and test every paragraph aloud. When prose survives the ear, it commands the boardroom.',
      prompt: 'What core principle does the passage defend?',
      options: [
        'Active verbs, clear ownership, and testing rhythm aloud create executive clarity.',
        'Executive prose requires complex adjectives and passive verbs.',
        'Writers should never read drafts aloud.',
        'Defensive qualifiers strengthen boardroom credibility.',
      ],
      correctIndex: 0,
      explanation: 'Directly summarizes the three named practices in the passage.',
    },
    {
      id: 'adv-ex-12',
      category: 'Grammar',
      prompt: 'Select the publication-grade capstone sentence:',
      options: [
        'Had we settled for passive memorization, authentic fluency would have remained elusive; instead, deliberate speaking made it second nature.',
        'If we would settle for passive memorization, fluency remained elusive.',
        'Having settled for memorization, fluency became second nature by itself.',
        'It is imperative that fluency becomes second nature effortlessly.',
      ],
      correctIndex: 0,
      explanation: 'Flawless inverted 3rd conditional + crisp semicolon antithesis.',
    },
  ],
};

function balanceExamQuestions(
  questions: ExamQuestion[],
  levelSeed: number
): ExamQuestion[] {
  return questions.map((q, idx) => {
    const correctText = q.options[q.correctIndex];
    // Deterministic permutation cycling target slot across 0, 1, 2, 3
    const targetSlot = (idx * 3 + levelSeed) % 4;
    const rotated = q.options.map((_, pos) => {
      const sourceIndex = (pos - targetSlot + 4) % 4;
      return q.options[sourceIndex];
    });
    return {
      ...q,
      options: rotated,
      correctIndex: rotated.indexOf(correctText),
    };
  });
}

export const LEVEL_EXAMS: Record<LevelId, ExamQuestion[]> = {
  beginner: balanceExamQuestions(RAW_LEVEL_EXAMS.beginner, 1),
  intermediate: balanceExamQuestions(RAW_LEVEL_EXAMS.intermediate, 2),
  expert: balanceExamQuestions(RAW_LEVEL_EXAMS.expert, 3),
  advanced: balanceExamQuestions(RAW_LEVEL_EXAMS.advanced, 0),
};

function hashSeed(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function deterministicShuffle<T>(items: T[], seedStr: string): T[] {
  const copy = [...items];
  let state = hashSeed(seedStr);
  for (let i = copy.length - 1; i > 0; i -= 1) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const j = state % (i + 1);
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

const POOL_CACHE: Partial<Record<LevelId, ExamQuestion[]>> = {};

export function getLevelExamPool(levelId: LevelId): ExamQuestion[] {
  const cached = POOL_CACHE[levelId];
  if (cached) return cached;

  const lessons = CURRICULUM_BY_LEVEL[levelId];
  const allWords = Array.from(
    new Set(lessons.flatMap((l) => l.vocabulary.map((v) => v.word)).filter(Boolean))
  );

  const pool: ExamQuestion[] = [...LEVEL_EXAMS[levelId]];

  // 1. Add each of the 100 distinct lesson exercises to the level's exam pool
  lessons.forEach((lesson, idx) => {
    const ex = lesson.exercises[0];
    if (ex) {
      const uniqueOpts = Array.from(
        new Set([ex.correctAnswer, ...ex.options].map((o) => o.trim()).filter(Boolean))
      );
      while (uniqueOpts.length < 4 && allWords.length > uniqueOpts.length) {
        const extra = allWords[(idx + uniqueOpts.length * 7) % allWords.length];
        if (!uniqueOpts.includes(extra)) uniqueOpts.push(extra);
      }
      const fourOpts = uniqueOpts.slice(0, 4);
      const shuffled = deterministicShuffle(fourOpts, `${levelId}-ex-${lesson.lessonNumber}`);
      const correctIndex = shuffled.indexOf(ex.correctAnswer.trim());
      if (fourOpts.length === 4 && correctIndex >= 0) {
        pool.push({
          id: `${levelId}-pool-ex-${lesson.lessonNumber}`,
          category: idx % 2 === 0 ? 'Grammar' : 'Structure',
          prompt: ex.prompt,
          options: shuffled,
          correctIndex,
          explanation: ex.explanation,
        });
      }
    }

    // 2. Add a distinct vocabulary-in-context question from each of the 100 lessons
    const vocab = lesson.vocabulary[0];
    if (vocab && vocab.word && vocab.meaning) {
      const distractors: string[] = [];
      let cursor = (idx * 13 + 7) % lessons.length;
      let guard = 0;
      while (distractors.length < 3 && guard < lessons.length * 2) {
        const candidateWord = lessons[cursor]?.vocabulary[0]?.word;
        if (
          candidateWord &&
          candidateWord.toLowerCase() !== vocab.word.toLowerCase() &&
          !distractors.some((d) => d.toLowerCase() === candidateWord.toLowerCase())
        ) {
          distractors.push(candidateWord);
        }
        cursor = (cursor + 11) % lessons.length;
        guard += 1;
      }

      if (distractors.length === 3) {
        const shuffled = deterministicShuffle(
          [vocab.word, ...distractors],
          `${levelId}-voc-${lesson.lessonNumber}`
        );
        pool.push({
          id: `${levelId}-pool-voc-${lesson.lessonNumber}`,
          category: 'Vocabulary',
          prompt: `Which English word matches this meaning: "${vocab.meaning}"?`,
          options: shuffled,
          correctIndex: shuffled.indexOf(vocab.word),
          explanation: `"${vocab.word}" (${vocab.ipa}) means: ${vocab.meaning} Example: "${vocab.example}"`,
        });
      }
    }
  });

  POOL_CACHE[levelId] = pool;
  return pool;
}

export function selectExamQuestionsForAttempt(
  levelId: LevelId,
  attemptNumber: number,
  seenQuestionIds: string[] = [],
  count = 12
): ExamQuestion[] {
  const safeAttempt = Math.max(1, Math.floor(attemptNumber));
  if (safeAttempt === 1 && seenQuestionIds.length === 0) {
    return LEVEL_EXAMS[levelId];
  }

  const pool = getLevelExamPool(levelId);
  const seenSet = new Set(seenQuestionIds);
  const unseen = pool.filter((q) => !seenSet.has(q.id));

  let selected: ExamQuestion[];
  if (unseen.length >= count) {
    selected = deterministicShuffle(
      unseen,
      `${levelId}-attempt-${safeAttempt}-seen-${seenQuestionIds.length}`
    ).slice(0, count);
  } else {
    // All pool items mostly exhausted: prioritize remaining unseen items, then draw
    // from the pool excluding the immediately preceding attempt's questions.
    const lastAttemptIds = new Set(seenQuestionIds.slice(-count));
    const unseenIds = new Set(unseen.map((q) => q.id));
    const refillCandidates = pool.filter(
      (q) => !unseenIds.has(q.id) && !lastAttemptIds.has(q.id)
    );
    const shuffledRefill = deterministicShuffle(
      refillCandidates.length > 0 ? refillCandidates : pool.filter((q) => !unseenIds.has(q.id)),
      `${levelId}-recycle-${safeAttempt}-${seenQuestionIds.length}`
    );
    selected = [
      ...deterministicShuffle(unseen, `${levelId}-tail-${safeAttempt}`),
      ...shuffledRefill,
    ].slice(0, count);
  }

  return balanceExamQuestions(selected, safeAttempt);
}


