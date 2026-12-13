import type { AppLanguage, LevelId } from '../types/learning';

export interface LocalizedLevelText {
  title: string;
  shortLabel: string;
  subtitle: string;
  description: string;
  examTitle: string;
  focusAreas: [string, string, string, string];
}

export interface UiStrings {
  nav: {
    brand: string;
    roadmap: string;
    curriculum: string;
    vocabulary: string;
    speaking: string;
    practice: string;
    exams: string;
    certificate: string;
    continueLearning: string;
    settings: string;
    openMenu: string;
    closeMenu: string;
  };
  footer: {
    tagline: string;
    languageLabel: string;
    roadmap: string;
    curriculum: string;
    vocabulary: string;
    speaking: string;
    practice: string;
    exams: string;
  };
  roadmap: {
    eyebrow: string;
    heroTitle: string;
    heroBody: string;
    resumeLesson: string;
    liveStudio: string;
    learnerProfile: string;
    editName: string;
    save: string;
    passedGates: string;
    interfaceLangLabel: string;
    heroPhotoCaptionEyebrow: string;
    heroPhotoCaptionTitle: string;
    heroPhotoAlt: string;
    trackerHeading: string;
    trackerSub: string;
    dailyGoal: string;
    minPerDay: (mins: number) => string;
    streakLabel: string;
    daySingular: string;
    dayPlural: string;
    streakActiveHint: string;
    streakIdleHint: string;
    xpLabel: string;
    xpSub: string;
    lessonsDoneLabel: string;
    todayGoalLabel: string;
    minUnit: string;
    activityTitle: string;
    activitySub: string;
    targetPrefix: string;
    stagesHeading: string;
    stagesSubPrefix: string;
    stagesSubSuffix: string;
    viewCertificateBtn: string;
    stageOf4: (order: number, cefr: string, count: number) => string;
    lessonsCompletedRow: string;
    examPassed: (score: number) => string;
    gateBest: (best: number, pass: number) => string;
    gateRequired: (pass: number) => string;
    lockedUntilPrior: string;
    exploreLessons: string;
    preview: string;
    retakeExam: string;
    takeExam: string;
  };
  curriculum: {
    heading: string;
    subheading: string;
    stageLine: (order: number, cefr: string, total: number, done: number) => string;
    completedSuffix: string;
    takeLevelExam: (shortLabel: string, pass: number) => string;
    passPriorToUnlock: (prevShortLabel: string, pass: number) => string;
    stageLockedTitle: string;
    stageLockedBody: (curr: string, pass: number, prev: string) => string;
    searchPlaceholder: (shortLabel: string) => string;
    moduleLabel: string;
    allModulesOption: string;
    moduleOption: (idx: number, title: string) => string;
    noMatches: (query: string) => string;
    resetFilters: string;
    moduleOf10: (idx: number, grammarTitle: string) => string;
    moduleCompletedCount: (done: number, total: number) => string;
    lessonNumberLabel: (num: number) => string;
    minLabel: (mins: number) => string;
    completedBadge: string;
    reviewLesson: string;
    startLesson: string;
    locked: string;
    translatingModules: (lang: string) => string;
  };
  lesson: {
    backToCurriculum: (shortLabel: string) => string;
    metaLine: (shortLabel: string, modIdx: number, modTitle: string, num: number, mins: number) => string;
    prev: string;
    next: string;
    tabs: {
      learn: string;
      vocabulary: string;
      practice: string;
      speak: string;
    };
    coreRuleLabel: string;
    naturalModelSentence: string;
    commonMistakeLabel: string;
    coachTipLabel: string;
    listen: string;
    playing: string;
    nextToVocabulary: string;
    vocabHeading: string;
    vocabSub: string;
    nextToPractice: string;
    dialogueTitle: string;
    dialogueSetting: string;
    hearFullDialogue: string;
    understandingCheckTitle: string;
    accurateCount: (right: number, total: number) => string;
    correctPrefix: string;
    explanationPrefix: string;
    nextToSpeak: string;
    pronHeading: string;
    pronSub: string;
    targetSentenceLabel: string;
    focusSoundsLabel: string;
    hearModelAudio: string;
    recordVoice: string;
    stopAnalyze: string;
    analyzingLabel: string;
    typedFallbackLabel: string;
    typedFallbackPlaceholder: string;
    analyzeTextBtn: string;
    micUnavailable: string;
    overall: string;
    accuracy: string;
    fluency: string;
    clarity: string;
    heardLabel: string;
    coachingTipsLabel: string;
    completedFooter: string;
    incompleteFooterPrefix: string;
    incompleteFooterSuffix: string;
    relogReview: string;
    completeLessonBtn: (xp: number) => string;
    nextLessonBtn: string;
    dictPrompt: (langDisplay: string) => string;
    dictPlaceholder: string;
    dictSearchBtn: string;
    dictMeaningPrefix: string;
    translatingLesson: (langDisplay: string) => string;
    translationPrefix: string;
    lookingUp: (langDisplay: string) => string;
    closeMeaningLabel: string;
  };
  exams: {
    allGateExams: string;
    passRequirement: (pass: number) => string;
    passedUnlocked: (nextShort: string) => string;
    passedFinal: string;
    failedTitle: (pass: number) => string;
    answeredSummary: (correct: number, total: number) => string;
    finalScore: string;
    passedTag: string;
    needsPassTag: (pass: number) => string;
    startNextLessons: (nextShort: string) => string;
    openCertificate: string;
    retakeExam: string;
    detailedReview: string;
    questionCategory: (idx: number, cat: string) => string;
    correct: string;
    incorrect: string;
    yourAnswer: string;
    unanswered: string;
    correctAnswer: string;
    exitExam: string;
    questionOf: (curr: number, total: number) => string;
    passMark: (pass: number) => string;
    sectionSelectOne: (cat: string) => string;
    prevQuestion: string;
    nextQuestion: string;
    submitExam: (answered: number, total: number) => string;
    hubEyebrow: string;
    hubTitle: string;
    hubDescPrefix: string;
    hubDescSuffix: string;
    gateOf4: (order: number, cefr: string, pass: number) => string;
    testsAreas: (a: string, b: string) => string;
    passedBest: (best: number) => string;
    bestAttempt: (best: number, pass: number) => string;
    readyToAttempt: string;
    passPreviousGate: (pass: number) => string;
    startExamBtn: (shortLabel: string) => string;
    translatingExam: (langDisplay: string) => string;
    tabGate: string;
    tabPractice: string;
    practiceHubTitle: string;
    practiceHubSubtitle: string;
    retakeNewQuestions: string;
    attemptBadge: (attempt: number) => string;
    newSetNotice: (attempt: number) => string;
    levelPracticeCount: (shortLabel: string, done: number, total: number) => string;
    practiceExamCardMeta: (num: number, globalNum: number, count: number) => string;
    practiceSearchPlaceholder: string;
    startPracticeBtn: string;
    allPracticeExamsBack: string;
    practicePassedBadge: (score: number) => string;
    practiceRetryBadge: (score: number) => string;
  };
  speaking: {
    eyebrow: string;
    title: string;
    levelLabel: string;
    modeConversation: string;
    modePronunciation: string;
    coachName: string;
    mentorSuffix: (shortLabel: string) => string;
    coachTagline: string;
    selectScenario: string;
    liveCallTitle: string;
    liveCallDesc: (shortLabel: string) => string;
    startLiveBtn: string;
    connectingBtn: string;
    endLiveBtn: string;
    liveMicUnavailable: string;
    liveInterrupted: string;
    youLabel: string;
    coachLabel: string;
    interactiveRoleplay: (shortLabel: string) => string;
    hearLastReply: string;
    phrasingUpgrade: string;
    vocabularyBoost: string;
    replyPlaceholder: (shortLabel: string, sample: string) => string;
    coachingLoading: string;
    sendTurn: string;
    pronScorerTitle: string;
    pronScorerDesc: string;
    targetPracticeLabel: string;
    hearNativeModel: string;
    recordPronBtn: string;
    stopScoreBtn: string;
    evaluatingSpeech: string;
    typedPronLabel: string;
    typedPronPlaceholder: string;
    evaluateDeliveryBtn: string;
    wordBreakdownLabel: string;
    statusClear: string;
    statusRefine: string;
    statusMissed: string;
    actionableTipsLabel: string;
    micUnavailablePron: string;
  };
  certificate: {
    lockedEyebrow: string;
    lockedTitle: string;
    lockedDescPrefix: string;
    lockedDescSuffix: string;
    milestonesHeading: (passedCount: number) => string;
    recipientLabel: (name: string) => string;
    stagePrefix: (order: number, title: string) => string;
    passedWith: (score: number) => string;
    bestScoreRequires: (score: number, pass: number) => string;
    availableRequires: (pass: number) => string;
    lockedPriorGate: string;
    takeExamBtn: (shortLabel: string) => string;
    readyEyebrow: string;
    readyTitle: string;
    updateBtn: string;
    updateRecipientName: string;
    printPdf: string;
    downloadPng: string;
  };
  settings: {
    title: string;
    subtitle: string;
    close: string;
    tabGeneral: string;
    tabResultCards: string;
    resultCardsSectionTitle: string;
    resultCardsSectionDesc: string;
    resultCardsCountBadge: (count: number) => string;
    viewAllResultCardsBtn: string;
    resultCardsEmptyTitle: string;
    resultCardsEmptyDesc: string;
    goToExamsBtn: string;
    filterAllResults: string;
    filterGateResults: string;
    filterPracticeResults: string;
    filterPassedResults: string;
    statTotalCards: string;
    statPassedCards: string;
    statAverageScore: string;
    gateExamBadge: string;
    practiceExamBadge: string;
    scoreQuestionsSummary: (correct: number, total: number) => string;
    downloadCardBtn: string;
    languageSectionTitle: string;
    languageSectionDesc: string;
    currentLanguageLabel: string;
    changeLanguageBtn: string;
    profileSectionTitle: string;
    learnerNameLabel: string;
    dailyGoalLabel: string;
    saveProfileBtn: string;
    savedNotice: string;
    resetSectionTitle: string;
    resetSectionDesc: string;
    resetBtn: string;
    confirmResetPrompt: string;
    confirmResetBtn: string;
    cancelResetBtn: string;
  };
  errors: {
    highDemand: string;
    rateLimited: string;
    networkError: string;
    pronunciationFailed: string;
    speakingFailed: string;
    translationFailed: (langDisplay: string) => string;
    retryBtn: string;
  };
  languageGate: {
    eyebrow: (totalCountries: number) => string;
    title: string;
    subtitle: string;
    quickStart: string;
    searchPlaceholder: string;
    countriesCount: (shown: number, total: number) => string;
    noMatches: (query: string) => string;
    close: string;
  };
  vocabulary: {
    eyebrow: string;
    title: string;
    subtitle: string;
    tabBrowse: string;
    tabFlashcards: string;
    tabQuiz: string;
    allLevels: string;
    searchPlaceholder: string;
    allModules: string;
    allPos: string;
    statusAll: string;
    statusToStudy: string;
    statusMastered: string;
    totalWordsLabel: string;
    masteredCountLabel: string;
    completionRateLabel: string;
    listenWord: string;
    listenExample: string;
    markMastered: string;
    masteredBadge: string;
    openLesson: string;
    lookUpMeaning: string;
    cardProgress: (curr: number, total: number) => string;
    flipShowMeaning: string;
    flipHideMeaning: string;
    prevCard: string;
    nextCard: string;
    shuffleDeck: string;
    deckEmpty: string;
    quizTitle: string;
    quizSubtitle: string;
    quizStartNew: string;
    quizQuestionOf: (curr: number, total: number) => string;
    quizScoreSummary: (right: number, total: number, pct: number) => string;
    quizSubmit: (answered: number, total: number) => string;
    quizRetake: string;
    noMatches: (query: string) => string;
    resetFilters: string;
  };
  levels: Record<LevelId, LocalizedLevelText>;
  scenarioTitles: Record<LevelId, [string, string]>;
}

