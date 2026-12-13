import { BN_STRINGS, EN_STRINGS, type UiStrings } from '../data/i18n';
import { getBuiltinWorldUiPack } from '../data/worldUiPacks';
import {
  getLanguageSlug,
  isBengaliLanguageName,
  isEnglishLanguageName,
} from '../data/worldLanguages';
import { isStaticLiveServerMode } from './localSpeechFallback';

const UI_PACK_CACHE_PREFIX = 'cyf_ui_pack_v5:';
const staticUiPackMemCache = new Map<string, Record<string, string> | null>();

export const EN_UI_TEMPLATE: Record<string, string> = {
  'nav.brand': 'Create Your Future',
  'nav.roadmap': 'Roadmap',
  'nav.curriculum': 'Curriculum',
  'nav.speaking': 'Speaking Lab',
  'nav.exams': 'Exams',
  'nav.certificate': 'Certificate',
  'nav.continueLearning': 'Continue Learning',
  'nav.settings': 'Settings',
  'nav.openMenu': 'Open navigation menu',
  'nav.closeMenu': 'Close navigation menu',

  'footer.tagline': 'Create Your Future (CYF) · 400 Interactive English Lessons · Beginner to Advanced Professional',
  'footer.languageLabel': 'Language:',
  'footer.roadmap': 'Roadmap',
  'footer.curriculum': 'Curriculum',
  'footer.speaking': 'Speaking Lab',
  'footer.exams': 'Gate Exams',

  'roadmap.eyebrow': 'CYF English Academy · 400 Lessons · 4 Progressive Stages',
  'roadmap.heroTitle': 'Master Real English from First Foundations to Executive Fluency',
  'roadmap.heroBody': 'Create Your Future guides you step by step through 100 Beginner, 100 Intermediate, 100 Expert, and 100 Advanced Professional lessons. Learn real grammar, build lasting vocabulary, practice live speaking with AI pronunciation coaching, and pass each 70% mastery exam to earn your verified certificate.',
  'roadmap.resumeLesson': 'Resume Active Lesson',
  'roadmap.liveStudio': 'Live Speaking Studio',
  'roadmap.learnerProfile': 'Learner Profile:',
  'roadmap.editName': 'Edit name',
  'roadmap.save': 'Save',
  'roadmap.passedGates': 'Passed Gates:',
  'roadmap.interfaceLangLabel': 'Language:',
  'roadmap.heroPhotoCaptionEyebrow': 'Structured Fluency Path',
  'roadmap.heroPhotoCaptionTitle': 'Beginner to Advanced · 70% Gate Standard · Verified Certificate',
  'roadmap.heroPhotoAlt': 'Sunlit Create Your Future English study hall with learners studying together',
  'roadmap.trackerHeading': 'Daily Growth & Progress Tracker',
  'roadmap.trackerSub': 'Monitor your daily study minutes, lessons mastered, streak consistency, and XP.',
  'roadmap.dailyGoal': 'Daily Goal:',
  'roadmap.minPerDay': '{0} min / day',
  'roadmap.streakLabel': 'Current Study Streak',
  'roadmap.daySingular': 'Day',
  'roadmap.dayPlural': 'Days',
  'roadmap.streakActiveHint': 'Active daily momentum maintained',
  'roadmap.streakIdleHint': 'Complete a lesson or speaking session today',
  'roadmap.xpLabel': 'Total Mastery XP',
  'roadmap.xpSub': 'Earned from lessons, speaking & exams',
  'roadmap.lessonsDoneLabel': 'Lessons Completed',
  'roadmap.todayGoalLabel': "Today's Study Goal",
  'roadmap.minUnit': 'min',
  'roadmap.activityTitle': '7-Day Study Activity',
  'roadmap.activitySub': 'Minutes studied and XP earned each day over the past week',
  'roadmap.targetPrefix': 'Target:',
  'roadmap.stagesHeading': 'Your Four-Stage Fluency Roadmap',
  'roadmap.stagesSubPrefix': 'Complete interactive lessons at each stage and score at least',
  'roadmap.stagesSubSuffix': 'on each Gate Exam to unlock the next level.',
  'roadmap.viewCertificateBtn': 'View Official Certificate',
  'roadmap.stageOf4': 'Stage {0} of 4 · {1} · {2} Lessons',
  'roadmap.lessonsCompletedRow': 'Lessons Completed',
  'roadmap.examPassed': 'Exam Passed ({0}%)',
  'roadmap.gateBest': 'Gate Exam: Best {0}% (Need {1}%)',
  'roadmap.gateRequired': 'Gate Exam: {0}% Required',
  'roadmap.lockedUntilPrior': 'Locked until prior 70% exam passed',
  'roadmap.exploreLessons': 'Explore Lessons',
  'roadmap.preview': 'Preview',
  'roadmap.retakeExam': 'Retake Exam',
  'roadmap.takeExam': 'Take Exam',

  'curriculum.heading': 'Structured English Curriculum',
  'curriculum.subheading': '400 interactive lessons arranged in 4 progressive stages of 100 lessons each.',
  'curriculum.stageLine': 'Stage {0} · {1} · {2} Lessons · {3}/{2}',
  'curriculum.completedSuffix': 'Completed',
  'curriculum.takeLevelExam': 'Take {0} Exam ({1}% Pass)',
  'curriculum.passPriorToUnlock': 'Pass {0} Exam ({1}%) to Unlock',
  'curriculum.stageLockedTitle': 'Stage Locked:',
  'curriculum.stageLockedBody': 'You can preview the syllabus below, and you will unlock full interactive lessons in {0} as soon as you score {1}% or higher on the {2} Gate Exam.',
  'curriculum.searchPlaceholder': 'Search all 100 {0} lessons...',
  'curriculum.moduleLabel': 'Module:',
  'curriculum.allModulesOption': 'All 10 Modules (100 Lessons)',
  'curriculum.moduleOption': 'Module {0}: {1}',
  'curriculum.noMatches': 'No lessons match "{0}".',
  'curriculum.resetFilters': 'Reset search & filters',
  'curriculum.moduleOf10': 'Module {0} of 10 · {1}',
  'curriculum.moduleCompletedCount': '{0} / {1} completed',
  'curriculum.lessonNumberLabel': 'Lesson {0}',
  'curriculum.minLabel': '{0} min',
  'curriculum.completedBadge': 'Completed',
  'curriculum.reviewLesson': 'Review Lesson',
  'curriculum.startLesson': 'Start Lesson',
  'curriculum.locked': 'Locked',
  'curriculum.translatingModules': 'Translating module & lesson titles into {0}...',

  'lesson.backToCurriculum': 'Back to {0} Curriculum',
  'lesson.metaLine': '{0} · Module {1}: {2} · Lesson {3} of 100 · {4} min',
  'lesson.prev': 'Prev',
  'lesson.next': 'Next',
  'lesson.tabs.learn': '1. Grammar & Concept',
  'lesson.tabs.vocabulary': '2. Vocabulary & Audio',
  'lesson.tabs.practice': '3. Dialogue & Practice',
  'lesson.tabs.speak': '4. AI Pronunciation Check',
  'lesson.coreRuleLabel': 'Core Language Rule',
  'lesson.naturalModelSentence': 'Natural Model Sentence',
  'lesson.commonMistakeLabel': 'Common Mistake to Avoid',
  'lesson.coachTipLabel': "Coach's Memory Tip",
  'lesson.listen': 'Listen',
  'lesson.playing': 'Playing...',
  'lesson.nextToVocabulary': 'Next: Vocabulary & Audio',
  'lesson.vocabHeading': 'Essential Vocabulary & Pronunciation',
  'lesson.vocabSub': 'Listen carefully to syllable stress, study the IPA transcription, and read each context example aloud.',
  'lesson.nextToPractice': 'Next: Dialogue & Guided Practice',
  'lesson.dialogueTitle': 'Real-World Dialogue',
  'lesson.dialogueSetting': 'Setting:',
  'lesson.hearFullDialogue': 'Hear Full Dialogue',
  'lesson.understandingCheckTitle': 'Interactive Understanding Check',
  'lesson.accurateCount': '{0} / {1} accurate',
  'lesson.correctPrefix': 'Correct: ',
  'lesson.explanationPrefix': 'Explanation: ',
  'lesson.nextToSpeak': 'Next: AI Pronunciation Studio',
  'lesson.pronHeading': 'AI Pronunciation & Fluency Check',
  'lesson.pronSub': 'Listen to the model pronunciation first, then record yourself speaking the sentence below to receive instant phoneme, stress, and fluency coaching.',
  'lesson.targetSentenceLabel': 'Target Sentence',
  'lesson.focusSoundsLabel': 'Focus sounds:',
  'lesson.hearModelAudio': 'Hear Model Audio',
  'lesson.recordVoice': 'Record My Voice',
  'lesson.stopAnalyze': 'Stop & Analyze Speech',
  'lesson.analyzingLabel': 'Analyzing transcription, stress, and fluency...',
  'lesson.typedFallbackLabel': 'Or type/dictate your spoken attempt for AI phrase & accuracy coaching:',
  'lesson.typedFallbackPlaceholder': 'Type what you spoke aloud...',
  'lesson.analyzeTextBtn': 'Analyze Text',
  'lesson.micUnavailable': 'Microphone access was unavailable. You can type what you practiced below for instant AI coaching.',
  'lesson.overall': 'Overall',
  'lesson.accuracy': 'Accuracy',
  'lesson.fluency': 'Fluency',
  'lesson.clarity': 'Clarity',
  'lesson.heardLabel': 'Heard:',
  'lesson.coachingTipsLabel': 'Coaching Tips',
  'lesson.completedFooter': 'Lesson completed! You can review anytime or continue forward.',
  'lesson.incompleteFooterPrefix': 'Complete all 4 stages and click below to record',
  'lesson.incompleteFooterSuffix': 'toward your daily growth goal.',
  'lesson.relogReview': 'Re-log Review Practice',
  'lesson.completeLessonBtn': 'Complete Lesson (+{0} XP)',
  'lesson.nextLessonBtn': 'Next Lesson',
  'lesson.dictPrompt': 'Click any English word or type below to see its {0} meaning',
  'lesson.dictPlaceholder': 'e.g., polite, greeting, sentence...',
  'lesson.dictSearchBtn': 'Look Up Meaning',
  'lesson.dictMeaningPrefix': 'Meaning',
  'lesson.translatingLesson': 'Translating lesson explanations into {0}...',
  'lesson.translationPrefix': 'Meaning:',
  'lesson.lookingUp': 'Looking up {0} meaning...',
  'lesson.closeMeaningLabel': 'Close meaning',

  'exams.allGateExams': 'All Gate Examinations',
  'exams.passRequirement': 'Pass Requirement: {0}%',
  'exams.passedUnlocked': 'Passed! {0} Level Unlocked',
  'exams.passedFinal': 'Final Mastery Passed — Certificate Unlocked!',
  'exams.failedTitle': 'Score Below {0}% — Keep Practicing',
  'exams.answeredSummary': 'You answered {0} of {1} questions accurately.',
  'exams.finalScore': 'Final Score',
  'exams.passedTag': 'PASSED',
  'exams.needsPassTag': 'NEEDS {0}%+',
  'exams.startNextLessons': 'Start {0} Lessons',
  'exams.openCertificate': 'Open Official CYF Certificate',
  'exams.retakeExam': 'Retake Exam',
  'exams.detailedReview': 'Detailed Question Review',
  'exams.questionCategory': 'Question {0} · {1}',
  'exams.correct': 'Correct',
  'exams.incorrect': 'Incorrect',
  'exams.yourAnswer': 'Your answer:',
  'exams.unanswered': 'Unanswered',
  'exams.correctAnswer': 'Correct answer:',
  'exams.exitExam': 'Exit Exam',
  'exams.questionOf': 'Question {0} of {1}',
  'exams.passMark': 'Pass Mark: {0}%',
  'exams.sectionSelectOne': 'Section: {0} · Select one answer',
  'exams.prevQuestion': 'Previous Question',
  'exams.nextQuestion': 'Next Question',
  'exams.submitExam': 'Submit Exam ({0}/{1} Answered)',
  'exams.hubEyebrow': 'Qualification & Level Gate Assessments',
  'exams.hubTitle': 'CYF Level Gate Examinations',
  'exams.hubDescPrefix': 'Score at least',
  'exams.hubDescSuffix': "on each stage's examination to unlock the next English tier. Passing all four stages awards your official Create Your Future Certificate of Fluency.",
  'exams.gateOf4': 'Gate {0} of 4 · {1} · 12 Questions · {2}% Pass Mark',
  'exams.testsAreas': 'Tests {0} and {1}.',
  'exams.passedBest': 'Passed (Best: {0}%)',
  'exams.bestAttempt': 'Best attempt: {0}% (Need {1}%)',
  'exams.readyToAttempt': 'Ready to attempt',
  'exams.passPreviousGate': 'Pass previous gate ({0}%) to unlock',
  'exams.startExamBtn': 'Start {0} Exam',
  'exams.translatingExam': 'Translating exam questions & explanations into {0}...',

  'speaking.eyebrow': 'AI Voice & Fluency Studio · Real-Time Conversation + Pronunciation Feedback',
  'speaking.title': 'Live Speaking Studio',
  'speaking.levelLabel': 'Level:',
  'speaking.modeConversation': 'Live Conversation',
  'speaking.modePronunciation': 'Pronunciation Coach',
  'speaking.coachName': 'Coach Claire',
  'speaking.mentorSuffix': '{0} Speaking Mentor',
  'speaking.coachTagline': 'Live Audio + Instant Phrasing Tips',
  'speaking.selectScenario': 'Select Practice Scenario',
  'speaking.liveCallTitle': 'Real-Time Voice Call (Live AI)',
  'speaking.liveCallDesc': 'Speak directly with your AI tutor in low-latency voice conversation tailored to {0} English.',
  'speaking.startLiveBtn': 'Start Live Voice Session',
  'speaking.connectingBtn': 'Connecting...',
  'speaking.endLiveBtn': 'End Live Voice Call',
  'speaking.liveMicUnavailable': 'Microphone access is unavailable in this browser. Practice with the Turn-by-Turn AI Speaking Coach below!',
  'speaking.liveInterrupted': 'Live voice connection interrupted. You can use the Turn-by-Turn Coach below.',
  'speaking.youLabel': 'You',
  'speaking.coachLabel': 'Coach Claire',
  'speaking.interactiveRoleplay': 'Interactive Roleplay · {0}',
  'speaking.hearLastReply': 'Hear Last Reply',
  'speaking.phrasingUpgrade': 'Phrasing Upgrade:',
  'speaking.vocabularyBoost': 'Vocabulary Boost:',
  'speaking.replyPlaceholder': 'Reply in {0} English (e.g., "{1}")',
  'speaking.coachingLoading': 'Coaching...',
  'speaking.sendTurn': 'Send Turn',
  'speaking.pronScorerTitle': 'AI Pronunciation & Phonetic Scorer',
  'speaking.pronScorerDesc': 'Practice any sentence aloud, compare against native delivery, and receive word-by-word pronunciation and rhythm coaching.',
  'speaking.targetPracticeLabel': 'Target Practice Sentence',
  'speaking.hearNativeModel': 'Hear Native Model',
  'speaking.recordPronBtn': 'Record Pronunciation',
  'speaking.stopScoreBtn': 'Stop & Score',
  'speaking.evaluatingSpeech': 'Evaluating articulation and cadence...',
  'speaking.typedPronLabel': 'Or paste/type what you spoke for instant phrase & clarity scoring:',
  'speaking.typedPronPlaceholder': 'Enter your spoken attempt...',
  'speaking.evaluateDeliveryBtn': 'Evaluate Delivery',
  'speaking.wordBreakdownLabel': 'Word-by-Word Breakdown',
  'speaking.statusClear': 'Clear',
  'speaking.statusRefine': 'Refine',
  'speaking.statusMissed': 'Missed',
  'speaking.actionableTipsLabel': 'Actionable Phonetic Tips',
  'speaking.micUnavailablePron': 'Microphone unavailable. Type your spoken attempt below to get detailed AI coaching.',

  'certificate.lockedEyebrow': 'Official Credential · Create Your Future (CYF)',
  'certificate.lockedTitle': 'Certificate of Professional Fluency',
  'certificate.lockedDescPrefix': 'Your personalized CYF Certificate unlocks automatically once you pass all four level gate exams (Beginner, Intermediate, Expert, and Advanced) with at least',
  'certificate.lockedDescSuffix': '.',
  'certificate.milestonesHeading': 'Required Gate Milestones ({0}/4 Completed)',
  'certificate.recipientLabel': 'Recipient: {0}',
  'certificate.stagePrefix': 'Stage {0}: {1}',
  'certificate.passedWith': 'Passed with {0}%',
  'certificate.bestScoreRequires': 'Best score {0}% — requires {1}%+',
  'certificate.availableRequires': 'Available now — requires {0}%+',
  'certificate.lockedPriorGate': 'Locked until prior gate exam is passed',
  'certificate.takeExamBtn': 'Take {0} Exam',
  'certificate.readyEyebrow': 'All 4 Gate Exams Passed · Verified Credential Ready',
  'certificate.readyTitle': 'Official CYF Certificate',
  'certificate.updateBtn': 'Update',
  'certificate.updateRecipientName': 'Update Recipient Name',
  'certificate.printPdf': 'Print / PDF',
  'certificate.downloadPng': 'Download PNG',

  'settings.title': 'Academy Settings',
  'settings.subtitle': 'Manage your mother language, learner profile, daily study goal, or start a fresh preview.',
  'settings.close': 'Close settings',
  'settings.languageSectionTitle': 'Country & Mother Language',
  'settings.languageSectionDesc': 'Switch between any of the 195 countries and languages to translate the entire platform.',
  'settings.currentLanguageLabel': 'Active Language:',
  'settings.changeLanguageBtn': 'Change Country & Language (195 Countries)',
  'settings.profileSectionTitle': 'Learner Profile & Daily Goal',
  'settings.learnerNameLabel': 'Learner Name',
  'settings.dailyGoalLabel': 'Daily Study Goal',
  'settings.saveProfileBtn': 'Save Changes',
  'settings.savedNotice': 'Saved',
  'settings.resetSectionTitle': 'Start Fresh Preview',
  'settings.resetSectionDesc': 'Clear saved progress on this device to reopen the welcome language selector from zero.',
  'settings.resetBtn': 'Reset App & Start New Preview',
  'settings.confirmResetPrompt': 'This clears your local XP, completed lessons, and exam progress on this device. Continue?',
  'settings.confirmResetBtn': 'Yes, Reset Everything',
  'settings.cancelResetBtn': 'Cancel',

  'errors.highDemand': 'Our AI tutor is briefly busy right now due to high demand. Please click Try Again in a few seconds.',
  'errors.rateLimited': 'Free AI quota is briefly busy right now. Please wait a moment and try again.',
  'errors.networkError': 'Network error while connecting to your AI tutor. Please try again.',
  'errors.pronunciationFailed': 'Could not evaluate pronunciation right now. Please try again.',
  'errors.speakingFailed': 'Unable to reach AI speaking coach right now. Please try again.',
  'errors.translationFailed': 'Could not translate into {0} right now. Please try again.',
  'errors.retryBtn': 'Try Again',

  'languageGate.eyebrow': 'Create Your Future (CYF) · Global Language & Country Setup ({0} Countries)',
  'languageGate.title': 'Choose your country and mother language',
  'languageGate.subtitle':
    'Select your country and language to localize the entire platform—navigation, lessons, word meanings, and AI speaking feedback—while you learn authentic English. Your progress is automatically saved on this device.',
  'languageGate.quickStart': 'Quick Start',
  'languageGate.searchPlaceholder':
    'Search any country or language (e.g., Afghanistan, Bangladesh, Japan, Spanish, Arabic)...',
  'languageGate.countriesCount': '{0} / {1} countries',
  'languageGate.noMatches': 'No countries or languages matched "{0}".',
  'languageGate.close': 'Close language selector',

  'levels.beginner.title': 'Beginner Foundations',
  'levels.beginner.shortLabel': 'Beginner',
  'levels.beginner.subtitle': '100 Lessons · Everyday Grammar, Core Vocabulary & Clear Pronunciation',
  'levels.beginner.description': 'Build rock-solid English fundamentals from scratch: sentence order, present and past tenses, core everyday vocabulary, clear phonetic habits, and practical conversations.',
  'levels.beginner.examTitle': 'Beginner Gate Examination',
  'levels.beginner.focus0': 'Core sentence structure (SVO) & "To Be" Mastery',
  'levels.beginner.focus1': 'Present Simple, Continuous & Past Simple',
  'levels.beginner.focus2': '1,000+ high-frequency everyday words & IPA sounds',
  'levels.beginner.focus3': 'Polite requests, daily routines & travel essentials',

  'levels.intermediate.title': 'Intermediate Fluency',
  'levels.intermediate.shortLabel': 'Intermediate',
  'levels.intermediate.subtitle': '100 Harder Lessons · Complex Tenses, Phrasal Verbs & Workplace Dialogue',
  'levels.intermediate.description': 'Step up to natural, spontaneous English. Master Present Perfect vs. Past Simple, conditionals, modals, passive voice, phrasal verbs, and confident workplace communication.',
  'levels.intermediate.examTitle': 'Intermediate Gate Examination',
  'levels.intermediate.focus0': 'Present Perfect, Past Continuous & Narrative Tenses',
  'levels.intermediate.focus1': 'First & Second Conditionals, Modals & Passive Voice',
  'levels.intermediate.focus2': 'Essential Phrasal Verbs & Idiomatic Expressions',
  'levels.intermediate.focus3': 'Meetings, interviews, opinions & structured storytelling',

  'levels.expert.title': 'Expert Mastery',
  'levels.expert.shortLabel': 'Expert',
  'levels.expert.subtitle': '100 Lessons · Advanced Vocabulary & Complex Grammar Structures',
  'levels.expert.description': 'Command precision English with mixed conditionals, negative inversion, cleft sentences, subjunctive mood, academic collocations, and persuasive argumentation.',
  'levels.expert.examTitle': 'Expert Gate Examination',
  'levels.expert.focus0': 'Inversion, Cleft Sentences & Participle Clauses',
  'levels.expert.focus1': 'Third & Mixed Conditionals, Subjunctive Register',
  'levels.expert.focus2': 'High-precision academic & analytical lexicon',
  'levels.expert.focus3': 'Nuanced hedging, critique & rhetorical persuasion',

  'levels.advanced.title': 'Advanced Professional',
  'levels.advanced.shortLabel': 'Advanced',
  'levels.advanced.subtitle': '100 Final Lessons · Executive Communication & Complete Professional Fluency',
  'levels.advanced.description': 'Complete your CYF journey to achieve true professional English fluency: boardroom briefings, diplomatic negotiation, legal clarity, editorial style, and live executive speaking.',
  'levels.advanced.examTitle': 'Final Professional Mastery Exam',
  'levels.advanced.focus0': 'Executive Rhetoric, Briefings & Strategic Negotiation',
  'levels.advanced.focus1': 'Contractual Precision, Technical & Policy Synthesis',
  'levels.advanced.focus2': 'Cross-Cultural Leadership & Media Spokespersonship',
  'levels.advanced.focus3': 'Native-caliber cadence, nuance & final certification',

  'scenario.beginner.0': 'Morning Coffee & Self-Introduction',
  'scenario.beginner.1': 'Ordering Lunch & Polite Requests',
  'scenario.intermediate.0': 'Job Interview: Past Projects',
  'scenario.intermediate.1': 'Rescheduling a Client Meeting',
  'scenario.expert.0': 'Academic Critique & Balanced Debate',
  'scenario.expert.1': 'Analytical Root-Cause Discussion',
  'scenario.advanced.0': 'Executive Boardroom Briefing',
  'scenario.advanced.1': 'Press Q&A Under Pressure',
};

