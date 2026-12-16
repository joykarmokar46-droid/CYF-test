import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';
import { formatVerificationCode } from './resultCardExport';
import {
  ALL_LESSONS,
  CURRICULUM_BY_LEVEL,
  getLessonById,
  getModulesForLevel,
} from '../data/curriculum';
import {
  BANGLADESH_LANGUAGES,
  getBangladeshLanguage,
  isValidBangladeshLanguageId,
} from '../data/bangladeshLanguages';
import {
  findCountryEntry,
  getBcp47Locale,
  getLanguageSlug,
  getNativeDisplayName,
  isBengaliLanguageName,
  isEnglishLanguageName,
  isRtlLanguage,
  searchWorldCountries,
  WORLD_COUNTRIES,
} from '../data/worldLanguages';
import { getBuiltinWorldUiPack } from '../data/worldUiPacks';
import { getLocalBengaliMeaning } from '../data/bengaliVocabDict';
import { BN_STRINGS, EN_STRINGS } from '../data/i18n';
import {
  getLevelExamPool,
  LEVEL_EXAMS,
  selectExamQuestionsForAttempt,
} from '../data/exams';
import {
  getAllPracticeExamSummaries,
  getPracticeExam,
  getPracticeExamSummaries,
  PRACTICE_EXAMS_PER_LEVEL,
  TOTAL_PRACTICE_EXAMS,
} from '../data/practiceExams';
import {
  buildCurriculumBatchItems,
  buildExamBatchItems,
  buildLessonBatchItems,
  getBuiltinCurriculumPack,
  getBuiltinExamPack,
  getBuiltinLessonPack,
  getFriendlyErrorMessage,
} from './contentTranslator';
import { sanitizeProgress } from './deviceStorage';
import { EN_UI_TEMPLATE, getImmediateUiStrings, hydrateUiStrings } from './uiTranslator';
import {
  buildVocabularyQuiz,
  filterVocabularyEntries,
  getAllVocabularyEntries,
  getVocabularyForLevel,
} from '../data/vocabularyCatalog';
import { getGateWritingTasks } from '../data/examWritingTasks';
import {
  buildCategoryBreakdown,
  calculateStreak,
  createInitialProgress,
  evaluateExam,
  finalizeExamWithEvaluatedWriting,
  getAllExamResultCards,
  getLast7DaysActivity,
  getNextRecommendedLessonId,
  getResultCardStats,
  getResumeLessonId,
  isCourseCompleted,
  isLevelUnlocked,
  PASS_THRESHOLD,
  recordExamAttempt,
  recordLessonCompletion,
  recordPracticeExamAttempt,
  recordSpeakingPractice,
  recordSpeakingTestAttempt,
  recordVocabularyQuizCompletion,
  toggleVocabularyWordMastered,
} from './progression';
import {
  getAllSpeakingTests,
  getSpeakingTestsForLevel,
  SPEAKING_TESTS_PER_LEVEL,
  SPEAKING_TEST_WORD_TARGET,
  STORY_GENRES,
  TOTAL_SPEAKING_TESTS,
} from '../data/speakingTests';
import {
  describeMicrophoneError,
  evaluateSpeakingTestResult,
  extractIncrementalSpokenDelta,
  matchSpokenTranscriptToScript,
  normalizeAudioMimeType,
  shouldFallbackToAudioRecorder,
  tokenizeScriptWords,
  tokenizeSpokenTranscript,
} from './speakingTestMatcher';
import {
  checkVerbAndGrammar,
  countWritingLines,
  countWritingWords,
  evaluateWritingTask,
  WRITING_PASS_THRESHOLD,
} from './writingEvaluator';

test('curriculum contains exactly 100 distinct lessons per level (400 total)', () => {
  assert.equal(CURRICULUM_BY_LEVEL.beginner.length, 100);
  assert.equal(CURRICULUM_BY_LEVEL.intermediate.length, 100);
  assert.equal(CURRICULUM_BY_LEVEL.expert.length, 100);
  assert.equal(CURRICULUM_BY_LEVEL.advanced.length, 100);
  assert.equal(ALL_LESSONS.length, 400);

  const uniqueIds = new Set(ALL_LESSONS.map((l) => l.id));
  assert.equal(uniqueIds.size, 400);

  assert.equal(getModulesForLevel('beginner').length, 10);
  assert.equal(getModulesForLevel('intermediate').length, 10);
  assert.equal(getModulesForLevel('expert').length, 10);
  assert.equal(getModulesForLevel('advanced').length, 10);

  const first = getLessonById('beginner-1');
  const last = getLessonById('advanced-100');
  assert.ok(first && last);
  assert.equal(first.globalNumber, 1);
  assert.equal(last.globalNumber, 400);
});

test('every level gate exam has 12 valid questions with valid answer indices', () => {
  for (const level of ['beginner', 'intermediate', 'expert', 'advanced'] as const) {
    const questions = LEVEL_EXAMS[level];
    assert.equal(questions.length, 12);
    for (const q of questions) {
      assert.equal(q.options.length, 4);
      assert.ok(q.correctIndex >= 0 && q.correctIndex < 4);
    }
  }
});

test('70% exam gate unlocks sequential levels and blocks progression below 70%', () => {
  let progress = createInitialProgress('Jordan Reed');
  assert.equal(isLevelUnlocked('beginner', progress), true);
  assert.equal(isLevelUnlocked('intermediate', progress), false);
  assert.equal(isLevelUnlocked('expert', progress), false);
  assert.equal(isLevelUnlocked('advanced', progress), false);
  assert.equal(isCourseCompleted(progress), false);

  // Score 8/12 = 67% (< 70%) -> Beginner fails, Intermediate stays locked
  const begQuestions = LEVEL_EXAMS.beginner;
  const failAnswers: Record<string, number> = {};
  begQuestions.forEach((q, idx) => {
    failAnswers[q.id] = idx < 8 ? q.correctIndex : (q.correctIndex + 1) % 4;
  });
  const failResult = evaluateExam('beginner', begQuestions, failAnswers);
  assert.equal(failResult.scorePercent, 67);
  assert.equal(failResult.passed, false);
  progress = recordExamAttempt(progress, failResult, '2026-12-07');
  assert.equal(isLevelUnlocked('intermediate', progress), false);

  // Score 9/12 = 75% (>= 70%) -> Beginner passes, Intermediate unlocks
  const passAnswers: Record<string, number> = {};
  begQuestions.forEach((q, idx) => {
    passAnswers[q.id] = idx < 9 ? q.correctIndex : (q.correctIndex + 1) % 4;
  });
  const passResult = evaluateExam('beginner', begQuestions, passAnswers);
  assert.ok(passResult.scorePercent >= PASS_THRESHOLD);
  assert.equal(passResult.passed, true);
  progress = recordExamAttempt(progress, passResult, '2026-12-07');
  assert.equal(isLevelUnlocked('intermediate', progress), true);
  assert.equal(isLevelUnlocked('expert', progress), false);
  assert.equal(progress.certificateId, null);
});

test('completing all 4 exams >= 70% issues an official CYF certificate', () => {
  let progress = createInitialProgress('Priya Nair');
  for (const level of ['beginner', 'intermediate', 'expert', 'advanced'] as const) {
    const questions = LEVEL_EXAMS[level];
    const allCorrect: Record<string, number> = {};
    questions.forEach((q) => {
      allCorrect[q.id] = q.correctIndex;
    });
    const res = evaluateExam(level, questions, allCorrect, '2026-12-07T10:00:00.000Z');
    assert.equal(res.scorePercent, 100);
    progress = recordExamAttempt(progress, res, '2026-12-07');
  }

  assert.equal(isCourseCompleted(progress), true);
  assert.ok(progress.certificateId?.startsWith('CYF-20261207-PN-'));
  assert.equal(progress.certificateIssuedAt, '2026-12-07T10:00:00.000Z');
});