export const EN_STRINGS: UiStrings = {
  nav: {
    brand: 'Create Your Future',
    roadmap: 'Roadmap',
    curriculum: 'Curriculum',
    vocabulary: 'Vocabulary',
    speaking: 'Speaking Lab',
    practice: 'Practice',
    exams: 'Exams',
    certificate: 'Certificate',
    continueLearning: 'Continue Learning',
    settings: 'Settings',
    openMenu: 'Open navigation menu',
    closeMenu: 'Close navigation menu',
  },
  footer: {
    tagline: 'Create Your Future (CYF) · 400 Interactive English Lessons · Beginner to Advanced Professional',
    languageLabel: 'Language:',
    roadmap: 'Roadmap',
    curriculum: 'Curriculum',
    vocabulary: 'Vocabulary',
    speaking: 'Speaking Lab',
    practice: 'Practice',
    exams: 'Gate Exams',
  },
  roadmap: {
    eyebrow: 'CYF English Academy · 400 Lessons · 4 Progressive Stages',
    heroTitle: 'Master Real English from First Foundations to Executive Fluency',
    heroBody:
      'Create Your Future guides you step by step through 100 Beginner, 100 Intermediate, 100 Expert, and 100 Advanced Professional lessons. Learn real grammar, build lasting vocabulary, practice live speaking with AI pronunciation coaching, and pass each 70% mastery exam to earn your verified certificate.',
    resumeLesson: 'Resume Active Lesson',
    liveStudio: 'Live Speaking Studio',
    learnerProfile: 'Learner Profile:',
    editName: 'Edit name',
    save: 'Save',
    passedGates: 'Passed Gates:',
    interfaceLangLabel: 'Language:',
    heroPhotoCaptionEyebrow: 'Structured Fluency Path',
    heroPhotoCaptionTitle: 'Beginner to Advanced · 70% Gate Standard · Verified Certificate',
    heroPhotoAlt: 'Sunlit Create Your Future English study hall with learners studying together',
    trackerHeading: 'Daily Growth & Progress Tracker',
    trackerSub: 'Monitor your daily study minutes, lessons mastered, streak consistency, and XP.',
    dailyGoal: 'Daily Goal:',
    minPerDay: (mins) => `${mins} min / day`,
    streakLabel: 'Current Study Streak',
    daySingular: 'Day',
    dayPlural: 'Days',
    streakActiveHint: 'Active daily momentum maintained',
    streakIdleHint: 'Complete a lesson or speaking session today',
    xpLabel: 'Total Mastery XP',
    xpSub: 'Earned from lessons, speaking & exams',
    lessonsDoneLabel: 'Lessons Completed',
    todayGoalLabel: "Today's Study Goal",
    minUnit: 'min',
    activityTitle: '7-Day Study Activity',
    activitySub: 'Minutes studied and XP earned each day over the past week',
    targetPrefix: 'Target:',
    stagesHeading: 'Your Four-Stage Fluency Roadmap',
    stagesSubPrefix: 'Complete interactive lessons at each stage and score at least',
    stagesSubSuffix: 'on each Gate Exam to unlock the next level.',
    viewCertificateBtn: 'View Official Certificate',
    stageOf4: (order, cefr, count) => `Stage ${order} of 4 · ${cefr} · ${count} Lessons`,
    lessonsCompletedRow: 'Lessons Completed',
    examPassed: (score) => `Exam Passed (${score}%)`,
    gateBest: (best, pass) => `Gate Exam: Best ${best}% (Need ${pass}%)`,
    gateRequired: (pass) => `Gate Exam: ${pass}% Required`,
    lockedUntilPrior: 'Locked until prior 70% exam passed',
    exploreLessons: 'Explore Lessons',
    preview: 'Preview',
    retakeExam: 'Retake Exam',
    takeExam: 'Take Exam',
  },
  curriculum: {
    heading: 'Structured English Curriculum',
    subheading: '400 interactive lessons arranged in 4 progressive stages of 100 lessons each.',
    stageLine: (order, cefr, total, done) =>
      `Stage ${order} · ${cefr} · ${total} Lessons · ${done}/${total}`,
    completedSuffix: 'Completed',
    takeLevelExam: (shortLabel, pass) => `Take ${shortLabel} Exam (${pass}% Pass)`,
    passPriorToUnlock: (prevShortLabel, pass) =>
      `Pass ${prevShortLabel} Exam (${pass}%) to Unlock`,
    stageLockedTitle: 'Stage Locked:',
    stageLockedBody: (curr, pass, prev) =>
      `You can preview the syllabus below, and you will unlock full interactive lessons in ${curr} as soon as you score ${pass}% or higher on the ${prev} Gate Exam.`,
    searchPlaceholder: (shortLabel) => `Search all 100 ${shortLabel} lessons...`,
    moduleLabel: 'Module:',
    allModulesOption: 'All 10 Modules (100 Lessons)',
    moduleOption: (idx, title) => `Module ${idx}: ${title}`,
    noMatches: (query) => `No lessons match "${query}".`,
    resetFilters: 'Reset search & filters',
    moduleOf10: (idx, grammarTitle) => `Module ${idx} of 10 · ${grammarTitle}`,
    moduleCompletedCount: (done, total) => `${done} / ${total} completed`,
    lessonNumberLabel: (num) => `Lesson ${num}`,
    minLabel: (mins) => `${mins} min`,
    completedBadge: 'Completed',
    reviewLesson: 'Review Lesson',
    startLesson: 'Start Lesson',
    locked: 'Locked',
    translatingModules: (lang) => `Translating module & lesson titles into ${lang}...`,
  },
  lesson: {
    backToCurriculum: (shortLabel) => `Back to ${shortLabel} Curriculum`,
    metaLine: (shortLabel, modIdx, modTitle, num, mins) =>
      `${shortLabel} · Module ${modIdx}: ${modTitle} · Lesson ${num} of 100 · ${mins} min`,
    prev: 'Prev',
    next: 'Next',
    tabs: {
      learn: '1. Grammar & Concept',
      vocabulary: '2. Vocabulary & Audio',
      practice: '3. Dialogue & Practice',
      speak: '4. AI Pronunciation Check',
    },
    coreRuleLabel: 'Core Language Rule',
    naturalModelSentence: 'Natural Model Sentence',
    commonMistakeLabel: 'Common Mistake to Avoid',
    coachTipLabel: "Coach's Memory Tip",
    listen: 'Listen',
    playing: 'Playing...',
    nextToVocabulary: 'Next: Vocabulary & Audio',
    vocabHeading: 'Essential Vocabulary & Pronunciation',
    vocabSub:
      'Listen carefully to syllable stress, study the IPA transcription, and read each context example aloud.',
    nextToPractice: 'Next: Dialogue & Guided Practice',
    dialogueTitle: 'Real-World Dialogue',
    dialogueSetting: 'Setting:',
    hearFullDialogue: 'Hear Full Dialogue',
    understandingCheckTitle: 'Interactive Understanding Check',
    accurateCount: (right, total) => `${right} / ${total} accurate`,
    correctPrefix: 'Correct: ',
    explanationPrefix: 'Explanation: ',
    nextToSpeak: 'Next: AI Pronunciation Studio',
    pronHeading: 'AI Pronunciation & Fluency Check',
    pronSub:
      'Listen to the model pronunciation first, then record yourself speaking the sentence below to receive instant phoneme, stress, and fluency coaching.',
    targetSentenceLabel: 'Target Sentence',
    focusSoundsLabel: 'Focus sounds:',
    hearModelAudio: 'Hear Model Audio',
    recordVoice: 'Record My Voice',
    stopAnalyze: 'Stop & Analyze Speech',
    analyzingLabel: 'Analyzing transcription, stress, and fluency...',
    typedFallbackLabel: 'Or type/dictate your spoken attempt for AI phrase & accuracy coaching:',
    typedFallbackPlaceholder: 'Type what you spoke aloud...',
    analyzeTextBtn: 'Analyze Text',
    micUnavailable:
      'Microphone access was unavailable. You can type what you practiced below for instant AI coaching.',
    overall: 'Overall',
    accuracy: 'Accuracy',
    fluency: 'Fluency',
    clarity: 'Clarity',
    heardLabel: 'Heard:',
    coachingTipsLabel: 'Coaching Tips',
    completedFooter: 'Lesson completed! You can review anytime or continue forward.',
    incompleteFooterPrefix: 'Complete all 4 stages and click below to record',
    incompleteFooterSuffix: 'toward your daily growth goal.',
    relogReview: 'Re-log Review Practice',
    completeLessonBtn: (xp) => `Complete Lesson (+${xp} XP)`,
    nextLessonBtn: 'Next Lesson',
    dictPrompt: (langDisplay) =>
      `Click any English word or type below to see its ${langDisplay} meaning`,
    dictPlaceholder: 'e.g., polite, greeting, sentence...',
    dictSearchBtn: 'Look Up Meaning',
    dictMeaningPrefix: 'Meaning',
    translatingLesson: (langDisplay) => `Translating lesson explanations into ${langDisplay}...`,
    translationPrefix: 'Meaning:',
    lookingUp: (langDisplay) => `Looking up ${langDisplay} meaning...`,
    closeMeaningLabel: 'Close meaning',
  },
  exams: {
    allGateExams: 'All Gate Examinations',
    passRequirement: (pass) => `Pass Requirement: ${pass}%`,
    passedUnlocked: (nextShort) => `Passed! ${nextShort} Level Unlocked`,
    passedFinal: 'Final Mastery Passed — Certificate Unlocked!',
    failedTitle: (pass) => `Score Below ${pass}% — Keep Practicing`,
    answeredSummary: (correct, total) => `You answered ${correct} of ${total} questions accurately.`,
    finalScore: 'Final Score',
    passedTag: 'PASSED',
    needsPassTag: (pass) => `NEEDS ${pass}%+`,
    startNextLessons: (nextShort) => `Start ${nextShort} Lessons`,
    openCertificate: 'Open Official CYF Certificate',
    retakeExam: 'Retake Exam',
    detailedReview: 'Detailed Question Review',
    questionCategory: (idx, cat) => `Question ${idx} · ${cat}`,
    correct: 'Correct',
    incorrect: 'Incorrect',
    yourAnswer: 'Your answer:',
    unanswered: 'Unanswered',
    correctAnswer: 'Correct answer:',
    exitExam: 'Exit Exam',
    questionOf: (curr, total) => `Question ${curr} of ${total}`,
    passMark: (pass) => `Pass Mark: ${pass}%`,
    sectionSelectOne: (cat) => `Section: ${cat} · Select one answer`,
    prevQuestion: 'Previous Question',
    nextQuestion: 'Next Question',
    submitExam: (answered, total) => `Submit Exam (${answered}/${total} Answered)`,
    hubEyebrow: 'Qualification & Level Gate Assessments',
    hubTitle: 'CYF Level Gate Examinations',
    hubDescPrefix: 'Score at least',
    hubDescSuffix:
      "on each stage's examination to unlock the next English tier. Passing all four stages awards your official Create Your Future Certificate of Fluency.",
    gateOf4: (order, cefr, pass) => `Gate ${order} of 4 · ${cefr} · 12 Questions · ${pass}% Pass Mark`,
    testsAreas: (a, b) => `Tests ${a} and ${b}.`,
    passedBest: (best) => `Passed (Best: ${best}%)`,
    bestAttempt: (best, pass) => `Best attempt: ${best}% (Need ${pass}%)`,
    readyToAttempt: 'Ready to attempt',
    passPreviousGate: (pass) => `Pass previous gate (${pass}%) to unlock`,
    startExamBtn: (shortLabel) => `Start ${shortLabel} Exam`,
    translatingExam: (langDisplay) => `Translating exam questions & explanations into ${langDisplay}...`,
    tabGate: 'Gate Exams (4)',
    tabPractice: '400 Practice Exams',
    practiceHubTitle: '400 Practice Exams · 100 per Level',
    practiceHubSubtitle:
      'Practice freely across 100 dedicated exams per stage (400 total). Whenever you score below 70% and retake an exam, you get fresh questions.',
    retakeNewQuestions: 'Retake with New Questions',
    attemptBadge: (attempt) => `Attempt #${attempt}`,
    newSetNotice: (attempt) =>
      `Attempt #${attempt} · Fresh non-repeating questions loaded for this attempt.`,
    levelPracticeCount: (shortLabel, done, total) => `${shortLabel} · ${done}/${total} Passed`,
    practiceExamCardMeta: (num, globalNum, count) =>
      `Practice Exam #${num} · #${globalNum}/400 · ${count} Questions`,
    practiceSearchPlaceholder: 'Search all 100 practice exams in this level...',
    startPracticeBtn: 'Start Practice',
    allPracticeExamsBack: 'All 400 Practice Exams',
    practicePassedBadge: (score) => `Passed ${score}%`,
    practiceRetryBadge: (score) => `Best ${score}% · Retry`,
  },
  speaking: {
    eyebrow: 'AI Voice & Fluency Studio · Real-Time Conversation + Pronunciation Feedback',
    title: 'Live Speaking Studio',
    levelLabel: 'Level:',
    modeConversation: 'Live Conversation',
    modePronunciation: 'Pronunciation Coach',
    coachName: 'Coach Claire',
    mentorSuffix: (shortLabel) => `${shortLabel} Speaking Mentor`,
    coachTagline: 'Live Audio + Instant Phrasing Tips',
    selectScenario: 'Select Practice Scenario',
    liveCallTitle: 'Real-Time Voice Call (Live AI)',
    liveCallDesc: (shortLabel) =>
      `Speak directly with your AI tutor in low-latency voice conversation tailored to ${shortLabel} English.`,
    startLiveBtn: 'Start Live Voice Session',
    connectingBtn: 'Connecting...',
    endLiveBtn: 'End Live Voice Call',
    liveMicUnavailable:
      'Microphone access is unavailable in this browser. Practice with the Turn-by-Turn AI Speaking Coach below!',
    liveInterrupted: 'Live voice connection interrupted. You can use the Turn-by-Turn Coach below.',
    youLabel: 'You',
    coachLabel: 'Coach Claire',
    interactiveRoleplay: (shortLabel) => `Interactive Roleplay · ${shortLabel}`,
    hearLastReply: 'Hear Last Reply',
    phrasingUpgrade: 'Phrasing Upgrade:',
    vocabularyBoost: 'Vocabulary Boost:',
    replyPlaceholder: (shortLabel, sample) => `Reply in ${shortLabel} English (e.g., "${sample}")`,
    coachingLoading: 'Coaching...',
    sendTurn: 'Send Turn',
    pronScorerTitle: 'AI Pronunciation & Phonetic Scorer',
    pronScorerDesc:
      'Practice any sentence aloud, compare against native delivery, and receive word-by-word pronunciation and rhythm coaching.',
    targetPracticeLabel: 'Target Practice Sentence',
    hearNativeModel: 'Hear Native Model',
    recordPronBtn: 'Record Pronunciation',
    stopScoreBtn: 'Stop & Score',
    evaluatingSpeech: 'Evaluating articulation and cadence...',
    typedPronLabel: 'Or paste/type what you spoke for instant phrase & clarity scoring:',
    typedPronPlaceholder: 'Enter your spoken attempt...',
    evaluateDeliveryBtn: 'Evaluate Delivery',
    wordBreakdownLabel: 'Word-by-Word Breakdown',
    statusClear: 'Clear',
    statusRefine: 'Refine',
    statusMissed: 'Missed',
    actionableTipsLabel: 'Actionable Phonetic Tips',
    micUnavailablePron:
      'Microphone unavailable. Type your spoken attempt below to get detailed AI coaching.',
  },
  certificate: {
    lockedEyebrow: 'Official Credential · Create Your Future (CYF)',
    lockedTitle: 'Certificate of Professional Fluency',
    lockedDescPrefix:
      'Your personalized CYF Certificate unlocks automatically once you pass all four level gate exams (Beginner, Intermediate, Expert, and Advanced) with at least',
    lockedDescSuffix: '.',
    milestonesHeading: (passedCount) => `Required Gate Milestones (${passedCount}/4 Completed)`,
    recipientLabel: (name) => `Recipient: ${name}`,
    stagePrefix: (order, title) => `Stage ${order}: ${title}`,
    passedWith: (score) => `Passed with ${score}%`,
    bestScoreRequires: (score, pass) => `Best score ${score}% — requires ${pass}%+`,
    availableRequires: (pass) => `Available now — requires ${pass}%+`,
    lockedPriorGate: 'Locked until prior gate exam is passed',
    takeExamBtn: (shortLabel) => `Take ${shortLabel} Exam`,
    readyEyebrow: 'All 4 Gate Exams Passed · Verified Credential Ready',
    readyTitle: 'Official CYF Certificate',
    updateBtn: 'Update',
    updateRecipientName: 'Update Recipient Name',
    printPdf: 'Print / PDF',
    downloadPng: 'Download PNG',
  },
  settings: {
    title: 'Academy Settings',
    subtitle: 'Manage your mother language, learner profile, daily study goal, or view all exam result cards.',
    close: 'Close settings',
    tabGeneral: 'Preferences',
    tabResultCards: 'Exam Result Cards',
    resultCardsSectionTitle: 'All Exam Result Cards',
    resultCardsSectionDesc: 'Every score card you earn from Gate Examinations and Practice Exams is stored here with score breakdowns and PNG export.',
    resultCardsCountBadge: (count) => (count === 1 ? '1 Result Card' : `${count} Result Cards`),
    viewAllResultCardsBtn: 'View All Exam Result Cards',
    resultCardsEmptyTitle: 'No Exam Result Cards Yet',
    resultCardsEmptyDesc: 'Complete any Gate Exam or Practice Exam to receive your official CYF score card here.',
    goToExamsBtn: 'Go to Exams',
    filterAllResults: 'All Results',
    filterGateResults: 'Gate Exams',
    filterPracticeResults: 'Practice Exams',
    filterPassedResults: 'Passed (70%+)',
    statTotalCards: 'Total Result Cards',
    statPassedCards: 'Passed (70%+)',
    statAverageScore: 'Average Score',
    gateExamBadge: 'Gate Exam',
    practiceExamBadge: 'Practice Exam',
    scoreQuestionsSummary: (correct, total) => `${correct} / ${total} accurate`,
    downloadCardBtn: 'Download Card (PNG)',
    languageSectionTitle: 'Country & Mother Language',
    languageSectionDesc: 'Switch between any of the 195 countries and languages to translate the entire platform.',
    currentLanguageLabel: 'Active Language:',
    changeLanguageBtn: 'Change Country & Language (195 Countries)',
    profileSectionTitle: 'Learner Profile & Daily Goal',
    learnerNameLabel: 'Learner Name',
    dailyGoalLabel: 'Daily Study Goal',
    saveProfileBtn: 'Save Changes',
    savedNotice: 'Saved',
    resetSectionTitle: 'Start Fresh Preview',
    resetSectionDesc: 'Clear saved progress on this device to reopen the welcome language selector from zero.',
    resetBtn: 'Reset App & Start New Preview',
    confirmResetPrompt: 'This clears your local XP, completed lessons, and exam progress on this device. Continue?',
    confirmResetBtn: 'Yes, Reset Everything',
    cancelResetBtn: 'Cancel',
  },
  errors: {
    highDemand: 'Our AI tutor is briefly busy right now due to high demand. Please click Try Again in a few seconds.',
    rateLimited: 'Free AI quota is briefly busy right now. Please wait a moment and try again.',
    networkError: 'Network error while connecting to your AI tutor. Please try again.',
    pronunciationFailed: 'Could not evaluate pronunciation right now. Please try again.',
    speakingFailed: 'Unable to reach AI speaking coach right now. Please try again.',
    translationFailed: (langDisplay) => `Could not translate into ${langDisplay} right now. Please try again.`,
    retryBtn: 'Try Again',
  },
  languageGate: {
    eyebrow: (totalCountries) =>
      `Create Your Future (CYF) · Global Language & Country Setup (${totalCountries} Countries)`,
    title: 'Choose your country and mother language',
    subtitle:
      'Select your country and language to localize the entire platform—navigation, lessons, word meanings, and AI speaking feedback—while you learn authentic English. Your progress is automatically saved on this device.',
    quickStart: 'Quick Start',
    searchPlaceholder:
      'Search any country or language (e.g., Afghanistan, Bangladesh, Japan, Spanish, Arabic)...',
    countriesCount: (shown, total) => `${shown} / ${total} countries`,
    noMatches: (query) => `No countries or languages matched "${query}".`,
    close: 'Close language selector',
  },
  vocabulary: {
    eyebrow: 'CYF Master Lexicon · 400 Lessons · IPA & Native Meanings',
    title: 'Interactive Vocabulary Studio',
    subtitle:
      'Browse, hear, flashcard-drill, and quiz every essential English word from Beginner to Advanced Professional, with instant mother-language lookup.',
    tabBrowse: 'Word Bank',
    tabFlashcards: 'Flashcards',
    tabQuiz: 'Word Quiz',
    allLevels: 'All Levels',
    searchPlaceholder: 'Search words, meanings, examples, or lessons...',
    allModules: 'All 10 Modules',
    allPos: 'All Word Types',
    statusAll: 'All Words',
    statusToStudy: 'To Study',
    statusMastered: 'Mastered',
    totalWordsLabel: 'Words in View',
    masteredCountLabel: 'Mastered Words',
    completionRateLabel: 'Vocabulary Mastery',
    listenWord: 'Listen Word',
    listenExample: 'Hear Example',
    markMastered: 'Mark Mastered',
    masteredBadge: 'Mastered',
    openLesson: 'Open Lesson',
    lookUpMeaning: 'Look Up Meaning',
    cardProgress: (curr, total) => `Card ${curr} of ${total}`,
    flipShowMeaning: 'Show Meaning & Example',
    flipHideMeaning: 'Hide Meaning',
    prevCard: 'Previous Card',
    nextCard: 'Next Card',
    shuffleDeck: 'Shuffle Deck',
    deckEmpty: 'No vocabulary cards match your current filters.',
    quizTitle: 'Vocabulary Mastery Quiz',
    quizSubtitle: 'Match each English word with its accurate meaning. Correct answers mark words mastered.',
    quizStartNew: 'New 10-Word Quiz',
    quizQuestionOf: (curr, total) => `Word ${curr} of ${total}`,
    quizScoreSummary: (right, total, pct) => `Score: ${right} / ${total} (${pct}%)`,
    quizSubmit: (answered, total) => `Submit Quiz (${answered}/${total})`,
    quizRetake: 'Try New Words',
    noMatches: (query) => `No vocabulary words matched "${query}".`,
    resetFilters: 'Reset filters',
  },
  levels: {
    beginner: {
      title: 'Beginner Foundations',
      shortLabel: 'Beginner',
      subtitle: '100 Lessons · Everyday Grammar, Core Vocabulary & Clear Pronunciation',
      description:
        'Build rock-solid English fundamentals from scratch: sentence order, present and past tenses, core everyday vocabulary, clear phonetic habits, and practical conversations.',
      examTitle: 'Beginner Gate Examination',
      focusAreas: [
        'Core sentence structure (SVO) & "To Be" Mastery',
        'Present Simple, Continuous & Past Simple',
        '1,000+ high-frequency everyday words & IPA sounds',
        'Polite requests, daily routines & travel essentials',
      ],
    },
    intermediate: {
      title: 'Intermediate Fluency',
      shortLabel: 'Intermediate',
      subtitle: '100 Harder Lessons · Complex Tenses, Phrasal Verbs & Workplace Dialogue',
      description:
        'Step up to natural, spontaneous English. Master Present Perfect vs. Past Simple, conditionals, modals, passive voice, phrasal verbs, and confident workplace communication.',
      examTitle: 'Intermediate Gate Examination',
      focusAreas: [
        'Present Perfect, Past Continuous & Narrative Tenses',
        'First & Second Conditionals, Modals & Passive Voice',
        'Essential Phrasal Verbs & Idiomatic Expressions',
        'Meetings, interviews, opinions & structured storytelling',
      ],
    },
    expert: {
      title: 'Expert Mastery',
      shortLabel: 'Expert',
      subtitle: '100 Lessons · Advanced Vocabulary & Complex Grammar Structures',
      description:
        'Command precision English with mixed conditionals, negative inversion, cleft sentences, subjunctive mood, academic collocations, and persuasive argumentation.',
      examTitle: 'Expert Gate Examination',
      focusAreas: [
        'Inversion, Cleft Sentences & Participle Clauses',
        'Third & Mixed Conditionals, Subjunctive Register',
        'High-precision academic & analytical lexicon',
        'Nuanced hedging, critique & rhetorical persuasion',
      ],
    },
    advanced: {
      title: 'Advanced Professional',
      shortLabel: 'Advanced',
      subtitle: '100 Final Lessons · Executive Communication & Complete Professional Fluency',
      description:
        'Complete your CYF journey to achieve true professional English fluency: boardroom briefings, diplomatic negotiation, legal clarity, editorial style, and live executive speaking.',
      examTitle: 'Final Professional Mastery Exam',
      focusAreas: [
        'Executive Rhetoric, Briefings & Strategic Negotiation',
        'Contractual Precision, Technical & Policy Synthesis',
        'Cross-Cultural Leadership & Media Spokespersonship',
        'Native-caliber cadence, nuance & final certification',
      ],
    },
  },
  scenarioTitles: {
    beginner: ['Morning Coffee & Self-Introduction', 'Ordering Lunch & Polite Requests'],
    intermediate: ['Job Interview: Past Projects', 'Rescheduling a Client Meeting'],
    expert: ['Academic Critique & Balanced Debate', 'Analytical Root-Cause Discussion'],
    advanced: ['Executive Boardroom Briefing', 'Press Q&A Under Pressure'],
  },
};

