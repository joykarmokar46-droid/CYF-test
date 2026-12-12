import type { LevelId, LevelMeta } from '../types/learning';

export const LEVELS_META: Record<LevelId, LevelMeta> = {
  beginner: {
    id: 'beginner',
    order: 1,
    title: 'Beginner Foundations',
    shortLabel: 'Beginner',
    cefrBand: 'A1 — A2',
    subtitle: '100 Lessons · Everyday Grammar, Core Vocabulary & Clear Pronunciation',
    description:
      'Build rock-solid English fundamentals from scratch: sentence order, present and past tenses, core everyday vocabulary, clear phonetic habits, and practical conversations.',
    lessonCount: 100,
    imagePath: './src/assets/images/level_beginner_emblem_1796665176084.jpg',
    accentColor: '#1D4ED8',
    examTitle: 'Beginner Gate Examination',
    passThreshold: 70,
    focusAreas: [
      'Core sentence structure (SVO) & "To Be" Mastery',
      'Present Simple, Continuous & Past Simple',
      '1,000+ high-frequency everyday words & IPA sounds',
      'Polite requests, daily routines & travel essentials',
    ],
  },
  intermediate: {
    id: 'intermediate',
    order: 2,
    title: 'Intermediate Fluency',
    shortLabel: 'Intermediate',
    cefrBand: 'B1 — B2',
    subtitle: '100 Harder Lessons · Complex Tenses, Phrasal Verbs & Workplace Dialogue',
    description:
      'Step up to natural, spontaneous English. Master Present Perfect vs. Past Simple, conditionals, modals, passive voice, phrasal verbs, and confident workplace communication.',
    lessonCount: 100,
    imagePath: './src/assets/images/level_intermediate_emblem_1796665176612.jpg',
    accentColor: '#0369A1',
    examTitle: 'Intermediate Gate Examination',
    passThreshold: 70,
    focusAreas: [
      'Present Perfect, Past Continuous & Narrative Tenses',
      'First & Second Conditionals, Modals & Passive Voice',
      'Essential Phrasal Verbs & Idiomatic Expressions',
      'Meetings, interviews, opinions & structured storytelling',
    ],
  },
  expert: {
    id: 'expert',
    order: 3,
    title: 'Expert Mastery',
    shortLabel: 'Expert',
    cefrBand: 'C1',
    subtitle: '100 Lessons · Advanced Vocabulary & Complex Grammar Structures',
    description:
      'Command precision English with mixed conditionals, negative inversion, cleft sentences, subjunctive mood, academic collocations, and persuasive argumentation.',
    lessonCount: 100,
    imagePath: './src/assets/images/level_expert_emblem_1796665176771.jpg',
    accentColor: '#4338CA',
    examTitle: 'Expert Gate Examination',
    passThreshold: 70,
    focusAreas: [
      'Inversion, Cleft Sentences & Participle Clauses',
      'Third & Mixed Conditionals, Subjunctive Register',
      'High-precision academic & analytical lexicon',
      'Nuanced hedging, critique & rhetorical persuasion',
    ],
  },
  advanced: {
    id: 'advanced',
    order: 4,
    title: 'Advanced Professional',
    shortLabel: 'Advanced',
    cefrBand: 'C2 Mastery',
    subtitle: '100 Final Lessons · Executive Communication & Complete Professional Fluency',
    description:
      'Complete your CYF journey to achieve true professional English fluency: boardroom briefings, diplomatic negotiation, legal clarity, editorial style, and live executive speaking.',
    lessonCount: 100,
    imagePath: './src/assets/images/level_advanced_emblem_1796665176628.jpg',
    accentColor: '#0F766E',
    examTitle: 'Final Professional Mastery Exam',
    passThreshold: 70,
    focusAreas: [
      'Executive Rhetoric, Briefings & Strategic Negotiation',
      'Contractual Precision, Technical & Policy Synthesis',
      'Cross-Cultural Leadership & Media Spokespersonship',
      'Native-caliber cadence, nuance & final certification',
    ],
  },
};

export const LEVEL_LIST: LevelMeta[] = [
  LEVELS_META.beginner,
  LEVELS_META.intermediate,
  LEVELS_META.expert,
  LEVELS_META.advanced,
];