test('lesson completion, speaking practice, daily growth and streak tracking', () => {
  let progress = createInitialProgress('Samir Patel');
  progress = recordLessonCompletion(progress, 'beginner-1', 25, 8, '2026-12-05');
  progress = recordLessonCompletion(progress, 'beginner-2', 25, 8, '2026-12-06');
  progress = recordSpeakingPractice(progress, 6, 35, '2026-12-07');

  assert.equal(progress.completedLessonIds.length, 2);
  assert.equal(progress.xp, 85);
  assert.equal(calculateStreak(progress.dailyHistory, '2026-12-07'), 3);

  const last7 = getLast7DaysActivity(progress.dailyHistory, '2026-12-07');
  assert.equal(last7.length, 7);
  assert.equal(last7[6].speakingSessions, 1);
  assert.equal(last7[5].lessonsCompleted, 1);
});

test('initial progress requires first-visit language permission defaulting to Bengali', () => {
  const progress = createInitialProgress('Tania Rahman');
  assert.equal(progress.language, 'bn');
  assert.equal(progress.languageConfirmed, false);
});

test('every vocabulary word across all 400 lessons and core words have Bengali meanings', () => {
  assert.ok(getLocalBengaliMeaning('greeting'));
  assert.ok(getLocalBengaliMeaning('polite'));
  assert.ok(getLocalBengaliMeaning('greetings'));

  const missing: string[] = [];
  for (const lesson of ALL_LESSONS) {
    for (const vocab of lesson.vocabulary) {
      if (!getLocalBengaliMeaning(vocab.word)) {
        missing.push(vocab.word);
      }
    }
  }
  assert.deepEqual(missing, []);
});

test('all 11 languages of Bangladesh are configured with valid UI bases and greetings', () => {
  const expectedIds = [
    'bn',
    'ctg',
    'syl',
    'rhg',
    'ccp',
    'rmz',
    'grt',
    'sat',
    'trp',
    'mni',
    'en',
  ];
  assert.equal(BANGLADESH_LANGUAGES.length, 11);
  assert.deepEqual(
    BANGLADESH_LANGUAGES.map((l) => l.id),
    expectedIds
  );

  for (const id of expectedIds) {
    assert.equal(isValidBangladeshLanguageId(id), true);
    const meta = getBangladeshLanguage(id);
    assert.ok(meta.welcomePhrase.length > 5);
    assert.ok(meta.nativeName.length > 2);
    assert.equal(meta.uiBase, id === 'en' ? 'en' : 'bn');
  }
});

test('resumes directly from exact saved XP, completed lessons (10 lessons), mother language, and view', () => {
  let progress = createInitialProgress('Nusrat Jahan');
  progress.motherLanguage = 'syl';
  progress.language = 'bn';
  progress.languageConfirmed = true;
  progress.lastView = 'lesson';

  for (let i = 1; i <= 10; i += 1) {
    const lessonId = `beginner-${i}`;
    progress = recordLessonCompletion(progress, lessonId, 25, 8, '2026-12-08');
    progress.activeLessonId = getNextRecommendedLessonId(
      'beginner',
      progress.completedLessonIds
    );
  }

  assert.equal(progress.completedLessonIds.length, 10);
  assert.equal(progress.xp, 250);
  assert.equal(progress.activeLessonId, 'beginner-11');

  const resume = getResumeLessonId(progress);
  assert.equal(resume.levelId, 'beginner');
  assert.equal(resume.lessonId, 'beginner-11');

  const restored = sanitizeProgress(JSON.parse(JSON.stringify(progress)));
  assert.equal(restored.motherLanguage, 'syl');
  assert.equal(restored.language, 'bn');
  assert.equal(restored.languageConfirmed, true);
  assert.equal(restored.lastView, 'lesson');
  assert.equal(restored.xp, 250);
  assert.equal(restored.completedLessonIds.length, 10);
  assert.equal(restored.activeLessonId, 'beginner-11');
});

test('world language catalog includes all 195 countries from Afghanistan to Zimbabwe', () => {
  assert.equal(WORLD_COUNTRIES.length, 195);
  assert.equal(WORLD_COUNTRIES[0].country, 'Afghanistan');
  assert.deepEqual(WORLD_COUNTRIES[0].languages, ['Pashto', 'Dari (Persian)']);
  assert.equal(WORLD_COUNTRIES[194].country, 'Zimbabwe');
  assert.deepEqual(WORLD_COUNTRIES[194].languages, ['English', 'Shona', 'Ndebele']);

  const bangladesh = findCountryEntry('Bangladesh');
  assert.ok(bangladesh);
  assert.deepEqual(bangladesh.languages, ['Bengali']);

  const pashtoMatches = searchWorldCountries('Pashto');
  assert.equal(pashtoMatches.length, 1);
  assert.equal(pashtoMatches[0].country, 'Afghanistan');

  const hindiNativeMatches = searchWorldCountries('हिन्दी');
  assert.ok(hindiNativeMatches.some((c) => c.country === 'India'));
  const bengaliNativeMatches = searchWorldCountries('বাংলা');
  assert.ok(bengaliNativeMatches.some((c) => c.country === 'Bangladesh'));
  const japaneseNativeMatches = searchWorldCountries('日本語');
  assert.ok(japaneseNativeMatches.some((c) => c.country === 'Japan'));

  assert.equal(isRtlLanguage('Arabic'), true);
  assert.equal(isRtlLanguage('Pashto'), true);
  assert.equal(isRtlLanguage('Dari (Persian)'), true);
  assert.equal(isRtlLanguage('Spanish'), false);
  assert.equal(isRtlLanguage('Bengali'), false);
});

test('hydrateUiStrings builds full translated UI strings preserving placeholder formatters', () => {
  const ui = hydrateUiStrings({
    'nav.roadmap': 'Mapa de ruta',
    'roadmap.minPerDay': '{0} min / día',
    'roadmap.stageOf4': 'Etapa {0} de 4 · {1} · {2} lecciones',
  });
  assert.equal(ui.nav.roadmap, 'Mapa de ruta');
  assert.equal(ui.roadmap.minPerDay(20), '20 min / día');
  assert.equal(ui.roadmap.stageOf4(2, 'Intermedio', 100), 'Etapa 2 de 4 · Intermedio · 100 lecciones');
});

test('sanitizeProgress persists selectedCountry and selectedLanguageName across restarts', () => {
  const progress = createInitialProgress('Carlos Vega');
  progress.selectedCountry = 'Spain';
  progress.selectedLanguageName = 'Spanish';
  progress.language = 'en';
  progress.languageConfirmed = true;
  progress.xp = 150;
  progress.completedLessonIds = ['beginner-1', 'beginner-2', 'beginner-3'];

  const restored = sanitizeProgress(JSON.parse(JSON.stringify(progress)));
  assert.equal(restored.selectedCountry, 'Spain');
  assert.equal(restored.selectedLanguageName, 'Spanish');
  assert.equal(restored.xp, 150);
  assert.equal(restored.completedLessonIds.length, 3);
  assert.equal(restored.languageConfirmed, true);
});