export const BN_STRINGS: UiStrings = {
  nav: {
    brand: 'Create Your Future',
    roadmap: 'রোডম্যাপ',
    curriculum: 'পাঠ্যক্রম',
    vocabulary: 'ভোকাবুলারি',
    speaking: 'স্পিকিং ল্যাব',
    practice: 'অনুশীলন',
    exams: 'পরীক্ষা',
    certificate: 'সার্টিফিকেট',
    continueLearning: 'পড়া চালিয়ে যান',
    settings: 'সেটিংস',
    openMenu: 'নেভিগেশন মেনু খুলুন',
    closeMenu: 'নেভিগেশন মেনু বন্ধ করুন',
  },
  footer: {
    tagline: 'Create Your Future (CYF) · ৪০০টি ইন্টারেক্টিভ ইংরেজি পাঠ · বিগিনার থেকে অ্যাডভান্সড প্রফেশনাল',
    languageLabel: 'ভাষা:',
    roadmap: 'রোডম্যাপ',
    curriculum: 'পাঠ্যক্রম',
    vocabulary: 'ভোকাবুলারি',
    speaking: 'স্পিকিং ল্যাব',
    practice: 'অনুশীলন',
    exams: 'গেট পরীক্ষা',
  },
  roadmap: {
    eyebrow: 'CYF ইংরেজি একাডেমি · ৪০০টি পাঠ · ৪টি ধাপ',
    heroTitle: 'একদম শুরু থেকে প্রফেশনাল ইংরেজিতে সাবলীল দক্ষতা অর্জন করুন',
    heroBody:
      'Create Your Future আপনাকে ধাপে ধাপে ১০০টি বিগিনার, ১০০টি ইন্টারমিডিয়েট, ১০০টি এক্সপার্ট এবং ১০০টি অ্যাডভান্সড প্রফেশনাল পাঠের মাধ্যমে সম্পূর্ণ ইংরেজি শেখাবে। বাস্তব গ্রামার, শক্তিশালী ভোকাবুলারি, AI উচ্চারণ কোচিং ও লাইভ স্পিকিং অনুশীলন করুন এবং প্রতিটি ধাপে ৭০% নম্বর পেয়ে পরীক্ষায় উত্তীর্ণ হয়ে অফিশিয়াল সার্টিফিকেট অর্জন করুন।',
    resumeLesson: 'চলমান পাঠ শুরু করুন',
    liveStudio: 'লাইভ স্পিকিং স্টুডিও',
    learnerProfile: 'শিক্ষার্থীর প্রোফাইল:',
    editName: 'নাম পরিবর্তন',
    save: 'সংরক্ষণ',
    passedGates: 'উত্তীর্ণ পরীক্ষা:',
    interfaceLangLabel: 'ভাষা:',
    heroPhotoCaptionEyebrow: 'সুশৃঙ্খল ইংরেজি শেখার পথ',
    heroPhotoCaptionTitle: 'বিগিনার থেকে অ্যাডভান্সড · ৭০% পাস নম্বর · ভেরিফায়েড সার্টিফিকেট',
    heroPhotoAlt: 'Create Your Future ইংরেজি স্টাডি হলে একসাথে পড়াশোনা করছে শিক্ষার্থীরা',
    trackerHeading: 'দৈনিক উন্নতি ও প্রগ্রেস ট্র্যাকার',
    trackerSub: 'প্রতিদিনের পড়াশোনার সময়, সম্পন্ন পাঠ, স্ট্রিক এবং অর্জিত XP এখানে দেখুন।',
    dailyGoal: 'দৈনিক লক্ষ্য:',
    minPerDay: (mins) => `${mins} মিনিট / দিন`,
    streakLabel: 'বর্তমান স্টাডি স্ট্রিক',
    daySingular: 'দিন',
    dayPlural: 'দিন',
    streakActiveHint: 'দৈনিক ধারাবাহিকতা বজায় আছে',
    streakIdleHint: 'আজ একটি পাঠ বা স্পিকিং সেশন সম্পন্ন করুন',
    xpLabel: 'মোট মাস্টারি XP',
    xpSub: 'পাঠ, স্পিকিং ও পরীক্ষা থেকে অর্জিত',
    lessonsDoneLabel: 'সম্পন্ন পাঠ',
    todayGoalLabel: 'আজকের পড়ার লক্ষ্য',
    minUnit: 'মিনিট',
    activityTitle: '৭ দিনের পড়াশোনার হিসাব',
    activitySub: 'গত এক সপ্তাহে প্রতিদিন কত মিনিট পড়েছেন এবং কত XP অর্জন করেছেন',
    targetPrefix: 'লক্ষ্য:',
    stagesHeading: 'আপনার ৪ ধাপের ইংরেজি ফ্লুয়েন্সি রোডম্যাপ',
    stagesSubPrefix: 'প্রতিটি ধাপের পাঠ শেষ করে পরবর্তী স্তর আনলক করতে গেট পরীক্ষায় কমপক্ষে',
    stagesSubSuffix: 'নম্বর অর্জন করুন।',
    viewCertificateBtn: 'অফিশিয়াল সার্টিফিকেট দেখুন',
    stageOf4: (order, cefr, count) => `ধাপ ${order}/৪ · ${cefr} · ${count}টি পাঠ`,
    lessonsCompletedRow: 'পাঠ সম্পন্ন হয়েছে',
    examPassed: (score) => `পরীক্ষায় উত্তীর্ণ (${score}%)`,
    gateBest: (best, pass) => `গেট পরীক্ষা: সর্বোচ্চ ${best}% (প্রয়োজন ${pass}%)`,
    gateRequired: (pass) => `গেট পরীক্ষা: ন্যূনতম ${pass}% প্রয়োজন`,
    lockedUntilPrior: 'আগের ধাপের পরীক্ষায় ৭০% পেলে আনলক হবে',
    exploreLessons: 'পাঠসমূহ দেখুন',
    preview: 'প্রিভিউ দেখুন',
    retakeExam: 'পুনরায় পরীক্ষা দিন',
    takeExam: 'পরীক্ষা দিন',
  },
  curriculum: {
    heading: 'সুগঠিত ইংরেজি পাঠ্যক্রম',
    subheading: '৪টি ধাপে মোট ৪০০টি ইন্টারেক্টিভ পাঠ — প্রতিটি ধাপে ১০০টি করে পাঠ।',
    stageLine: (order, cefr, total, done) =>
      `ধাপ ${order} · ${cefr} · ${total}টি পাঠ · ${done}/${total}`,
    completedSuffix: 'সম্পন্ন',
    takeLevelExam: (shortLabel, pass) => `${shortLabel} পরীক্ষা দিন (${pass}% পাস)`,
    passPriorToUnlock: (prevShortLabel, pass) =>
      `আনলক করতে ${prevShortLabel} পরীক্ষায় ${pass}% পান`,
    stageLockedTitle: 'ধাপটি লক করা আছে:',
    stageLockedBody: (curr, pass, prev) =>
      `আপনি নিচে সিলেবাস প্রিভিউ দেখতে পারবেন। ${prev} গেট পরীক্ষায় কমপক্ষে ${pass}% নম্বর পেলেই ${curr} ধাপের সব পাঠ আনলক হবে।`,
    searchPlaceholder: (shortLabel) => `${shortLabel} ধাপের ১০০টি পাঠের মধ্যে খুঁজুন...`,
    moduleLabel: 'মডিউল:',
    allModulesOption: 'সব ১০টি মডিউল (১০০টি পাঠ)',
    moduleOption: (idx, title) => `মডিউল ${idx}: ${title}`,
    noMatches: (query) => `"${query}" এর সাথে কোনো পাঠ মেলেনি।`,
    resetFilters: 'সার্চ ও ফিল্টার রিসেট করুন',
    moduleOf10: (idx, grammarTitle) => `মডিউল ${idx}/১০ · ${grammarTitle}`,
    moduleCompletedCount: (done, total) => `${done} / ${total} সম্পন্ন`,
    lessonNumberLabel: (num) => `পাঠ ${num}`,
    minLabel: (mins) => `${mins} মিনিট`,
    completedBadge: 'সম্পন্ন',
    reviewLesson: 'পাঠ রিভিউ করুন',
    startLesson: 'পাঠ শুরু করুন',
    locked: 'লক করা',
    translatingModules: (lang) => `মডিউল ও পাঠের শিরোনাম ${lang}-তে অনুবাদ করা হচ্ছে...`,
  },
  lesson: {
    backToCurriculum: (shortLabel) => `${shortLabel} পাঠ্যক্রমে ফিরে যান`,
    metaLine: (shortLabel, modIdx, modTitle, num, mins) =>
      `${shortLabel} · মডিউল ${modIdx}: ${modTitle} · পাঠ ${num}/১০০ · ${mins} মিনিট`,
    prev: 'আগের পাঠ',
    next: 'পরের পাঠ',
    tabs: {
      learn: '১. গ্রামার ও নিয়ম',
      vocabulary: '২. ভোকাবুলারি ও অডিও',
      practice: '৩. সংলাপ ও অনুশীলন',
      speak: '৪. AI উচ্চারণ যাচাই',
    },
    coreRuleLabel: 'মূল ইংরেজি নিয়ম',
    naturalModelSentence: 'সঠিক ও স্বাভাবিক উদাহরণ বাক্য',
    commonMistakeLabel: 'যে সাধারণ ভুল এড়িয়ে চলবেন',
    coachTipLabel: 'মনে রাখার সহজ কৌশল',
    listen: 'শুনুন',
    playing: 'চলছে...',
    nextToVocabulary: 'পরবর্তী: ভোকাবুলারি ও অডিও',
    vocabHeading: 'গুরুত্বপূর্ণ শব্দভান্ডার ও উচ্চারণ',
    vocabSub:
      'অডিও শুনে প্রতিটি শব্দের সিলেবল ও IPA উচ্চারণ লক্ষ্য করুন এবং উদাহরণ বাক্যটি জোরে পড়ুন।',
    nextToPractice: 'পরবর্তী: সংলাপ ও অনুশীলন',
    dialogueTitle: 'বাস্তব জীবনের ইংরেজি সংলাপ',
    dialogueSetting: 'প্রেক্ষাপট:',
    hearFullDialogue: 'পুরো সংলাপ শুনুন',
    understandingCheckTitle: 'ইন্টারেক্টিভ অনুশীলন যাচাই',
    accurateCount: (right, total) => `${right} / ${total} সঠিক`,
    correctPrefix: 'সঠিক উত্তর: ',
    explanationPrefix: 'ব্যাখ্যা: ',
    nextToSpeak: 'পরবর্তী: AI উচ্চারণ স্টুডিও',
    pronHeading: 'AI উচ্চারণ ও ফ্লুয়েন্সি যাচাই',
    pronSub:
      'প্রথমে সঠিক ইংরেজি অডিও শুনুন, তারপর নিচের বাক্যটি জোরে বলে রেকর্ড করুন — সাথে সাথে বাংলায় উচ্চারণ পরামর্শ ও স্কোর পাবেন।',
    targetSentenceLabel: 'অনুশীলনের বাক্য',
    focusSoundsLabel: 'গুরুত্বপূর্ণ ধ্বনি:',
    hearModelAudio: 'মডেল অডিও শুনুন',
    recordVoice: 'ভয়েস রেকর্ড করুন',
    stopAnalyze: 'থামুন ও যাচাই করুন',
    analyzingLabel: 'আপনার উচ্চারণ, জোর ও ফ্লুয়েন্সি বিশ্লেষণ করা হচ্ছে...',
    typedFallbackLabel: 'অথবা আপনি যা বলেছেন তা ইংরেজিতে লিখে AI কোচিং নিন:',
    typedFallbackPlaceholder: 'আপনি যা ইংরেজিতে বলেছেন তা লিখুন...',
    analyzeTextBtn: 'লেখা বিশ্লেষণ করুন',
    micUnavailable:
      'মাইক্রোফোন পাওয়া যায়নি। নিচের বক্সে ইংরেজি বাক্যটি লিখে তাৎক্ষণিক AI পরামর্শ নিতে পারেন।',
    overall: 'সামগ্রিক স্কোর',
    accuracy: 'সঠিকতা',
    fluency: 'সাবলীলতা',
    clarity: 'স্পষ্টতা',
    heardLabel: 'যা শোনা গেছে:',
    coachingTipsLabel: 'উচ্চারণ ও কোচিং পরামর্শ',
    completedFooter: 'পাঠটি সম্পন্ন হয়েছে! যেকোনো সময় রিভিউ করতে বা পরের পাঠে যেতে পারেন।',
    incompleteFooterPrefix: '৪টি ধাপ শেষ করে নিচের বাটনে ক্লিক করলে',
    incompleteFooterSuffix: 'আপনার দৈনিক লক্ষ্যে যোগ হবে।',
    relogReview: 'পুনরায় রিভিউ লগ করুন',
    completeLessonBtn: (xp) => `পাঠ সম্পন্ন করুন (+${xp} XP)`,
    nextLessonBtn: 'পরের পাঠে যান',
    dictPrompt: () => 'যেকোনো ইংরেজি শব্দে ক্লিক করুন অথবা এখানে লিখে বাংলা অর্থ জানুন',
    dictPlaceholder: 'যেমন: polite, greeting, sentence...',
    dictSearchBtn: 'বাংলা অর্থ দেখুন',
    dictMeaningPrefix: 'বাংলা অর্থ',
    translatingLesson: () => 'পাঠের নিয়ম, শব্দার্থ ও ব্যাখ্যা বাংলায় প্রস্তুত করা হচ্ছে...',
    translationPrefix: 'বাংলা অর্থ:',
    lookingUp: () => 'বাংলা অর্থ খোঁজা হচ্ছে...',
    closeMeaningLabel: 'অর্থ বন্ধ করুন',
  },
  exams: {
    allGateExams: 'সব গেট পরীক্ষা',
    passRequirement: (pass) => `পাস নম্বর: ${pass}%`,
    passedUnlocked: (nextShort) => `অভিনন্দন! ${nextShort} ধাপ আনলক হয়েছে`,
    passedFinal: 'চূড়ান্ত পরীক্ষায় উত্তীর্ণ — সার্টিফিকেট আনলক হয়েছে!',
    failedTitle: (pass) => `নম্বর ${pass}%-এর কম হয়েছে — আরও অনুশীলন করুন`,
    answeredSummary: (correct, total) => `আপনি ${total}টি প্রশ্নের মধ্যে ${correct}টির সঠিক উত্তর দিয়েছেন।`,
    finalScore: 'চূড়ান্ত স্কোর',
    passedTag: 'উত্তীর্ণ',
    needsPassTag: (pass) => `${pass}%+ প্রয়োজন`,
    startNextLessons: (nextShort) => `${nextShort} পাঠ শুরু করুন`,
    openCertificate: 'অফিশিয়াল CYF সার্টিফিকেট খুলুন',
    retakeExam: 'পুনরায় পরীক্ষা দিন',
    detailedReview: 'প্রতিটি প্রশ্নের বিস্তারিত পর্যালোচনা',
    questionCategory: (idx, cat) => `প্রশ্ন ${idx} · ${cat}`,
    correct: 'সঠিক',
    incorrect: 'ভুল',
    yourAnswer: 'আপনার উত্তর:',
    unanswered: 'উত্তর দেওয়া হয়নি',
    correctAnswer: 'সঠিক উত্তর:',
    exitExam: 'পরীক্ষা থেকে বের হন',
    questionOf: (curr, total) => `প্রশ্ন ${curr} / ${total}`,
    passMark: (pass) => `পাস নম্বর: ${pass}%`,
    sectionSelectOne: (cat) => `বিভাগ: ${cat} · সঠিক উত্তরটি বেছে নিন`,
    prevQuestion: 'আগের প্রশ্ন',
    nextQuestion: 'পরের প্রশ্ন',
    submitExam: (answered, total) => `পরীক্ষা জমা দিন (${answered}/${total} উত্তর দেওয়া হয়েছে)`,
    hubEyebrow: 'দক্ষতা মূল্যায়ন ও লেভেল গেট পরীক্ষা',
    hubTitle: 'CYF লেভেল গেট পরীক্ষাসমূহ',
    hubDescPrefix: 'পরবর্তী ইংরেজি ধাপে উঠতে প্রতিটি পরীক্ষায় কমপক্ষে',
    hubDescSuffix:
      'নম্বর পেতে হবে। চারটি ধাপের পরীক্ষায় উত্তীর্ণ হলে আপনার অফিসিয়াল Create Your Future সার্টিফিকেট আনলক হবে।',
    gateOf4: (order, cefr, pass) => `গেট ${order}/৪ · ${cefr} · ১২টি প্রশ্ন · ${pass}% পাস নম্বর`,
    testsAreas: (a, b) => `যাচাই করে: ${a} এবং ${b}।`,
    passedBest: (best) => `উত্তীর্ণ (সর্বোচ্চ: ${best}%)`,
    bestAttempt: (best, pass) => `সর্বোচ্চ প্রচেষ্টা: ${best}% (প্রয়োজন ${pass}%)`,
    readyToAttempt: 'পরীক্ষার জন্য প্রস্তুত',
    passPreviousGate: (pass) => `আনলক করতে আগের গেট পরীক্ষায় ${pass}% পান`,
    startExamBtn: (shortLabel) => `${shortLabel} পরীক্ষা শুরু করুন`,
    translatingExam: () => 'পরীক্ষার প্রশ্ন ও ব্যাখ্যা বাংলায় প্রস্তুত করা হচ্ছে...',
    tabGate: 'গেট পরীক্ষাসমূহ (৪)',
    tabPractice: '৪০০টি অনুশীলন পরীক্ষা',
    practiceHubTitle: '৪০০টি অনুশীলন পরীক্ষা · প্রতি লেভেলে ১০০টি',
    practiceHubSubtitle:
      'প্রতিটি ধাপের জন্য ১০০টি করে মোট ৪০০টি অনুশীলন পরীক্ষা দিন। ৭০%-এর কম পেলে পুনরায় চেষ্টা করার সময় প্রতিবার নতুন প্রশ্ন পাবেন।',
    retakeNewQuestions: 'নতুন প্রশ্নে পুনরায় পরীক্ষা দিন',
    attemptBadge: (attempt) => `প্রচেষ্টা #${attempt}`,
    newSetNotice: (attempt) =>
      `প্রচেষ্টা #${attempt} · আপনার জন্য নতুন প্রশ্নপত্র লোড করা হয়েছে।`,
    levelPracticeCount: (shortLabel, done, total) => `${shortLabel} · ${done}/${total} উত্তীর্ণ`,
    practiceExamCardMeta: (num, globalNum, count) =>
      `অনুশীলন পরীক্ষা #${num} · #${globalNum}/৪০০ · ${count}টি প্রশ্ন`,
    practiceSearchPlaceholder: 'এই লেভেলের ১০০টি অনুশীলন পরীক্ষা খুঁজুন...',
    startPracticeBtn: 'অনুশীলন শুরু করুন',
    allPracticeExamsBack: 'সব ৪০০টি অনুশীলন পরীক্ষা',
    practicePassedBadge: (score) => `উত্তীর্ণ ${score}%`,
    practiceRetryBadge: (score) => `সর্বোচ্চ ${score}% · পুনরায় দিন`,
  },
  speaking: {
    eyebrow: 'AI ভয়েস ও ফ্লুয়েন্সি স্টুডিও · লাইভ ইংরেজি কথোপকথন ও উচ্চারণ কোচিং',
    title: 'লাইভ স্পিকিং স্টুডিও',
    levelLabel: 'লেভেল:',
    modeConversation: 'লাইভ কথোপকথন',
    modePronunciation: 'উচ্চারণ কোচ',
    coachName: 'কোচ ক্লেয়ার',
    mentorSuffix: (shortLabel) => `${shortLabel} স্পিকিং মেন্টর`,
    coachTagline: 'লাইভ অডিও + বাংলায় গ্রামার ও শব্দ পরামর্শ',
    selectScenario: 'অনুশীলনের পরিস্থিতি বেছে নিন',
    liveCallTitle: 'রিয়েল-টাইম ভয়েস কল (লাইভ AI)',
    liveCallDesc: (shortLabel) =>
      `${shortLabel} ইংরেজি অনুযায়ী সরাসরি আপনার AI টিউটরের সাথে কম ল্যাটেন্সির ভয়েস কল অনুশীলন করুন।`,
    startLiveBtn: 'লাইভ ভয়েস সেশন শুরু করুন',
    connectingBtn: 'সংযুক্ত হচ্ছে...',
    endLiveBtn: 'লাইভ কল শেষ করুন',
    liveMicUnavailable:
      'এই ব্রাউজারে মাইক্রোফোন ব্যবহারের অনুমতি নেই। নিচের ধাপে-ধাপে AI স্পিকিং কোচে লিখে অনুশীলন করুন!',
    liveInterrupted: 'লাইভ ভয়েস সংযোগ বিচ্ছিন্ন হয়েছে। নিচের ধাপে-ধাপে কোচ ব্যবহার করতে পারেন।',
    youLabel: 'আপনি',
    coachLabel: 'কোচ ক্লেয়ার',
    interactiveRoleplay: (shortLabel) => `ইন্টারেক্টিভ রোলপ্লে · ${shortLabel}`,
    hearLastReply: 'শেষ উত্তর শুনুন',
    phrasingUpgrade: 'বাক্য উন্নতির পরামর্শ:',
    vocabularyBoost: 'শব্দভান্ডার টিপস:',
    replyPlaceholder: (shortLabel, sample) =>
      `${shortLabel} ইংরেজিতে উত্তর লিখুন (যেমন: "${sample}")`,
    coachingLoading: 'পরামর্শ তৈরি হচ্ছে...',
    sendTurn: 'উত্তর পাঠান',
    pronScorerTitle: 'AI উচ্চারণ ও ধ্বনি মূল্যায়ন',
    pronScorerDesc:
      'যেকোনো ইংরেজি বাক্য জোরে অনুশীলন করুন এবং শব্দ-ভিত্তিক উচ্চারণ স্কোর ও বাংলায় কোচিং পরামর্শ পান।',
    targetPracticeLabel: 'অনুশীলনের ইংরেজি বাক্য',
    hearNativeModel: 'সঠিক অডিও শুনুন',
    recordPronBtn: 'উচ্চারণ রেকর্ড করুন',
    stopScoreBtn: 'থামুন ও স্কোর দেখুন',
    evaluatingSpeech: 'আপনার উচ্চারণ ও স্বরভঙ্গি যাচাই করা হচ্ছে...',
    typedPronLabel: 'অথবা আপনি যা বলেছেন তা নিচে লিখে তাৎক্ষণিক স্কোর ও পরামর্শ পান:',
    typedPronPlaceholder: 'আপনার ইংরেজি উত্তর লিখুন...',
    evaluateDeliveryBtn: 'উচ্চারণ মূল্যায়ন করুন',
    wordBreakdownLabel: 'শব্দ-ভিত্তিক বিশ্লেষণ',
    statusClear: 'স্পষ্ট',
    statusRefine: 'আরও ভালো করুন',
    statusMissed: 'বাদ পড়েছে',
    actionableTipsLabel: 'কার্যকর উচ্চারণ পরামর্শ',
    micUnavailablePron:
      'মাইক্রোফোন পাওয়া যায়নি। নিচে আপনার বলা বাক্যটি লিখে বিস্তারিত AI কোচিং নিন।',
  },
  certificate: {
    lockedEyebrow: 'অফিশিয়াল সনদ · Create Your Future (CYF)',
    lockedTitle: 'প্রফেশনাল ইংরেজি দক্ষতার সার্টিফিকেট',
    lockedDescPrefix:
      'চারটি ধাপের (বিগিনার, ইন্টারমিডিয়েট, এক্সপার্ট ও অ্যাডভান্সড) গেট পরীক্ষায় কমপক্ষে',
    lockedDescSuffix: 'নম্বর পেয়ে উত্তীর্ণ হলে আপনার ব্যক্তিগত CYF সার্টিফিকেট স্বয়ংক্রিয়ভাবে আনলক হবে।',
    milestonesHeading: (passedCount) => `প্রয়োজনীয় পরীক্ষার ধাপ (${passedCount}/৪ সম্পন্ন)`,
    recipientLabel: (name) => `প্রাপকের নাম: ${name}`,
    stagePrefix: (order, title) => `ধাপ ${order}: ${title}`,
    passedWith: (score) => `${score}% নম্বর পেয়ে উত্তীর্ণ`,
    bestScoreRequires: (score, pass) => `সর্বোচ্চ স্কোর ${score}% — পাস করতে ${pass}%+ প্রয়োজন`,
    availableRequires: (pass) => `এখনই দেওয়া যাবে — পাস নম্বর ${pass}%+`,
    lockedPriorGate: 'আগের গেট পরীক্ষায় উত্তীর্ণ হলে আনলক হবে',
    takeExamBtn: (shortLabel) => `${shortLabel} পরীক্ষা দিন`,
    readyEyebrow: 'সব ৪টি গেট পরীক্ষা সম্পন্ন · ভেরিফায়েড সার্টিফিকেট প্রস্তুত',
    readyTitle: 'অফিশিয়াল CYF সার্টিফিকেট',
    updateBtn: 'আপডেট',
    updateRecipientName: 'প্রাপকের নাম পরিবর্তন',
    printPdf: 'প্রিন্ট / PDF',
    downloadPng: 'PNG ডাউনলোড',
  },
  settings: {
    title: 'একাডেমি সেটিংস',
    subtitle: 'দেশ ও মাতৃভাষা পরিবর্তন করুন, প্রোফাইল আপডেট করুন অথবা আপনার সব পরীক্ষার রেজাল্ট কার্ড দেখুন।',
    close: 'সেটিংস বন্ধ করুন',
    tabGeneral: 'সেটিংস',
    tabResultCards: 'পরীক্ষার রেজাল্ট কার্ড',
    resultCardsSectionTitle: 'সব পরীক্ষার রেজাল্ট কার্ড',
    resultCardsSectionDesc: 'গেট পরীক্ষা ও অনুশীলন পরীক্ষায় অর্জিত প্রতিটি রেজাল্ট কার্ড ও বিস্তারিত স্কোর এখানে সংরক্ষিত থাকে।',
    resultCardsCountBadge: (count) => `${count}টি রেজাল্ট কার্ড`,
    viewAllResultCardsBtn: 'সব রেজাল্ট কার্ড দেখুন',
    resultCardsEmptyTitle: 'এখনো কোনো পরীক্ষার রেজাল্ট কার্ড নেই',
    resultCardsEmptyDesc: 'গেট পরীক্ষা বা অনুশীলন পরীক্ষা সম্পন্ন করলে আপনার অফিশিয়াল CYF রেজাল্ট কার্ড এখানে দেখা যাবে।',
    goToExamsBtn: 'পরীক্ষায় যান',
    filterAllResults: 'সব ফলাফল',
    filterGateResults: 'গেট পরীক্ষা',
    filterPracticeResults: 'অনুশীলন পরীক্ষা',
    filterPassedResults: 'উত্তীর্ণ (৭০%+)',
    statTotalCards: 'মোট রেজাল্ট কার্ড',
    statPassedCards: 'উত্তীর্ণ (৭০%+)',
    statAverageScore: 'গড় স্কোর',
    gateExamBadge: 'গেট পরীক্ষা',
    practiceExamBadge: 'অনুশীলন পরীক্ষা',
    scoreQuestionsSummary: (correct, total) => `${total}টির মধ্যে ${correct}টি সঠিক`,
    downloadCardBtn: 'কার্ড ডাউনলোড (PNG)',
    languageSectionTitle: 'দেশ ও মাতৃভাষা',
    languageSectionDesc: 'সম্পূর্ণ প্ল্যাটফর্ম অনুবাদ করতে ১৯৫টি দেশের যেকোনো ভাষা বেছে নিন।',
    currentLanguageLabel: 'বর্তমান ভাষা:',
    changeLanguageBtn: 'দেশ ও ভাষা পরিবর্তন করুন (১৯৫টি দেশ)',
    profileSectionTitle: 'শিক্ষার্থীর প্রোফাইল ও দৈনিক লক্ষ্য',
    learnerNameLabel: 'শিক্ষার্থীর নাম',
    dailyGoalLabel: 'দৈনিক পড়ার লক্ষ্য',
    saveProfileBtn: 'পরিবর্তন সেভ করুন',
    savedNotice: 'সেভ হয়েছে',
    resetSectionTitle: 'নতুন প্রিভিউ শুরু করুন',
    resetSectionDesc: 'এই ডিভাইসে সেভ করা প্রগ্রেস মুছে একদম শুরু থেকে ভাষা নির্বাচন স্ক্রিন চালু করুন।',
    resetBtn: 'রিসেট করে নতুন করে শুরু করুন',
    confirmResetPrompt: 'এতে আপনার ডিভাইসের XP, সম্পন্ন পাঠ ও পরীক্ষার ফলাফল মুছে যাবে। নিশ্চিত?',
    confirmResetBtn: 'হ্যাঁ, রিসেট করুন',
    cancelResetBtn: 'বাতিল করুন',
  },
  errors: {
    highDemand: 'AI টিউটর এখন সাময়িকভাবে খুব ব্যস্ত। অনুগ্রহ করে কয়েক সেকেন্ড পর "আবার চেষ্টা করুন" বাটনে ক্লিক করুন।',
    rateLimited: 'ফ্রি AI কোটা সাময়িকভাবে পূর্ণ হয়েছে। একটু অপেক্ষা করে আবার চেষ্টা করুন।',
    networkError: 'ইন্টারনেট সংযোগে সাময়িক সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।',
    pronunciationFailed: 'এই মুহূর্তে উচ্চারণ মূল্যায়ন করা যায়নি। আবার চেষ্টা করুন।',
    speakingFailed: 'এই মুহূর্তে AI স্পিকিং কোচের সাথে সংযোগ করা যায়নি। আবার চেষ্টা করুন।',
    translationFailed: () => 'এই মুহূর্তে বাংলা অর্থ আনা সম্ভব হয়নি। আবার চেষ্টা করুন।',
    retryBtn: 'আবার চেষ্টা করুন',
  },
  languageGate: {
    eyebrow: (totalCountries) =>
      `Create Your Future (CYF) · বিশ্বব্যাপী দেশ ও ভাষা নির্বাচন (${totalCountries}টি দেশ)`,
    title: 'আপনার দেশ ও মাতৃভাষা বেছে নিন',
    subtitle:
      'সম্পূর্ণ প্ল্যাটফর্ম—মেনু, পাঠ, শব্দের অর্থ এবং AI স্পিকিং পরামর্শ—আপনার ভাষায় দেখতে দেশ ও ভাষা নির্বাচন করুন। আপনার অগ্রগতি এই ডিভাইসে স্বয়ংক্রিয়ভাবে সংরক্ষিত থাকবে।',
    quickStart: 'দ্রুত শুরু করুন',
    searchPlaceholder:
      'যেকোনো দেশ বা ভাষা খুঁজুন (যেমন: Bangladesh, Bengali, Japan, Arabic)...',
    countriesCount: (shown, total) => `${shown} / ${total}টি দেশ`,
    noMatches: (query) => `"${query}" এর সাথে কোনো দেশ বা ভাষা মেলেনি।`,
    close: 'ভাষা নির্বাচন বন্ধ করুন',
  },
  vocabulary: {
    eyebrow: 'CYF সম্পূর্ণ শব্দভান্ডার · ৪০০টি পাঠ · IPA ও বাংলা অর্থ',
    title: 'ইন্টারেক্টিভ ভোকাবুলারি স্টুডিও',
    subtitle:
      'বিগিনার থেকে অ্যাডভান্সড প্রফেশনাল পর্যন্ত প্রতিটি ইংরেজি শব্দ খুঁজুন, উচ্চারণ শুনুন, ফ্ল্যাশকার্ডে অনুশীলন করুন এবং শব্দ-কুইজ দিন।',
    tabBrowse: 'শব্দভান্ডার',
    tabFlashcards: 'ফ্ল্যাশকার্ড',
    tabQuiz: 'শব্দ কুইজ',
    allLevels: 'সব লেভেল',
    searchPlaceholder: 'ইংরেজি শব্দ, অর্থ, উদাহরণ বা পাঠ খুঁজুন...',
    allModules: 'সব ১০টি মডিউল',
    allPos: 'সব পদ (Part of Speech)',
    statusAll: 'সব শব্দ',
    statusToStudy: 'শেখার বাকি',
    statusMastered: 'আয়ত্ত করা',
    totalWordsLabel: 'মোট শব্দ',
    masteredCountLabel: 'আয়ত্ত হয়েছে',
    completionRateLabel: 'শব্দভান্ডার অগ্রগতি',
    listenWord: 'শব্দ শুনুন',
    listenExample: 'উদাহরণ শুনুন',
    markMastered: 'আয়ত্ত চিহ্নিত করুন',
    masteredBadge: 'আয়ত্ত হয়েছে',
    openLesson: 'পাঠে যান',
    lookUpMeaning: 'অর্থ দেখুন',
    cardProgress: (curr, total) => `কার্ড ${curr} / ${total}`,
    flipShowMeaning: 'অর্থ ও উদাহরণ দেখুন',
    flipHideMeaning: 'অর্থ লুকান',
    prevCard: 'আগের কার্ড',
    nextCard: 'পরের কার্ড',
    shuffleDeck: 'কার্ড এলোমেলো করুন',
    deckEmpty: 'এই ফিল্টারে কোনো ভোকাবুলারি কার্ড পাওয়া যায়নি।',
    quizTitle: 'ভোকাবুলারি দক্ষতা কুইজ',
    quizSubtitle: 'প্রতিটি ইংরেজি শব্দের সঠিক অর্থ বেছে নিন। সঠিক উত্তর দিলে শব্দটি আয়ত্ত হিসেবে যুক্ত হবে।',
    quizStartNew: 'নতুন ১০ শব্দের কুইজ',
    quizQuestionOf: (curr, total) => `শব্দ ${curr} / ${total}`,
    quizScoreSummary: (right, total, pct) => `স্কোর: ${right} / ${total} (${pct}%)`,
    quizSubmit: (answered, total) => `কুইজ জমা দিন (${answered}/${total})`,
    quizRetake: 'নতুন শব্দ দিয়ে চেষ্টা করুন',
    noMatches: (query) => `"${query}" এর সাথে কোনো শব্দ মেলেনি।`,
    resetFilters: 'ফিল্টার রিসেট করুন',
  },
  levels: {
    beginner: {
      title: 'বিগিনার ফাউন্ডেশন (Beginner)',
      shortLabel: 'বিগিনার',
      subtitle: '১০০টি পাঠ · দৈনন্দিন গ্রামার, মূল ভোকাবুলারি ও স্পষ্ট উচ্চারণ',
      description:
        'শূন্য থেকে মজবুত ইংরেজি ভিত্তি গড়ুন: বাক্য গঠন, বর্তমান ও অতীত কাল, দৈনন্দিন প্রয়োজনীয় শব্দভান্ডার, সঠিক উচ্চারণ অভ্যাস এবং বাস্তব কথোপকথন।',
      examTitle: 'বিগিনার গেট পরীক্ষা (Beginner Gate Exam)',
      focusAreas: [
        'বাক্য গঠন (SVO) এবং "To Be" ব্যবহারের দক্ষতা',
        'Present Simple, Continuous ও Past Simple কাল',
        '১,০০০+ দৈনন্দিন ইংরেজি শব্দ ও IPA উচ্চারণ',
        'ভদ্র অনুরোধ, দৈনন্দিন কাজ ও ভ্রমণের ইংরেজি',
      ],
    },
    intermediate: {
      title: 'ইন্টারমিডিয়েট ফ্লুয়েন্সি (Intermediate)',
      shortLabel: 'ইন্টারমিডিয়েট',
      subtitle: '১০০টি কঠিন পাঠ · জটিল কাল, ফ্রেজাল ভার্ব ও কর্মক্ষেত্রের সংলাপ',
      description:
        'আগের ধাপ থেকে আরও কঠিন ও বাস্তব ইংরেজিতে এগিয়ে যান। Present Perfect বনাম Past Simple, শর্তবাচক বাক্য, মডাল, প্যাসিভ ভয়েস, ফ্রেজাল ভার্ব এবং অফিসের ইংরেজি আয়ত্ত করুন।',
      examTitle: 'ইন্টারমিডিয়েট গেট পরীক্ষা (Intermediate Gate Exam)',
      focusAreas: [
        'Present Perfect, Past Continuous ও গল্প বলার কাল',
        'First ও Second Conditional, Modal এবং Passive Voice',
        'প্রয়োজনীয় Phrasal Verbs ও বাগধারা (Idioms)',
        'অফিস মিটিং, ইন্টারভিউ ও মতামত প্রকাশ',
      ],
    },
    expert: {
      title: 'এক্সপার্ট মাস্টারি (Expert)',
      shortLabel: 'এক্সপার্ট',
      subtitle: '১০০টি পাঠ · অ্যাডভান্সড ভোকাবুলারি ও জটিল গ্রামার কাঠামো',
      description:
        'উচ্চতর ইংরেজি দক্ষতা অর্জন করুন: Mixed Conditionals, Negative Inversion, Cleft Sentences, Subjunctive Mood, একাডেমিক শব্দভান্ডার এবং যুক্তিপূর্ণ উপস্থাপনা।',
      examTitle: 'এক্সপার্ট গেট পরীক্ষা (Expert Gate Exam)',
      focusAreas: [
        'Inversion, Cleft Sentences ও Participle Clauses',
        'Third ও Mixed Conditionals এবং Subjunctive ব্যবহার',
        'উচ্চ-মানের একাডেমিক ও বিশ্লেষণাত্মক শব্দভান্ডার',
        'পরিমিত যুক্তি, সমালোচনা ও প্রভাবশালী বক্তব্য',
      ],
    },
    advanced: {
      title: 'অ্যাডভান্সড প্রফেশনাল (Advanced)',
      shortLabel: 'অ্যাডভান্সড',
      subtitle: '১০০টি চূড়ান্ত পাঠ · এক্সিকিউটিভ কমিউনিকেশন ও সম্পূর্ণ পেশাদার দক্ষতা',
      description:
        'প্রফেশনাল ইংরেজি যাত্রা সম্পূর্ণ করুন: বোর্ডরুম ব্রিফিং, কূটনৈতিক আলোচনা, চুক্তিগত স্পষ্টতা, সম্পাদকীয় লেখনি এবং লাইভ এক্সিকিউটিভ স্পিকিংয়ে পূর্ণ দক্ষতা অর্জন করুন।',
      examTitle: 'চূড়ান্ত প্রফেশনাল মাস্টারি পরীক্ষা (Final Mastery Exam)',
      focusAreas: [
        'এক্সিকিউটিভ ব্রিফিং ও কৌশলগত আলোচনা (Negotiation)',
        'চুক্তি, নীতিমালা ও টেকনিক্যাল ইংরেজি উপস্থাপন',
        'আন্তর্জাতিক নেতৃত্ব ও মিডিয়া কমিউনিকেশন',
        'সাবলীল উচ্চারণ ও চূড়ান্ত অফিশিয়াল সার্টিফিকেট',
      ],
    },
  },
  scenarioTitles: {
    beginner: [
      'সকালের কফি ও নিজের পরিচয় দেওয়া (Morning Introduction)',
      'রেস্তোরাঁয় খাবার অর্ডার ও ভদ্র অনুরোধ (Ordering Lunch)',
    ],
    intermediate: [
      'চাকরির ইন্টারভিউ: পূর্বের প্রজেক্ট নিয়ে আলোচনা',
      'ক্লায়েন্ট মিটিংয়ের সময় পরিবর্তন (Rescheduling)',
    ],
    expert: [
      'একাডেমিক বিশ্লেষণ ও ভারসাম্যপূর্ণ বিতর্ক',
      'কারণ বিশ্লেষণ ও কৌশলগত আলোচনা (Root-Cause)',
    ],
    advanced: [
      'বোর্ডরুমে এক্সিকিউটিভ ব্রিফিং (Executive Briefing)',
      'চাপের মুখে প্রেস প্রশ্নোত্তর (Press Q&A)',
    ],
  },
};

export function getUiStrings(lang: AppLanguage): UiStrings {
  return lang === 'bn' ? BN_STRINGS : EN_STRINGS;
}