function fmt(template: string, ...args: Array<string | number>): string {
  return template.replace(/\{(\d+)\}/g, (_match, idxStr) => {
    const val = args[Number(idxStr)];
    return val !== undefined ? String(val) : '';
  });
}

export function hydrateUiStrings(rawMap: Record<string, string>): UiStrings {
  const s = (key: string): string => {
    const candidate = rawMap[key];
    return typeof candidate === 'string' && candidate.trim()
      ? candidate
      : EN_UI_TEMPLATE[key] ?? '';
  };

  return {
    nav: {
      brand: s('nav.brand'),
      roadmap: s('nav.roadmap'),
      curriculum: s('nav.curriculum'),
      vocabulary:
        rawMap['nav.vocabulary'] ||
        s('lesson.tabs.vocabulary').replace(/^[0-9.\s]+/, '').split(/[&·]/)[0].trim() ||
        'Vocabulary',
      speaking: s('nav.speaking'),
      practice:
        rawMap['nav.practice'] ||
        s('lesson.tabs.practice').replace(/^[0-9.\s]+/, '').split(/[&·]/)[1]?.trim() ||
        s('lesson.tabs.practice').replace(/^[0-9.\s]+/, '').trim() ||
        'Practice',
      exams: s('nav.exams'),
      certificate: s('nav.certificate'),
      continueLearning: s('nav.continueLearning'),
      settings: s('nav.settings'),
      openMenu: s('nav.openMenu'),
      closeMenu: s('nav.closeMenu'),
    },
    footer: {
      tagline: s('footer.tagline'),
      languageLabel: s('footer.languageLabel'),
      roadmap: s('footer.roadmap'),
      curriculum: s('footer.curriculum'),
      vocabulary:
        rawMap['footer.vocabulary'] ||
        rawMap['nav.vocabulary'] ||
        s('lesson.tabs.vocabulary').replace(/^[0-9.\s]+/, '').split(/[&·]/)[0].trim() ||
        'Vocabulary',
      speaking: s('footer.speaking'),
      practice:
        rawMap['footer.practice'] ||
        rawMap['nav.practice'] ||
        s('exams.tabPractice'),
      exams: s('footer.exams'),
    },
    roadmap: {
      eyebrow: s('roadmap.eyebrow'),
      heroTitle: s('roadmap.heroTitle'),
      heroBody: s('roadmap.heroBody'),
      resumeLesson: s('roadmap.resumeLesson'),
      liveStudio: s('roadmap.liveStudio'),
      learnerProfile: s('roadmap.learnerProfile'),
      editName: s('roadmap.editName'),
      save: s('roadmap.save'),
      passedGates: s('roadmap.passedGates'),
      interfaceLangLabel: s('roadmap.interfaceLangLabel'),
      heroPhotoCaptionEyebrow: s('roadmap.heroPhotoCaptionEyebrow'),
      heroPhotoCaptionTitle: s('roadmap.heroPhotoCaptionTitle'),
      heroPhotoAlt: s('roadmap.heroPhotoAlt'),
      trackerHeading: s('roadmap.trackerHeading'),
      trackerSub: s('roadmap.trackerSub'),
      dailyGoal: s('roadmap.dailyGoal'),
      minPerDay: (mins) => fmt(s('roadmap.minPerDay'), mins),
      streakLabel: s('roadmap.streakLabel'),
      daySingular: s('roadmap.daySingular'),
      dayPlural: s('roadmap.dayPlural'),
      streakActiveHint: s('roadmap.streakActiveHint'),
      streakIdleHint: s('roadmap.streakIdleHint'),
      xpLabel: s('roadmap.xpLabel'),
      xpSub: s('roadmap.xpSub'),
      lessonsDoneLabel: s('roadmap.lessonsDoneLabel'),
      todayGoalLabel: s('roadmap.todayGoalLabel'),
      minUnit: s('roadmap.minUnit'),
      activityTitle: s('roadmap.activityTitle'),
      activitySub: s('roadmap.activitySub'),
      targetPrefix: s('roadmap.targetPrefix'),
      stagesHeading: s('roadmap.stagesHeading'),
      stagesSubPrefix: s('roadmap.stagesSubPrefix'),
      stagesSubSuffix: s('roadmap.stagesSubSuffix'),
      viewCertificateBtn: s('roadmap.viewCertificateBtn'),
      stageOf4: (order, cefr, count) => fmt(s('roadmap.stageOf4'), order, cefr, count),
      lessonsCompletedRow: s('roadmap.lessonsCompletedRow'),
      examPassed: (score) => fmt(s('roadmap.examPassed'), score),
      gateBest: (best, pass) => fmt(s('roadmap.gateBest'), best, pass),
      gateRequired: (pass) => fmt(s('roadmap.gateRequired'), pass),
      lockedUntilPrior: s('roadmap.lockedUntilPrior'),
      exploreLessons: s('roadmap.exploreLessons'),
      preview: s('roadmap.preview'),
      retakeExam: s('roadmap.retakeExam'),
      takeExam: s('roadmap.takeExam'),
    },
    curriculum: {
      heading: s('curriculum.heading'),
      subheading: s('curriculum.subheading'),
      stageLine: (order, cefr, total, done) =>
        fmt(s('curriculum.stageLine'), order, cefr, total, done),
      completedSuffix: s('curriculum.completedSuffix'),
      takeLevelExam: (shortLabel, pass) =>
        fmt(s('curriculum.takeLevelExam'), shortLabel, pass),
      passPriorToUnlock: (prevShortLabel, pass) =>
        fmt(s('curriculum.passPriorToUnlock'), prevShortLabel, pass),
      stageLockedTitle: s('curriculum.stageLockedTitle'),
      stageLockedBody: (curr, pass, prev) =>
        fmt(s('curriculum.stageLockedBody'), curr, pass, prev),
      searchPlaceholder: (shortLabel) =>
        fmt(s('curriculum.searchPlaceholder'), shortLabel),
      moduleLabel: s('curriculum.moduleLabel'),
      allModulesOption: s('curriculum.allModulesOption'),
      moduleOption: (idx, title) => fmt(s('curriculum.moduleOption'), idx, title),
      noMatches: (query) => fmt(s('curriculum.noMatches'), query),
      resetFilters: s('curriculum.resetFilters'),
      moduleOf10: (idx, grammarTitle) =>
        fmt(s('curriculum.moduleOf10'), idx, grammarTitle),
      moduleCompletedCount: (done, total) =>
        fmt(s('curriculum.moduleCompletedCount'), done, total),
      lessonNumberLabel: (num) => fmt(s('curriculum.lessonNumberLabel'), num),
      minLabel: (mins) => fmt(s('curriculum.minLabel'), mins),
      completedBadge: s('curriculum.completedBadge'),
      reviewLesson: s('curriculum.reviewLesson'),
      startLesson: s('curriculum.startLesson'),
      locked: s('curriculum.locked'),
      translatingModules: (lang) => fmt(s('curriculum.translatingModules'), lang),
    },
    lesson: {
      backToCurriculum: (shortLabel) =>
        fmt(s('lesson.backToCurriculum'), shortLabel),
      metaLine: (shortLabel, modIdx, modTitle, num, mins) =>
        fmt(s('lesson.metaLine'), shortLabel, modIdx, modTitle, num, mins),
      prev: s('lesson.prev'),
      next: s('lesson.next'),
      tabs: {
        learn: s('lesson.tabs.learn'),
        vocabulary: s('lesson.tabs.vocabulary'),
        practice: s('lesson.tabs.practice'),
        speak: s('lesson.tabs.speak'),
      },
      coreRuleLabel: s('lesson.coreRuleLabel'),
      naturalModelSentence: s('lesson.naturalModelSentence'),
      commonMistakeLabel: s('lesson.commonMistakeLabel'),
      coachTipLabel: s('lesson.coachTipLabel'),
      listen: s('lesson.listen'),
      playing: s('lesson.playing'),
      nextToVocabulary: s('lesson.nextToVocabulary'),
      vocabHeading: s('lesson.vocabHeading'),
      vocabSub: s('lesson.vocabSub'),
      nextToPractice: s('lesson.nextToPractice'),
      dialogueTitle: s('lesson.dialogueTitle'),
      dialogueSetting: s('lesson.dialogueSetting'),
      hearFullDialogue: s('lesson.hearFullDialogue'),
      understandingCheckTitle: s('lesson.understandingCheckTitle'),
      accurateCount: (right, total) => fmt(s('lesson.accurateCount'), right, total),
      correctPrefix: s('lesson.correctPrefix'),
      explanationPrefix: s('lesson.explanationPrefix'),
      nextToSpeak: s('lesson.nextToSpeak'),
      pronHeading: s('lesson.pronHeading'),
      pronSub: s('lesson.pronSub'),
      targetSentenceLabel: s('lesson.targetSentenceLabel'),
      focusSoundsLabel: s('lesson.focusSoundsLabel'),
      hearModelAudio: s('lesson.hearModelAudio'),
      recordVoice: s('lesson.recordVoice'),
      stopAnalyze: s('lesson.stopAnalyze'),
      analyzingLabel: s('lesson.analyzingLabel'),
      typedFallbackLabel: s('lesson.typedFallbackLabel'),
      typedFallbackPlaceholder: s('lesson.typedFallbackPlaceholder'),
      analyzeTextBtn: s('lesson.analyzeTextBtn'),
      micUnavailable: s('lesson.micUnavailable'),
      overall: s('lesson.overall'),
      accuracy: s('lesson.accuracy'),
      fluency: s('lesson.fluency'),
      clarity: s('lesson.clarity'),
      heardLabel: s('lesson.heardLabel'),
      coachingTipsLabel: s('lesson.coachingTipsLabel'),
      completedFooter: s('lesson.completedFooter'),
      incompleteFooterPrefix: s('lesson.incompleteFooterPrefix'),
      incompleteFooterSuffix: s('lesson.incompleteFooterSuffix'),
      relogReview: s('lesson.relogReview'),
      completeLessonBtn: (xp) => fmt(s('lesson.completeLessonBtn'), xp),
      nextLessonBtn: s('lesson.nextLessonBtn'),
      dictPrompt: (langDisplay) => fmt(s('lesson.dictPrompt'), langDisplay),
      dictPlaceholder: s('lesson.dictPlaceholder'),
      dictSearchBtn: s('lesson.dictSearchBtn'),
      dictMeaningPrefix: s('lesson.dictMeaningPrefix'),
      translatingLesson: (langDisplay) => fmt(s('lesson.translatingLesson'), langDisplay),
      translationPrefix: s('lesson.translationPrefix'),
      lookingUp: (langDisplay) => fmt(s('lesson.lookingUp'), langDisplay),
      closeMeaningLabel: s('lesson.closeMeaningLabel'),
    },
    exams: {
      allGateExams: s('exams.allGateExams'),
      passRequirement: (pass) => fmt(s('exams.passRequirement'), pass),
      passedUnlocked: (nextShort) => fmt(s('exams.passedUnlocked'), nextShort),
      passedFinal: s('exams.passedFinal'),
      failedTitle: (pass) => fmt(s('exams.failedTitle'), pass),
      answeredSummary: (correct, total) =>
        fmt(s('exams.answeredSummary'), correct, total),
      finalScore: s('exams.finalScore'),
      passedTag: s('exams.passedTag'),
      needsPassTag: (pass) => fmt(s('exams.needsPassTag'), pass),
      startNextLessons: (nextShort) => fmt(s('exams.startNextLessons'), nextShort),
      openCertificate: s('exams.openCertificate'),
      retakeExam: s('exams.retakeExam'),
      detailedReview: s('exams.detailedReview'),
      questionCategory: (idx, cat) => fmt(s('exams.questionCategory'), idx, cat),
      correct: s('exams.correct'),
      incorrect: s('exams.incorrect'),
      yourAnswer: s('exams.yourAnswer'),
      unanswered: s('exams.unanswered'),
      correctAnswer: s('exams.correctAnswer'),
      exitExam: s('exams.exitExam'),
      questionOf: (curr, total) => fmt(s('exams.questionOf'), curr, total),
      passMark: (pass) => fmt(s('exams.passMark'), pass),
      sectionSelectOne: (cat) => fmt(s('exams.sectionSelectOne'), cat),
      prevQuestion: s('exams.prevQuestion'),
      nextQuestion: s('exams.nextQuestion'),
      submitExam: (answered, total) => fmt(s('exams.submitExam'), answered, total),
      hubEyebrow: s('exams.hubEyebrow'),
      hubTitle: s('exams.hubTitle'),
      hubDescPrefix: s('exams.hubDescPrefix'),
      hubDescSuffix: s('exams.hubDescSuffix'),
      gateOf4: (order, cefr, pass) => fmt(s('exams.gateOf4'), order, cefr, pass),
      testsAreas: (a, b) => fmt(s('exams.testsAreas'), a, b),
      passedBest: (best) => fmt(s('exams.passedBest'), best),
      bestAttempt: (best, pass) => fmt(s('exams.bestAttempt'), best, pass),
      readyToAttempt: s('exams.readyToAttempt'),
      passPreviousGate: (pass) => fmt(s('exams.passPreviousGate'), pass),
      startExamBtn: (shortLabel) => fmt(s('exams.startExamBtn'), shortLabel),
      translatingExam: (langDisplay) => fmt(s('exams.translatingExam'), langDisplay),
      tabGate: rawMap['exams.tabGate'] || `${s('nav.exams')} (4)`,
      tabPractice: rawMap['exams.tabPractice'] || `400 · ${s('nav.exams')}`,
      practiceHubTitle:
        rawMap['exams.practiceHubTitle'] ||
        `400 ${s('nav.exams')} · 100 / ${s('speaking.levelLabel').replace(/[:：]/g, '').trim()}`,
      practiceHubSubtitle:
        rawMap['exams.practiceHubSubtitle'] ||
        EN_STRINGS.exams.practiceHubSubtitle,
      retakeNewQuestions:
        rawMap['exams.retakeNewQuestions'] || s('exams.retakeExam'),
      attemptBadge: (attempt) =>
        rawMap['exams.attemptBadge']
          ? fmt(rawMap['exams.attemptBadge'], attempt)
          : `#${attempt}`,
      newSetNotice: (attempt) =>
        rawMap['exams.newSetNotice']
          ? fmt(rawMap['exams.newSetNotice'], attempt)
          : `#${attempt} · ${EN_STRINGS.exams.newSetNotice(attempt)}`,
      levelPracticeCount: (shortLabel, done, total) =>
        rawMap['exams.levelPracticeCount']
          ? fmt(rawMap['exams.levelPracticeCount'], shortLabel, done, total)
          : `${shortLabel} · ${done}/${total} ${s('exams.passedTag')}`,
      practiceExamCardMeta: (num, globalNum, count) =>
        rawMap['exams.practiceExamCardMeta']
          ? fmt(rawMap['exams.practiceExamCardMeta'], num, globalNum, count)
          : `${s('nav.exams')} #${num} · #${globalNum}/400 · ${count}`,
      practiceSearchPlaceholder:
        rawMap['exams.practiceSearchPlaceholder'] ||
        `100 ${s('nav.exams')}...`,
      startPracticeBtn:
        rawMap['exams.startPracticeBtn'] || s('curriculum.startLesson'),
      allPracticeExamsBack:
        rawMap['exams.allPracticeExamsBack'] || `400 · ${s('nav.exams')}`,
      practicePassedBadge: (score) =>
        rawMap['exams.practicePassedBadge']
          ? fmt(rawMap['exams.practicePassedBadge'], score)
          : `${s('exams.passedTag')} ${score}%`,
      practiceRetryBadge: (score) =>
        rawMap['exams.practiceRetryBadge']
          ? fmt(rawMap['exams.practiceRetryBadge'], score)
          : `${score}% · ${s('exams.retakeExam')}`,
    },
    speaking: {
      eyebrow: s('speaking.eyebrow'),
      title: s('speaking.title'),
      levelLabel: s('speaking.levelLabel'),
      modeConversation: s('speaking.modeConversation'),
      modePronunciation: s('speaking.modePronunciation'),
      coachName: s('speaking.coachName'),
      mentorSuffix: (shortLabel) => fmt(s('speaking.mentorSuffix'), shortLabel),
      coachTagline: s('speaking.coachTagline'),
      selectScenario: s('speaking.selectScenario'),
      liveCallTitle: s('speaking.liveCallTitle'),
      liveCallDesc: (shortLabel) => fmt(s('speaking.liveCallDesc'), shortLabel),
      startLiveBtn: s('speaking.startLiveBtn'),
      connectingBtn: s('speaking.connectingBtn'),
      endLiveBtn: s('speaking.endLiveBtn'),
      liveMicUnavailable: s('speaking.liveMicUnavailable'),
      liveInterrupted: s('speaking.liveInterrupted'),
      youLabel: s('speaking.youLabel'),
      coachLabel: s('speaking.coachLabel'),
      interactiveRoleplay: (shortLabel) =>
        fmt(s('speaking.interactiveRoleplay'), shortLabel),
      hearLastReply: s('speaking.hearLastReply'),
      phrasingUpgrade: s('speaking.phrasingUpgrade'),
      vocabularyBoost: s('speaking.vocabularyBoost'),
      replyPlaceholder: (shortLabel, sample) =>
        fmt(s('speaking.replyPlaceholder'), shortLabel, sample),
      coachingLoading: s('speaking.coachingLoading'),
      sendTurn: s('speaking.sendTurn'),
      pronScorerTitle: s('speaking.pronScorerTitle'),
      pronScorerDesc: s('speaking.pronScorerDesc'),
      targetPracticeLabel: s('speaking.targetPracticeLabel'),
      hearNativeModel: s('speaking.hearNativeModel'),
      recordPronBtn: s('speaking.recordPronBtn'),
      stopScoreBtn: s('speaking.stopScoreBtn'),
      evaluatingSpeech: s('speaking.evaluatingSpeech'),
      typedPronLabel: s('speaking.typedPronLabel'),
      typedPronPlaceholder: s('speaking.typedPronPlaceholder'),
      evaluateDeliveryBtn: s('speaking.evaluateDeliveryBtn'),
      wordBreakdownLabel: s('speaking.wordBreakdownLabel'),
      statusClear: s('speaking.statusClear'),
      statusRefine: s('speaking.statusRefine'),
      statusMissed: s('speaking.statusMissed'),
      actionableTipsLabel: s('speaking.actionableTipsLabel'),
      micUnavailablePron: s('speaking.micUnavailablePron'),
    },
    certificate: {
      lockedEyebrow: s('certificate.lockedEyebrow'),
      lockedTitle: s('certificate.lockedTitle'),
      lockedDescPrefix: s('certificate.lockedDescPrefix'),
      lockedDescSuffix: s('certificate.lockedDescSuffix'),
      milestonesHeading: (passedCount) =>
        fmt(s('certificate.milestonesHeading'), passedCount),
      recipientLabel: (name) => fmt(s('certificate.recipientLabel'), name),
      stagePrefix: (order, title) => fmt(s('certificate.stagePrefix'), order, title),
      passedWith: (score) => fmt(s('certificate.passedWith'), score),
      bestScoreRequires: (score, pass) =>
        fmt(s('certificate.bestScoreRequires'), score, pass),
      availableRequires: (pass) => fmt(s('certificate.availableRequires'), pass),
      lockedPriorGate: s('certificate.lockedPriorGate'),
      takeExamBtn: (shortLabel) => fmt(s('certificate.takeExamBtn'), shortLabel),
      readyEyebrow: s('certificate.readyEyebrow'),
      readyTitle: s('certificate.readyTitle'),
      updateBtn: s('certificate.updateBtn'),
      updateRecipientName: s('certificate.updateRecipientName'),
      printPdf: s('certificate.printPdf'),
      downloadPng: s('certificate.downloadPng'),
    },
    settings: {
      title: s('settings.title'),
      subtitle: s('settings.subtitle'),
      close: s('settings.close'),
      tabGeneral: rawMap['settings.tabGeneral'] || s('nav.settings'),
      tabResultCards:
        rawMap['settings.tabResultCards'] ||
        `${s('nav.exams')} · ${s('exams.finalScore')}`,
      resultCardsSectionTitle:
        rawMap['settings.resultCardsSectionTitle'] ||
        `${s('nav.exams')} · ${s('exams.finalScore')}`,
      resultCardsSectionDesc:
        rawMap['settings.resultCardsSectionDesc'] || s('exams.hubDescSuffix'),
      resultCardsCountBadge: (count) =>
        rawMap['settings.resultCardsCountBadge']
          ? fmt(rawMap['settings.resultCardsCountBadge'], count)
          : `${count}`,
      viewAllResultCardsBtn:
        rawMap['settings.viewAllResultCardsBtn'] ||
        `${s('nav.exams')} · ${s('exams.finalScore')}`,
      resultCardsEmptyTitle:
        rawMap['settings.resultCardsEmptyTitle'] || s('exams.readyToAttempt'),
      resultCardsEmptyDesc:
        rawMap['settings.resultCardsEmptyDesc'] || s('exams.hubDescSuffix'),
      goToExamsBtn: rawMap['settings.goToExamsBtn'] || s('nav.exams'),
      filterAllResults: rawMap['settings.filterAllResults'] || s('nav.exams'),
      filterGateResults: rawMap['settings.filterGateResults'] || s('footer.exams'),
      filterPracticeResults:
        rawMap['settings.filterPracticeResults'] || s('nav.practice'),
      filterPassedResults:
        rawMap['settings.filterPassedResults'] || s('exams.passedTag'),
      statTotalCards: rawMap['settings.statTotalCards'] || s('nav.exams'),
      statPassedCards: rawMap['settings.statPassedCards'] || s('exams.passedTag'),
      statAverageScore:
        rawMap['settings.statAverageScore'] || s('exams.finalScore'),
      gateExamBadge: rawMap['settings.gateExamBadge'] || s('footer.exams'),
      practiceExamBadge:
        rawMap['settings.practiceExamBadge'] || s('nav.practice'),
      scoreQuestionsSummary: (correct, total) =>
        rawMap['settings.scoreQuestionsSummary']
          ? fmt(rawMap['settings.scoreQuestionsSummary'], correct, total)
          : `${correct} / ${total}`,
      downloadCardBtn:
        rawMap['settings.downloadCardBtn'] || s('certificate.downloadPng'),
      languageSectionTitle: s('settings.languageSectionTitle'),
      languageSectionDesc: s('settings.languageSectionDesc'),
      currentLanguageLabel: s('settings.currentLanguageLabel'),
      changeLanguageBtn: s('settings.changeLanguageBtn'),
      profileSectionTitle: s('settings.profileSectionTitle'),
      learnerNameLabel: s('settings.learnerNameLabel'),
      dailyGoalLabel: s('settings.dailyGoalLabel'),
      saveProfileBtn: s('settings.saveProfileBtn'),
      savedNotice: s('settings.savedNotice'),
      resetSectionTitle: s('settings.resetSectionTitle'),
      resetSectionDesc: s('settings.resetSectionDesc'),
      resetBtn: s('settings.resetBtn'),
      confirmResetPrompt: s('settings.confirmResetPrompt'),
      confirmResetBtn: s('settings.confirmResetBtn'),
      cancelResetBtn: s('settings.cancelResetBtn'),
    },
    errors: {
      highDemand: s('errors.highDemand'),
      rateLimited: s('errors.rateLimited'),
      networkError: s('errors.networkError'),
      pronunciationFailed: s('errors.pronunciationFailed'),
      speakingFailed: s('errors.speakingFailed'),
      translationFailed: (langDisplay) => fmt(s('errors.translationFailed'), langDisplay),
      retryBtn: s('errors.retryBtn'),
    },
    languageGate: {
      eyebrow: (totalCountries) => fmt(s('languageGate.eyebrow'), totalCountries),
      title: s('languageGate.title'),
      subtitle: s('languageGate.subtitle'),
      quickStart: s('languageGate.quickStart'),
      searchPlaceholder: s('languageGate.searchPlaceholder'),
      countriesCount: (shown, total) => fmt(s('languageGate.countriesCount'), shown, total),
      noMatches: (query) => fmt(s('languageGate.noMatches'), query),
      close: s('languageGate.close'),
    },
    vocabulary: {
      eyebrow: rawMap['vocab.eyebrow'] || EN_STRINGS.vocabulary.eyebrow,
      title: rawMap['vocab.title'] || s('lesson.vocabHeading'),
      subtitle: rawMap['vocab.subtitle'] || s('lesson.vocabSub'),
      tabBrowse: rawMap['vocab.tabBrowse'] || EN_STRINGS.vocabulary.tabBrowse,
      tabFlashcards: rawMap['vocab.tabFlashcards'] || EN_STRINGS.vocabulary.tabFlashcards,
      tabQuiz: rawMap['vocab.tabQuiz'] || EN_STRINGS.vocabulary.tabQuiz,
      allLevels: rawMap['vocab.allLevels'] || EN_STRINGS.vocabulary.allLevels,
      searchPlaceholder:
        rawMap['vocab.searchPlaceholder'] || EN_STRINGS.vocabulary.searchPlaceholder,
      allModules: rawMap['vocab.allModules'] || s('curriculum.allModulesOption'),
      allPos: rawMap['vocab.allPos'] || EN_STRINGS.vocabulary.allPos,
      statusAll: rawMap['vocab.statusAll'] || EN_STRINGS.vocabulary.statusAll,
      statusToStudy: rawMap['vocab.statusToStudy'] || EN_STRINGS.vocabulary.statusToStudy,
      statusMastered: rawMap['vocab.statusMastered'] || EN_STRINGS.vocabulary.statusMastered,
      totalWordsLabel: rawMap['vocab.totalWordsLabel'] || EN_STRINGS.vocabulary.totalWordsLabel,
      masteredCountLabel:
        rawMap['vocab.masteredCountLabel'] || EN_STRINGS.vocabulary.masteredCountLabel,
      completionRateLabel:
        rawMap['vocab.completionRateLabel'] || EN_STRINGS.vocabulary.completionRateLabel,
      listenWord: rawMap['vocab.listenWord'] || s('lesson.listen'),
      listenExample: rawMap['vocab.listenExample'] || s('lesson.hearModelAudio'),
      markMastered: rawMap['vocab.markMastered'] || EN_STRINGS.vocabulary.markMastered,
      masteredBadge: rawMap['vocab.masteredBadge'] || s('curriculum.completedBadge'),
      openLesson: rawMap['vocab.openLesson'] || s('curriculum.startLesson'),
      lookUpMeaning: rawMap['vocab.lookUpMeaning'] || s('lesson.dictSearchBtn'),
      cardProgress: (curr, total) =>
        rawMap['vocab.cardProgress']
          ? fmt(rawMap['vocab.cardProgress'], curr, total)
          : `${curr} / ${total}`,
      flipShowMeaning:
        rawMap['vocab.flipShowMeaning'] || EN_STRINGS.vocabulary.flipShowMeaning,
      flipHideMeaning:
        rawMap['vocab.flipHideMeaning'] || EN_STRINGS.vocabulary.flipHideMeaning,
      prevCard: rawMap['vocab.prevCard'] || s('lesson.prev'),
      nextCard: rawMap['vocab.nextCard'] || s('lesson.next'),
      shuffleDeck: rawMap['vocab.shuffleDeck'] || EN_STRINGS.vocabulary.shuffleDeck,
      deckEmpty: rawMap['vocab.deckEmpty'] || EN_STRINGS.vocabulary.deckEmpty,
      quizTitle: rawMap['vocab.quizTitle'] || EN_STRINGS.vocabulary.quizTitle,
      quizSubtitle: rawMap['vocab.quizSubtitle'] || EN_STRINGS.vocabulary.quizSubtitle,
      quizStartNew: rawMap['vocab.quizStartNew'] || EN_STRINGS.vocabulary.quizStartNew,
      quizQuestionOf: (curr, total) =>
        rawMap['vocab.quizQuestionOf']
          ? fmt(rawMap['vocab.quizQuestionOf'], curr, total)
          : `${curr} / ${total}`,
      quizScoreSummary: (right, total, pct) =>
        rawMap['vocab.quizScoreSummary']
          ? fmt(rawMap['vocab.quizScoreSummary'], right, total, pct)
          : `${right} / ${total} (${pct}%)`,
      quizSubmit: (answered, total) =>
        rawMap['vocab.quizSubmit']
          ? fmt(rawMap['vocab.quizSubmit'], answered, total)
          : `${answered}/${total}`,
      quizRetake: rawMap['vocab.quizRetake'] || s('exams.retakeExam'),
      noMatches: (query) =>
        rawMap['vocab.noMatches']
          ? fmt(rawMap['vocab.noMatches'], query)
          : fmt(s('curriculum.noMatches'), query),
      resetFilters: rawMap['vocab.resetFilters'] || s('curriculum.resetFilters'),
    },
    levels: {
      beginner: {
        title: s('levels.beginner.title'),
        shortLabel: s('levels.beginner.shortLabel'),
        subtitle: s('levels.beginner.subtitle'),
        description: s('levels.beginner.description'),
        examTitle: s('levels.beginner.examTitle'),
        focusAreas: [
          s('levels.beginner.focus0'),
          s('levels.beginner.focus1'),
          s('levels.beginner.focus2'),
          s('levels.beginner.focus3'),
        ],
      },
      intermediate: {
        title: s('levels.intermediate.title'),
        shortLabel: s('levels.intermediate.shortLabel'),
        subtitle: s('levels.intermediate.subtitle'),
        description: s('levels.intermediate.description'),
        examTitle: s('levels.intermediate.examTitle'),
        focusAreas: [
          s('levels.intermediate.focus0'),
          s('levels.intermediate.focus1'),
          s('levels.intermediate.focus2'),
          s('levels.intermediate.focus3'),
        ],
      },
      expert: {
        title: s('levels.expert.title'),
        shortLabel: s('levels.expert.shortLabel'),
        subtitle: s('levels.expert.subtitle'),
        description: s('levels.expert.description'),
        examTitle: s('levels.expert.examTitle'),
        focusAreas: [
          s('levels.expert.focus0'),
          s('levels.expert.focus1'),
          s('levels.expert.focus2'),
          s('levels.expert.focus3'),
        ],
      },
      advanced: {
        title: s('levels.advanced.title'),
        shortLabel: s('levels.advanced.shortLabel'),
        subtitle: s('levels.advanced.subtitle'),
        description: s('levels.advanced.description'),
        examTitle: s('levels.advanced.examTitle'),
        focusAreas: [
          s('levels.advanced.focus0'),
          s('levels.advanced.focus1'),
          s('levels.advanced.focus2'),
          s('levels.advanced.focus3'),
        ],
      },
    },
    scenarioTitles: {
      beginner: [s('scenario.beginner.0'), s('scenario.beginner.1')],
      intermediate: [s('scenario.intermediate.0'), s('scenario.intermediate.1')],
      expert: [s('scenario.expert.0'), s('scenario.expert.1')],
      advanced: [s('scenario.advanced.0'), s('scenario.advanced.1')],
    },
  };
}