test('buildCurriculumBatchItems splits priority modules (all headers + first 2 modules) from remaining modules', () => {
  const modules = getModulesForLevel('beginner');
  const { priority, remaining } = buildCurriculumBatchItems(modules);

  assert.equal(modules.length, 10);
  // All 10 module titles & grammar titles are in priority
  for (const mod of modules) {
    assert.equal(priority[`mod:${mod.moduleIndex}:title`], mod.moduleTitle);
    assert.ok(priority[`mod:${mod.moduleIndex}:grammar`]);
  }
  // First 2 modules' lessons are in priority; modules 3-10 are in remaining
  assert.ok(priority['lesson:beginner-1:title']);
  assert.ok(priority['lesson:beginner-1:objective']);
  assert.equal(remaining['lesson:beginner-1:title'], undefined);
  assert.ok(remaining['lesson:beginner-31:title']);
  assert.equal(priority['lesson:beginner-31:title'], undefined);
});

test('buildLessonBatchItems and buildExamBatchItems extract every learner-facing field', () => {
  const lesson = getLessonById('beginner-1');
  assert.ok(lesson);
  const lessonItems = buildLessonBatchItems(lesson);
  assert.equal(lessonItems['meta.title'], lesson.title);
  assert.equal(lessonItems['grammar.explanation'], lesson.grammar.explanation);
  assert.equal(lessonItems['vocab.0.wordMeaning'], lesson.vocabulary[0].meaning);
  assert.equal(lessonItems['dialogue.line.0'], lesson.dialogue.lines[0].text);
  assert.equal(lessonItems['ex.0.prompt'], lesson.exercises[0].prompt);
  assert.equal(lessonItems['speak.targetSentence'], lesson.speakingPrompt.targetSentence);

  const examItems = buildExamBatchItems(LEVEL_EXAMS.beginner);
  const firstQ = LEVEL_EXAMS.beginner[0];
  assert.equal(examItems[`q.${firstQ.id}.category`], firstQ.category);
  assert.equal(examItems[`q.${firstQ.id}.prompt`], firstQ.prompt);
  assert.equal(examItems[`q.${firstQ.id}.explanation`], firstQ.explanation);
});

test('getFriendlyErrorMessage maps HIGH_DEMAND and raw temporary demand strings to localized UI errors', () => {
  const rawDemandErr =
    'This model is currently experiencing high demand. Spikes in demand are usually temporary. Please try again later.';

  assert.equal(
    getFriendlyErrorMessage({ errorCode: 'HIGH_DEMAND', error: rawDemandErr }, 'Fallback', EN_STRINGS),
    EN_STRINGS.errors.highDemand
  );
  assert.equal(
    getFriendlyErrorMessage({ errorCode: 'HIGH_DEMAND' }, 'Fallback', BN_STRINGS),
    BN_STRINGS.errors.highDemand
  );
  assert.equal(
    getFriendlyErrorMessage(rawDemandErr, 'Fallback', BN_STRINGS),
    BN_STRINGS.errors.highDemand
  );
  assert.equal(
    getFriendlyErrorMessage({ errorCode: 'RATE_LIMITED' }, 'Fallback', BN_STRINGS),
    BN_STRINGS.errors.rateLimited
  );
  assert.ok(!getFriendlyErrorMessage(rawDemandErr, 'Fallback', BN_STRINGS).includes('currently experiencing high demand'));
});

test('built-in Bengali content packs cover Beginner Modules 1-2, Lesson 1 completely, and Beginner Exam completely', () => {
  const currPack = getBuiltinCurriculumPack('Bengali', 'beginner');
  for (let m = 1; m <= 10; m += 1) {
    assert.ok(currPack[`mod:${m}:title`], `Missing Bengali title for module ${m}`);
    assert.ok(currPack[`mod:${m}:grammar`], `Missing Bengali grammar for module ${m}`);
  }
  for (let i = 1; i <= 20; i += 1) {
    assert.ok(currPack[`lesson:beginner-${i}:title`], `Missing Bengali lesson ${i} title`);
    assert.ok(currPack[`lesson:beginner-${i}:objective`], `Missing Bengali lesson ${i} objective`);
  }

  const lesson1 = getLessonById('beginner-1');
  assert.ok(lesson1);
  const lessonPack = getBuiltinLessonPack('Bengali', 'beginner-1');
  const requiredLessonKeys = Object.keys(buildLessonBatchItems(lesson1));
  const missingLessonKeys = requiredLessonKeys.filter((k) => !lessonPack[k]);
  assert.deepEqual(missingLessonKeys, []);

  const examPack = getBuiltinExamPack('Bengali', 'beginner');
  const requiredExamKeys = Object.keys(buildExamBatchItems(LEVEL_EXAMS.beginner));
  const missingExamKeys = requiredExamKeys.filter((k) => !examPack[k]);
  assert.deepEqual(missingExamKeys, []);
});

test('built-in Hindi content packs cover Beginner Modules 1-2, Lesson 1 completely, and Beginner Exam completely', () => {
  const currPack = getBuiltinCurriculumPack('Hindi', 'beginner');
  for (let m = 1; m <= 10; m += 1) {
    assert.ok(currPack[`mod:${m}:title`], `Missing Hindi title for module ${m}`);
    assert.ok(currPack[`mod:${m}:grammar`], `Missing Hindi grammar for module ${m}`);
  }
  for (let i = 1; i <= 20; i += 1) {
    assert.ok(currPack[`lesson:beginner-${i}:title`], `Missing Hindi lesson ${i} title`);
    assert.ok(currPack[`lesson:beginner-${i}:objective`], `Missing Hindi lesson ${i} objective`);
  }

  const lesson1 = getLessonById('beginner-1');
  assert.ok(lesson1);
  const lessonPack = getBuiltinLessonPack('Hindi', 'beginner-1');
  const requiredLessonKeys = Object.keys(buildLessonBatchItems(lesson1));
  const missingLessonKeys = requiredLessonKeys.filter((k) => !lessonPack[k]);
  assert.deepEqual(missingLessonKeys, []);

  const examPack = getBuiltinExamPack('Hindi', 'beginner');
  const requiredExamKeys = Object.keys(buildExamBatchItems(LEVEL_EXAMS.beginner));
  const missingExamKeys = requiredExamKeys.filter((k) => !examPack[k]);
  assert.deepEqual(missingExamKeys, []);
});

test('getImmediateUiStrings provides complete instant UI packs for Bengali, Hindi, Urdu, Arabic, Japanese, and Spanish', () => {
  const bn = getImmediateUiStrings('Bengali');
  assert.equal(bn.needsRemoteTranslation, false);
  assert.equal(bn.strings.nav.roadmap, BN_STRINGS.nav.roadmap);

  for (const lang of ['Hindi', 'Urdu', 'Arabic', 'Japanese', 'Spanish'] as const) {
    const res = getImmediateUiStrings(lang);
    assert.equal(res.needsRemoteTranslation, false, `${lang} should have complete built-in UI pack`);
    assert.notEqual(
      res.strings.roadmap.heroTitle,
      EN_STRINGS.roadmap.heroTitle,
      `${lang} heroTitle must not fall back to English`
    );
    assert.notEqual(
      res.strings.nav.settings,
      EN_STRINGS.nav.settings,
      `${lang} nav.settings must not fall back to English`
    );
  }

  const hi = getImmediateUiStrings('Hindi');
  assert.equal(hi.strings.nav.roadmap, 'रोडमैप');
  assert.equal(hi.strings.nav.curriculum, 'पाठ्यक्रम');
  assert.equal(hi.strings.exams.hubTitle, 'CYF स्तर गेट परीक्षाएं');
  assert.equal(hi.strings.speaking.title, 'स्पीकिंग टेस्ट');
  assert.equal(hi.strings.nav.speaking, 'स्पीकिंग टेस्ट');

  const ur = getImmediateUiStrings('Urdu');
  assert.equal(ur.strings.nav.settings, 'ترتیبات');
  assert.equal(ur.strings.roadmap.resumeLesson, 'موجودہ سبق شروع کریں');

  const ar = getImmediateUiStrings('Arabic');
  assert.equal(ar.strings.nav.settings, 'الإعدادات');
  assert.equal(ar.strings.roadmap.resumeLesson, 'استئناف الدرس الحالي');

  const fr = getImmediateUiStrings('French');
  assert.equal(fr.needsRemoteTranslation, true);
});

test('all 110 languages across all 195 countries have complete offline UI packs and native display names', () => {
  const uniqueLanguages = new Set<string>();
  for (const country of WORLD_COUNTRIES) {
    for (const lang of country.languages) {
      uniqueLanguages.add(lang);
    }
  }

  assert.ok(uniqueLanguages.size >= 100);
  const templateKeys = Object.keys(EN_UI_TEMPLATE);
  const i18nDir = path.resolve(process.cwd(), 'public/i18n');

  for (const lang of uniqueLanguages) {
    assert.ok(getNativeDisplayName(lang).trim().length > 0, `Missing native display name for ${lang}`);
    assert.ok(getBcp47Locale(lang).trim().length > 0, `Missing BCP-47 locale for ${lang}`);

    if (isEnglishLanguageName(lang) || isBengaliLanguageName(lang)) {
      continue;
    }

    const builtin = getBuiltinWorldUiPack(lang);
    if (builtin) {
      assert.ok(
        Object.keys(builtin).length >= templateKeys.length - 5,
        `Built-in UI pack for ${lang} is incomplete`
      );
      continue;
    }

    const slug = getLanguageSlug(lang);
    const jsonPath = path.join(i18nDir, `${slug}.json`);
    assert.ok(fs.existsSync(jsonPath), `Missing offline UI pack JSON for ${lang} at ${jsonPath}`);
    const parsed = JSON.parse(fs.readFileSync(jsonPath, 'utf-8')) as Record<string, string>;
    assert.ok(
      Object.keys(parsed).length >= templateKeys.length - 5,
      `Static UI pack for ${lang} has only ${Object.keys(parsed).length}/${templateKeys.length} keys`
    );

    const hydrated = hydrateUiStrings(parsed);
    assert.ok(hydrated.roadmap.heroTitle.trim().length > 0);
    assert.ok(hydrated.nav.settings.trim().length > 0);

    let localizedCount = 0;
    for (const key of templateKeys) {
      if (parsed[key] && parsed[key] !== EN_UI_TEMPLATE[key]) {
        localizedCount += 1;
      }
    }
    assert.ok(
      localizedCount >= 100,
      `${lang} localized only ${localizedCount}/${templateKeys.length} keys`
    );
  }

  for (const majorLang of [
    'French',
    'German',
    'Portuguese',
    'Russian',
    'Mandarin Chinese',
    'Korean',
    'Turkish',
    'Indonesian',
    'Persian (Farsi)',
    'Pashto',
    'Dari (Persian)',
    'Nepali',
    'Italian',
    'Vietnamese',
    'Thai',
    'Malay',
    'Swahili',
    'Sinhala',
    'Tamil',
    'Dutch',
    'Polish',
    'Ukrainian',
    'Burmese',
  ]) {
    const slug = getLanguageSlug(majorLang);
    const parsed = JSON.parse(
      fs.readFileSync(path.join(i18nDir, `${slug}.json`), 'utf-8')
    ) as Record<string, string>;
    let localizedCount = 0;
    for (const key of templateKeys) {
      if (parsed[key] && parsed[key] !== EN_UI_TEMPLATE[key]) {
        localizedCount += 1;
      }
    }
    assert.ok(
      localizedCount >= 275,
      `${majorLang} localized only ${localizedCount}/${templateKeys.length} keys`
    );
  }
});

import {
  evaluatePronunciationLocally,
  generateLocalDialogueReply,
  isStaticHostHttpResponse,
} from './localSpeechFallback';

test('Live Server compatibility: local speech fallback, relative assets, and static-app entry exist', () => {
  const feedback = evaluatePronunciationLocally({
    targetText: 'Good morning, my name is Jordan.',
    spokenTranscript: 'Good morning my name is Jordan',
  });
  assert.ok(feedback.overallScore >= 85);
  assert.equal(feedback.transcript, 'Good morning my name is Jordan');

  const partialFeedback = evaluatePronunciationLocally({
    targetText: 'Good morning, my name is Jordan.',
    spokenTranscript: 'Good morning',
  });
  assert.ok(partialFeedback.overallScore < feedback.overallScore);

  const reply = generateLocalDialogueReply({
    level: 'beginner',
    scenario: 'Coffee Shop Order',
    userMessage: 'I would like a large tea please.',
  });
  assert.ok(reply.tutorReply.includes('Coffee Shop Order'));
  assert.ok(reply.followUpPrompt.length > 10);
  assert.ok(reply.grammarUpgrade.length > 10);

  assert.equal(
    isStaticHostHttpResponse(new Response('Not Found', { status: 404 })),
    true
  );
  assert.equal(
    isStaticHostHttpResponse(
      new Response('<!doctype html>', {
        status: 200,
        headers: { 'content-type': 'text/html' },
      })
    ),
    true
  );
  assert.equal(
    isStaticHostHttpResponse(
      new Response('{"ok":true}', {
        status: 200,
        headers: { 'content-type': 'application/json' },
      })
    ),
    false
  );

  const rootDir = path.resolve(process.cwd());
  const indexHtml = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf-8');
  assert.ok(indexHtml.includes('./static-app/app.css'));
  assert.ok(indexHtml.includes('./static-app/app.js'));
  assert.ok(fs.existsSync(path.join(rootDir, 'static-app', 'app.js')));
  assert.ok(fs.existsSync(path.join(rootDir, 'static-app', 'app.css')));
});