export function getCachedUiPack(languageName: string): Record<string, string> | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(
      `${UI_PACK_CACHE_PREFIX}${languageName.trim().toLowerCase()}`
    );
    return raw ? (JSON.parse(raw) as Record<string, string>) : null;
  } catch {
    return null;
  }
}

export function saveCachedUiPack(languageName: string, map: Record<string, string>): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      `${UI_PACK_CACHE_PREFIX}${languageName.trim().toLowerCase()}`,
      JSON.stringify(map)
    );
  } catch {
    // ignore storage quota errors
  }
}

const PRIORITY_KEY_PREFIXES = ['nav.', 'footer.', 'roadmap.', 'settings.', 'levels.', 'errors.', 'languageGate.'];

export function getPriorityUiTemplate(): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(EN_UI_TEMPLATE)) {
    if (PRIORITY_KEY_PREFIXES.some((prefix) => k.startsWith(prefix))) {
      out[k] = v;
    }
  }
  return out;
}

export function getRemainingUiTemplate(
  alreadyTranslated?: Record<string, string>
): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(EN_UI_TEMPLATE)) {
    if (!alreadyTranslated || !alreadyTranslated[k]) {
      out[k] = v;
    }
  }
  return out;
}

export function getImmediateUiStrings(languageName: string): {
  strings: UiStrings;
  needsRemoteTranslation: boolean;
  cachedMap: Record<string, string>;
} {
  if (isBengaliLanguageName(languageName)) {
    return { strings: BN_STRINGS, needsRemoteTranslation: false, cachedMap: {} };
  }
  if (isEnglishLanguageName(languageName)) {
    return { strings: EN_STRINGS, needsRemoteTranslation: false, cachedMap: {} };
  }
  const slug = getLanguageSlug(languageName);
  const builtin = getBuiltinWorldUiPack(languageName) ?? {};
  const memStatic = staticUiPackMemCache.get(slug) ?? {};
  const cached = getCachedUiPack(languageName) ?? {};
  const combined = { ...cached, ...memStatic, ...builtin };
  const hasCombined = Object.keys(combined).length > 0;
  const totalExpected = Object.keys(EN_UI_TEMPLATE).length;
  if (Object.keys(combined).length >= totalExpected - 5) {
    return {
      strings: hydrateUiStrings(combined),
      needsRemoteTranslation: false,
      cachedMap: combined,
    };
  }
  return {
    strings: hasCombined ? hydrateUiStrings(combined) : EN_STRINGS,
    needsRemoteTranslation: true,
    cachedMap: combined,
  };
}