test('gate exam questions rotate with zero repeats across <70% retakes', () => {
  for (const level of ['beginner', 'intermediate', 'expert', 'advanced'] as const) {
    const pool = getLevelExamPool(level);
    assert.ok(pool.length >= 200, `${level} pool should have >= 200 unique questions`);
  }

  let progress = createInitialProgress('Retake Learner');
  const seenSoFar = new Set<string>();
  let prevIds = new Set<string>();

  // Simulate 10 consecutive failed (<70%) attempts: zero questions may repeat across attempts 1..10
  for (let attempt = 1; attempt <= 10; attempt += 1) {
    const questions = selectExamQuestionsForAttempt(
      'beginner',
      attempt,
      progress.seenExamQuestionIds.beginner ?? [],
      12
    );
    assert.equal(questions.length, 12);

    const currentIds = new Set<string>();
    for (const q of questions) {
      assert.equal(q.options.length, 4);
      assert.equal(new Set(q.options).size, 4);
      assert.ok(q.correctIndex >= 0 && q.correctIndex < 4);
      assert.equal(seenSoFar.has(q.id), false, `Question ${q.id} repeated on attempt ${attempt}`);
      assert.equal(prevIds.has(q.id), false);
      seenSoFar.add(q.id);
      currentIds.add(q.id);
    }

    // Answer only 4/12 correctly (33% < 70%)
    const failAnswers: Record<string, number> = {};
    questions.forEach((q, idx) => {
      failAnswers[q.id] = idx < 4 ? q.correctIndex : (q.correctIndex + 1) % 4;
    });
    const res = evaluateExam('beginner', questions, failAnswers);
    assert.equal(res.passed, false);
    assert.ok(res.scorePercent < PASS_THRESHOLD);

    progress = recordExamAttempt(progress, res, '2026-12-13');
    assert.equal(progress.examAttemptsByLevel.beginner, attempt);
    prevIds = currentIds;
  }

  // Even after exhausting the 212-question pool (attempt 19), questions differ from attempt 18
  const fullSeen = getLevelExamPool('beginner').map((q) => q.id);
  const recycled = selectExamQuestionsForAttempt('beginner', 19, fullSeen, 12);
  const lastTail = new Set(fullSeen.slice(-12));
  assert.equal(recycled.length, 12);
  assert.equal(
    recycled.some((q) => lastTail.has(q.id)),
    false
  );
});

test('practice hub provides 400 distinct practice exams (100 per level) with rotating retakes', () => {
  const all = getAllPracticeExamSummaries();
  assert.equal(TOTAL_PRACTICE_EXAMS, 400);
  assert.equal(PRACTICE_EXAMS_PER_LEVEL, 100);
  assert.equal(all.length, 400);

  const uniqueIds = new Set(all.map((e) => e.id));
  assert.equal(uniqueIds.size, 400);

  for (const level of ['beginner', 'intermediate', 'expert', 'advanced'] as const) {
    const levelSummaries = getPracticeExamSummaries(level);
    assert.equal(levelSummaries.length, 100);

    for (const num of [1, 50, 100]) {
      const attempt1 = getPracticeExam(level, num, 1);
      const attempt2 = getPracticeExam(level, num, 2);
      assert.equal(attempt1.questions.length, 5);
      assert.equal(attempt2.questions.length, 5);

      for (const q of [...attempt1.questions, ...attempt2.questions]) {
        assert.equal(q.options.length, 4);
        assert.equal(new Set(q.options).size, 4);
        assert.ok(q.correctIndex >= 0 && q.correctIndex < 4);
      }

      // Retake questions change prompts/selection compared to attempt 1
      assert.notDeepEqual(
        attempt1.questions.map((q) => q.prompt),
        attempt2.questions.map((q) => q.prompt)
      );
    }
  }

  let progress = createInitialProgress('Practice Learner');
  progress = recordPracticeExamAttempt(progress, 'intermediate-practice-42', 60, '2026-12-13');
  progress = recordPracticeExamAttempt(progress, 'intermediate-practice-42', 80, '2026-12-13');
  assert.equal(progress.practiceExamScores['intermediate-practice-42'], 80);
  assert.equal(progress.practiceExamAttempts['intermediate-practice-42'], 2);

  const restored = sanitizeProgress(JSON.parse(JSON.stringify(progress)));
  assert.equal(restored.practiceExamScores['intermediate-practice-42'], 80);
  assert.equal(restored.practiceExamAttempts['intermediate-practice-42'], 2);
});

test('vocabulary catalog aggregates 4 levels, supports filtering/quiz rotation, and persists mastery', () => {
  const all = getAllVocabularyEntries();
  assert.ok(all.length >= 600, `Expected rich catalog, got ${all.length}`);

  for (const level of ['beginner', 'intermediate', 'expert', 'advanced'] as const) {
    const entries = getVocabularyForLevel(level);
    assert.ok(entries.length >= 150, `${level} should have >= 150 unique words`);
  }

  const beg = getVocabularyForLevel('beginner');
  const firstWord = beg[0].word;
  const searchMatches = filterVocabularyEntries(beg, { query: firstWord });
  assert.ok(searchMatches.some((e) => e.word === firstWord));

  const quiz1 = buildVocabularyQuiz('beginner', 1, 10);
  const quiz2 = buildVocabularyQuiz('beginner', 2, 10);
  assert.equal(quiz1.length, 10);
  assert.equal(quiz2.length, 10);
  for (const q of [...quiz1, ...quiz2]) {
    assert.equal(q.options.length, 4);
    assert.equal(new Set(q.options).size, 4);
    assert.ok(q.correctIndex >= 0 && q.correctIndex < 4);
  }
  assert.notDeepEqual(
    quiz1.map((q) => q.word),
    quiz2.map((q) => q.word)
  );

  let progress = createInitialProgress('Vocab Learner');
  progress.lastView = 'vocabulary';
  progress = toggleVocabularyWordMastered(progress, firstWord, '2026-12-13');
  assert.equal(progress.masteredVocabularyWords.includes(firstWord.toLowerCase()), true);
  assert.equal(progress.xp, 5);

  progress = recordVocabularyQuizCompletion(
    progress,
    [quiz1[1].word, quiz1[2].word],
    2,
    '2026-12-13'
  );
  assert.equal(progress.xp, 15);
  assert.equal(progress.masteredVocabularyWords.length >= 3, true);

  const restored = sanitizeProgress(JSON.parse(JSON.stringify(progress)));
  assert.equal(restored.lastView, 'vocabulary');
  assert.equal(restored.masteredVocabularyWords.includes(firstWord.toLowerCase()), true);

  for (const lang of ['English', 'Bengali', 'Hindi', 'Urdu', 'Arabic', 'Japanese', 'Spanish'] as const) {
    const { strings } = getImmediateUiStrings(lang);
    assert.ok(strings.nav.vocabulary.trim().length > 0);
    assert.ok(strings.nav.practice.trim().length > 0);
  }
});

test('exam result cards record every gate & practice attempt, backfill legacy scores, and persist across restarts', () => {
  let progress = createInitialProgress('Result Card Learner');
  const begQuestions = LEVEL_EXAMS.beginner;
  const passAnswers: Record<string, number> = {};
  begQuestions.forEach((q, idx) => {
    passAnswers[q.id] = idx < 10 ? q.correctIndex : (q.correctIndex + 1) % 4;
  });

  const gateRes = evaluateExam('beginner', begQuestions, passAnswers, '2026-12-13T10:00:00.000Z');
  progress = recordExamAttempt(progress, gateRes, '2026-12-13');
  progress = recordPracticeExamAttempt(
    progress,
    'beginner-practice-3',
    80,
    '2026-12-13',
    {
      correctCount: 4,
      totalCount: 5,
      title: '#3 · Everyday Greetings & Introductions',
      attemptedAt: '2026-12-13T10:05:00.000Z',
    }
  );

  const cards = getAllExamResultCards(progress);
  assert.equal(cards.length, 2);
  assert.equal(cards[0].kind, 'practice');
  assert.equal(cards[0].scorePercent, 80);
  assert.equal(cards[0].correctCount, 4);
  assert.equal(cards[0].totalCount, 5);
  assert.equal(cards[1].kind, 'gate');
  assert.equal(cards[1].scorePercent, 83);
  assert.ok((cards[1].categoryBreakdown?.length ?? 0) >= 1);

  const stats = getResultCardStats(cards);
  assert.equal(stats.totalCards, 2);
  assert.equal(stats.passedCount, 2);
  assert.equal(stats.averageScore, 82);

  // Persistence across restarts
  const restored = sanitizeProgress(JSON.parse(JSON.stringify(progress)));
  assert.equal(getAllExamResultCards(restored).length, 2);

  // Legacy score backfilling when examResultCards array was empty
  const legacyProgress = createInitialProgress('Legacy Learner');
  legacyProgress.bestExamScores.beginner = 92;
  legacyProgress.passedExams = ['beginner'];
  legacyProgress.practiceExamScores['beginner-practice-1'] = 60;
  const backfilled = getAllExamResultCards(legacyProgress);
  assert.equal(backfilled.length, 2);
  assert.ok(backfilled.some((c) => c.kind === 'gate' && c.scorePercent === 92 && c.isBackfilled));
  assert.ok(backfilled.some((c) => c.kind === 'practice' && c.scorePercent === 60 && c.isBackfilled));

  for (const lang of ['English', 'Bengali', 'Hindi', 'Urdu', 'Arabic', 'Japanese', 'Spanish'] as const) {
    const { strings } = getImmediateUiStrings(lang);
    assert.ok(strings.settings.tabResultCards.trim().length > 0);
    assert.ok(strings.settings.downloadCardBtn.trim().length > 0);
  }

  const codeA = formatVerificationCode(cards[0]);
  const codeA2 = formatVerificationCode(cards[0]);
  const codeB = formatVerificationCode(cards[1]);
  assert.equal(codeA, codeA2);
  assert.notEqual(codeA, codeB);
  assert.match(codeA, /^CYF-BEG-P1-[0-9A-F]{6}$/);
  assert.match(codeB, /^CYF-BEG-G1-[0-9A-F]{6}$/);
});

test('200 speaking tests have exact 200-word scripts, progressive green matching, and saved result cards', () => {
  const allTests = getAllSpeakingTests();
  assert.equal(TOTAL_SPEAKING_TESTS, 200);
  assert.equal(SPEAKING_TESTS_PER_LEVEL, 50);
  assert.equal(SPEAKING_TEST_WORD_TARGET, 200);
  assert.equal(allTests.length, 200);
  assert.equal(new Set(allTests.map((t) => t.id)).size, 200);

  for (const level of ['beginner', 'intermediate', 'expert', 'advanced'] as const) {
    const perLevel = getSpeakingTestsForLevel(level);
    assert.equal(perLevel.length, 50, `${level} should have 50 speaking tests`);
  }

  for (const item of allTests) {
    const tokens = tokenizeScriptWords(item.script);
    assert.equal(item.wordCount, 200, `${item.id} wordCount should be 200`);
    assert.equal(
      tokens.length,
      200,
      `${item.id} script should tokenize to exactly 200 words (got ${tokens.length})`
    );
    const unpronounceable = tokens.filter((t) => t.normalized.length === 0);
    assert.deepEqual(unpronounceable, [], `${item.id} has non-pronounceable token`);
  }

  const firstTest = allTests[0];
  const tokens = tokenizeScriptWords(firstTest.script);

  // Partial spoken delivery turns only matching words green
  const first30Text = tokens
    .slice(0, 30)
    .map((t) => t.raw)
    .join(' ');
  const evalMeta = {
    testId: firstTest.id,
    levelId: firstTest.levelId,
    testNumber: firstTest.testNumber,
    globalNumber: firstTest.globalNumber,
    title: firstTest.title,
  };
  const partialMatch = matchSpokenTranscriptToScript(tokens, first30Text, new Set(), 0);
  assert.equal(partialMatch.matchedIndices.size, 30);
  const partialEval = evaluateSpeakingTestResult(
    evalMeta,
    tokens,
    partialMatch.matchedIndices,
    15
  );
  assert.equal(partialEval.accuracyPercent, 15);
  assert.equal(partialEval.passed, false);

  // Speaking the entire 200-word script turns all 200 words green and achieves 100% pass
  const fullText = tokens.map((t) => t.raw).join(' ');
  const fullMatch = matchSpokenTranscriptToScript(
    tokens,
    fullText,
    partialMatch.matchedIndices,
    partialMatch.cursorIndex
  );
  assert.equal(fullMatch.matchedIndices.size, 200);
  const fullEval = evaluateSpeakingTestResult(evalMeta, tokens, fullMatch.matchedIndices, 90);
  assert.equal(fullEval.accuracyPercent, 100);
  assert.equal(fullEval.passed, true);
  assert.ok(fullEval.wpm > 0);

  let progress = createInitialProgress('Speaking Graduate');
  progress = recordSpeakingTestAttempt(
    progress,
    firstTest.id,
    fullEval.accuracyPercent,
    {
      title: `#${firstTest.testNumber} · ${firstTest.title}`,
      matchedWords: fullEval.matchedWords,
      totalWords: fullEval.totalWords,
      durationMinutes: 2,
      attemptedAt: '2026-12-14T10:00:00.000Z',
    },
    '2026-12-14'
  );

  assert.equal(progress.speakingTestScores[firstTest.id], 100);
  assert.equal(progress.speakingTestAttempts[firstTest.id], 1);
  assert.equal(progress.xp, 45);
  const cards = getAllExamResultCards(progress);
  assert.equal(cards.length, 1);
  assert.equal(cards[0].kind, 'speaking');
  assert.equal(cards[0].correctCount, 200);
  assert.equal(cards[0].totalCount, 200);
  assert.match(formatVerificationCode(cards[0]), /^CYF-BEG-S1-[0-9A-F]{6}$/);

  const restored = sanitizeProgress(JSON.parse(JSON.stringify(progress)));
  assert.equal(restored.speakingTestScores[firstTest.id], 100);
  assert.equal(restored.speakingTestAttempts[firstTest.id], 1);
  assert.equal(getAllExamResultCards(restored)[0].kind, 'speaking');

  assert.equal(EN_STRINGS.nav.speaking, 'Speaking Test');
  assert.equal(EN_STRINGS.speaking.title, 'Speaking Test');
});

test('speaking microphone helpers normalize MIME types, select recorder fallback on SpeechRecognition errors, and expose /api/speech-transcribe', () => {
  assert.equal(normalizeAudioMimeType('audio/webm;codecs=opus'), 'audio/webm');
  assert.equal(normalizeAudioMimeType('audio/mp4; codecs=mp4a.40.2'), 'audio/mp4');
  assert.equal(normalizeAudioMimeType('audio/ogg;codecs=opus'), 'audio/ogg');
  assert.equal(normalizeAudioMimeType('unknown/bin'), 'audio/webm');

  assert.equal(shouldFallbackToAudioRecorder('network'), true);
  assert.equal(shouldFallbackToAudioRecorder('service-not-allowed'), true);
  assert.equal(shouldFallbackToAudioRecorder('audio-capture'), true);
  assert.equal(shouldFallbackToAudioRecorder('language-not-supported'), true);
  assert.equal(shouldFallbackToAudioRecorder('no-speech'), false);

  assert.match(describeMicrophoneError('NotAllowedError'), /permission/i);
  assert.match(describeMicrophoneError('NotFoundError'), /No microphone/i);
  assert.match(describeMicrophoneError('NotReadableError'), /busy/i);
  assert.match(describeMicrophoneError('unsupported'), /HTTPS or localhost/i);

  const serverSrc = fs.readFileSync(path.resolve(process.cwd(), 'server.ts'), 'utf-8');
  assert.equal(serverSrc.includes("'/api/speech-transcribe'"), true);
  assert.equal(serverSrc.includes("'gemini-3.5-transcribe'"), true);
});