export async function fetchStaticUiPack(
  languageName: string,
  signal?: AbortSignal
): Promise<Record<string, string> | null> {
  if (typeof window === 'undefined') return null;
  if (isEnglishLanguageName(languageName) || isBengaliLanguageName(languageName)) {
    return null;
  }
  const slug = getLanguageSlug(languageName);
  if (!slug) return null;
  if (staticUiPackMemCache.has(slug)) {
    return staticUiPackMemCache.get(slug) ?? null;
  }

  const candidates = isStaticLiveServerMode()
    ? [`./public/i18n/${encodeURIComponent(slug)}.json`]
    : [
        `./i18n/${encodeURIComponent(slug)}.json`,
        `./public/i18n/${encodeURIComponent(slug)}.json`,
      ];

  for (const url of candidates) {
    try {
      const resp = await fetch(url, { signal });
      if (!resp.ok) continue;
      const contentType = resp.headers.get('content-type') || '';
      if (!contentType.includes('application/json') && !url.endsWith('.json')) {
        continue;
      }
      const text = await resp.text();
      if (text.trimStart().startsWith('<')) continue;
      const data = JSON.parse(text) as Record<string, string>;
      if (data && typeof data === 'object' && Object.keys(data).length > 0) {
        staticUiPackMemCache.set(slug, data);
        return data;
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        throw err;
      }
    }
  }

  staticUiPackMemCache.set(slug, null);
  return null;
}