test('speaking matcher turns numbers green both ways, isolates repeated "the", and uses stories', () => {
  // 1. Bidirectional numbers & ordinals
  const numScript =
    'At 7:30 on her 1st trip, Maya bought 25 notebooks and two hundred stamps, then waited 15 minutes at gate 8.';
  const numTokens = tokenizeScriptWords(numScript);

  const spokenNumRes = matchSpokenTranscriptToScript(
    numTokens,
    'at seven thirty on her first trip maya bought twenty five notebooks and 200 stamps then waited fifteen minutes at gate eight',
    new Set(),
    0
  );
  assert.equal(spokenNumRes.matchedIndices.size, numTokens.length);

  // Reverse direction: script uses written words ("twenty five"), mobile STT emits digits ("25")
  const writtenScriptTokens = tokenizeScriptWords('She counted twenty five coins and two hundred tickets.');
  const mobileDigitRes = matchSpokenTranscriptToScript(
    writtenScriptTokens,
    'she counted 25 coins and 200 tickets',
    new Set(),
    0
  );
  assert.equal(mobileDigitRes.matchedIndices.size, writtenScriptTokens.length);

  // 2. Saying "the" once only highlights ONE matching "the", NOT later occurrences of "the"
  const theTokens = tokenizeScriptWords(
    'The boy walked past the baker toward the bridge while the train crossed the river.'
  );
  // Expect "the" at indices: 0, 3, 6, 9, 12
  const afterFirstThe = matchSpokenTranscriptToScript(theTokens, 'the', new Set(), 0);
  assert.deepEqual([...afterFirstThe.matchedIndices], [0]);

  // Saying "the" again when cursor is at index 1 ("boy") MUST NOT match index 3, 6, 9, or 12
  const isolatedSecondThe = matchSpokenTranscriptToScript(
    theTokens,
    'the',
    afterFirstThe.matchedIndices,
    afterFirstThe.cursorIndex
  );
  assert.deepEqual([...isolatedSecondThe.matchedIndices], [0]);

  // Even when jumping ahead or after saying "the boy walked", no later "the" turns green early
  const phraseRes = matchSpokenTranscriptToScript(theTokens, 'the boy walked past', new Set(), 0);
  assert.deepEqual([...phraseRes.matchedIndices], [0, 1, 2, 3]);
  const extraThe = matchSpokenTranscriptToScript(
    theTokens,
    'the',
    phraseRes.matchedIndices,
    phraseRes.cursorIndex
  );
  // Must stay at [0,1,2,3], NOT jump to 4 ("the" at index 4) before "the baker" or at cursor? Wait index 4 IS cursor!
  // Let's check exact index 4 ("the") vs 7 ("the"), 10 ("the"), 13 ("the")!
  assert.equal(extraThe.matchedIndices.has(7), false);
  assert.equal(extraThe.matchedIndices.has(10), false);
  assert.equal(extraThe.matchedIndices.has(13), false);

  // 3. Incremental SpeechRecognition delta strips previously processed interim words
  const h1 = tokenizeSpokenTranscript('the');
  const h2 = tokenizeSpokenTranscript('the boy');
  const h3 = tokenizeSpokenTranscript('the boy walked');
  assert.deepEqual(extractIncrementalSpokenDelta([], h1), ['the']);
  assert.deepEqual(extractIncrementalSpokenDelta(h1, h2), ['boy']);
  assert.deepEqual(extractIncrementalSpokenDelta(h2, h3), ['walked']);
  assert.deepEqual(extractIncrementalSpokenDelta(h3, h3), []);

  // 4. All 200 speaking tests are genuinely distinct 200-word stories across 10 genres
  const allStories = getAllSpeakingTests();
  assert.equal(allStories.length, 200);
  assert.equal(new Set(allStories.map((s) => s.title)).size, 200);

  for (const level of ['beginner', 'intermediate', 'expert', 'advanced'] as const) {
    const perLevel = getSpeakingTestsForLevel(level);
    const levelGenres = new Set(perLevel.map((s) => s.genre));
    assert.equal(
      levelGenres.size,
      STORY_GENRES.length,
      `${level} should span all ${STORY_GENRES.length} story genres`
    );
  }

  const openingSixWords = new Set<string>();
  for (const story of allStories) {
    assert.equal(story.script.includes('Welcome to speaking test'), false);
    assert.equal(story.script.includes('Early on Tuesday morning'), false);
    assert.equal(story.script.includes('small green umbrella'), false);
    assert.equal(story.script.includes('warm cup of hot tea'), false);
    assert.equal(/[!?.][A-Za-z]/.test(story.script), false, `${story.id} has missing space after punctuation`);
    const sents = story.script.split(/(?<=[.!?])\s+/).map((x) => x.trim().toLowerCase());
    assert.equal(new Set(sents).size, sents.length, `${story.id} contains a duplicate sentence`);
    const storyTokens = tokenizeScriptWords(story.script);
    assert.equal(storyTokens.length, 200, `${story.id} has ${storyTokens.length} words instead of 200`);
    assert.equal(story.script.split(/\n{2,}/).length, 3, `${story.id} should have 3 paragraphs`);
    const prefix = storyTokens
      .slice(0, 6)
      .map((w) => w.normalized)
      .join(' ');
    openingSixWords.add(prefix);
  }
  assert.equal(openingSixWords.size, 200, 'Every speaking story should have a unique 6-word opening');
});

test('every gate exam and all 400 practice exams include 4 topic-based writing parts with verb/grammar, line count, and marks evaluation', () => {
  // 1. All 4 level gate exams include 4 distinct writing topics (Parts 1..4) and rotate on retakes
  for (const level of ['beginner', 'intermediate', 'expert', 'advanced'] as const) {
    const attempt1 = getGateWritingTasks(level, 1);
    const attempt2 = getGateWritingTasks(level, 2);
    assert.equal(attempt1.length, 4);
    assert.equal(attempt2.length, 4);
    assert.deepEqual(
      attempt1.map((t) => t.partNumber),
      [1, 2, 3, 4]
    );
    assert.notDeepEqual(
      attempt1.map((t) => t.title),
      attempt2.map((t) => t.title)
    );
    for (const task of [...attempt1, ...attempt2]) {
      assert.ok(task.prompt.trim().length > 10);
      assert.ok(task.minLines >= 3);
      assert.ok(task.minWords >= 12);
      assert.equal(task.maxMarks, 100);
      assert.ok(task.topicKeywords.length >= 3);
      assert.ok(task.modelAnswer.trim().length > 10);
    }
  }

  // 2. Every single one of the 400 practice exams includes 4 topic-based writing parts
  for (const level of ['beginner', 'intermediate', 'expert', 'advanced'] as const) {
    for (let examNum = 1; examNum <= PRACTICE_EXAMS_PER_LEVEL; examNum += 1) {
      const pExam = getPracticeExam(level, examNum, 1);
      assert.equal(pExam.questions.length, 5);
      assert.equal(pExam.writingParts?.length, 4, `${pExam.id} should have 4 writingParts`);
      assert.deepEqual(
        pExam.writingParts?.map((t) => t.partNumber),
        [1, 2, 3, 4]
      );
      for (const task of pExam.writingParts ?? []) {
        assert.ok(task.minLines >= 3);
        assert.ok(task.minWords >= 12);
        assert.equal(task.maxMarks, 100);
        assert.ok(task.modelAnswer.trim().length > 10);
      }
    }
  }

  // 3. Line counter works for both newline-separated lines and sentences while blocking 1-word-newline spam
  assert.equal(
    countWritingLines('I wake up early every day.\nI brush my teeth and drink water.\nThen I go to work on foot.'),
    3
  );
  assert.equal(
    countWritingLines('I wake up early every day. I eat breakfast at seven. Then I walk to school.'),
    3
  );
  assert.equal(countWritingLines('Hi\nGo\nYes\nNo\nOk'), 1);

  // 4. Verb & grammar checker flags incorrect verbs and confirms correct verbs
  const brokenGrammar = checkVerbAndGrammar(
    "Yesterday I go to the park. She don't likes reading books. They was very happy."
  );
  assert.equal(brokenGrammar.grammarCorrect, false);
  const brokenIssues = brokenGrammar.findings.filter((f) => f.status === 'incorrect');
  assert.ok(brokenIssues.length >= 3);
  assert.ok(brokenIssues.some((f) => f.category === 'Verb Tense'));
  assert.ok(brokenIssues.some((f) => f.category === 'Auxiliary / Modal Verb'));
  assert.ok(brokenIssues.some((f) => f.category === 'Subject-Verb Agreement'));

  const cleanGrammar = checkVerbAndGrammar(
    'Every morning I wake up at six.\nI drink warm tea and read the news.\nThen I walk to work with my friend.'
  );
  assert.equal(cleanGrammar.grammarCorrect, true);
  assert.equal(cleanGrammar.totalPenalty, 0);
  assert.ok(cleanGrammar.findings.some((f) => f.status === 'correct'));

  // 5. Writing evaluator grades verb/grammar (50), lines written (30), and topic completeness (20) out of 100 marks
  const sampleTask = getGateWritingTasks('beginner', 1)[0];
  assert.equal(countWritingWords(sampleTask.modelAnswer) >= sampleTask.minWords, true);

  const emptyReview = evaluateWritingTask(sampleTask, '');
  assert.equal(emptyReview.marksEarned, 0);
  assert.equal(emptyReview.maxMarks, 100);
  assert.equal(emptyReview.linesWritten, 0);
  assert.equal(emptyReview.scorePercent, 0);
  assert.equal(emptyReview.passed, false);

  const spamReview = evaluateWritingTask(
    sampleTask,
    'The the the the the the the the morning wake work.'
  );
  assert.equal(spamReview.passed, false);
  assert.ok(spamReview.marksEarned <= 30);

  const shortOneLineReview = evaluateWritingTask(sampleTask, 'I wake up.');
  assert.equal(shortOneLineReview.passed, false);
  assert.equal(shortOneLineReview.linesWritten, 1);

  const errorFilledReview = evaluateWritingTask(
    sampleTask,
    "Yesterday I go to the office.\nHe don't likes morning tea.\nThey was very tired."
  );
  assert.equal(errorFilledReview.grammarCorrect, false);
  assert.ok(errorFilledReview.grammarMarks < 50);
  assert.equal(errorFilledReview.lineMarks, 30);
  assert.ok(errorFilledReview.findings.some((f) => f.status === 'incorrect'));

  const strongReview = evaluateWritingTask(sampleTask, sampleTask.modelAnswer);
  assert.ok(strongReview.marksEarned >= 90);
  assert.equal(strongReview.lineMarks, 30);
  assert.equal(strongReview.grammarCorrect, true);
  assert.ok(strongReview.scorePercent >= WRITING_PASS_THRESHOLD);
  assert.equal(strongReview.passed, true);

  // 6. Gate exam combined evaluation: 12 MCQs + 4 Writing = 16 items + Writing category bar + finalizeExamWithEvaluatedWriting
  const gateQuestions = LEVEL_EXAMS.beginner;
  const gateWriting = getGateWritingTasks('beginner', 1);
  const allCorrectMcq: Record<string, number> = {};
  gateQuestions.forEach((q) => {
    allCorrectMcq[q.id] = q.correctIndex;
  });
  const writingAnswers: Record<string, string> = {};
  gateWriting.forEach((w) => {
    writingAnswers[w.id] = w.modelAnswer;
  });

  const fullGateResult = evaluateExam(
    'beginner',
    gateQuestions,
    allCorrectMcq,
    '2026-12-16T08:00:00.000Z',
    gateWriting,
    writingAnswers
  );
  assert.equal(fullGateResult.totalCount, 16);
  assert.equal(fullGateResult.correctCount, 16);
  assert.equal(fullGateResult.scorePercent, 100);
  assert.equal(fullGateResult.passed, true);
  assert.equal(fullGateResult.writingBreakdown?.length, 4);

  const finalizedPartial = finalizeExamWithEvaluatedWriting(
    fullGateResult,
    (fullGateResult.writingBreakdown ?? []).map((item, idx) =>
      idx === 0 ? { ...item, marksEarned: 45, scorePercent: 45, passed: false, grammarCorrect: false } : item
    )
  );
  assert.equal(finalizedPartial.correctCount, 15);
  assert.equal(finalizedPartial.totalCount, 16);
  assert.equal(finalizedPartial.scorePercent, 94);

  const gateBreakdown = buildCategoryBreakdown(fullGateResult);
  const writingCat = gateBreakdown.find((c) => c.category === 'Writing');
  assert.deepEqual(writingCat, { category: 'Writing', correct: 4, total: 4 });

  // 7. Practice exam combined evaluation: 5 MCQs + 4 Writing = 9 items
  const practice1 = getPracticeExam('beginner', 1, 1);
  const pMcqAnswers: Record<string, number> = {};
  practice1.questions.forEach((q) => {
    pMcqAnswers[q.id] = q.correctIndex;
  });
  const pWritingAnswers: Record<string, string> = {};
  (practice1.writingParts ?? []).forEach((w) => {
    pWritingAnswers[w.id] = w.modelAnswer;
  });

  const practiceResult = evaluateExam(
    'beginner',
    practice1.questions,
    pMcqAnswers,
    '2026-12-16T08:05:00.000Z',
    practice1.writingParts ?? [],
    pWritingAnswers
  );
  assert.equal(practiceResult.totalCount, 9);
  assert.equal(practiceResult.correctCount, 9);
  assert.equal(practiceResult.scorePercent, 100);
  const pBreakdown = buildCategoryBreakdown(practiceResult);
  assert.deepEqual(
    pBreakdown.find((c) => c.category === 'Writing'),
    { category: 'Writing', correct: 4, total: 4 }
  );

  // 8. Record & verify persistence across sanitizeProgress
  let progress = createInitialProgress('Writing Exam Learner');
  progress = recordExamAttempt(progress, fullGateResult, '2026-12-16');
  progress = recordPracticeExamAttempt(progress, practice1.id, practiceResult.scorePercent, '2026-12-16', {
    correctCount: practiceResult.correctCount,
    totalCount: practiceResult.totalCount,
    title: `#1 · ${practice1.title}`,
    attemptedAt: practiceResult.attemptedAt,
    categoryBreakdown: pBreakdown,
  });

  const restored = sanitizeProgress(JSON.parse(JSON.stringify(progress)));
  const cards = getAllExamResultCards(restored);
  assert.equal(cards.length, 2);
  assert.equal(cards[0].totalCount, 9);
  assert.equal(cards[1].totalCount, 16);
  assert.ok(cards[0].categoryBreakdown?.some((c) => c.category === 'Writing' && c.total === 4));
  assert.ok(cards[1].categoryBreakdown?.some((c) => c.category === 'Writing' && c.total === 4));
});


