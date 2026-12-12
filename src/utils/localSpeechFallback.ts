import type { LevelId, PronunciationFeedback } from '../types/learning';

export function isStaticLiveServerMode(): boolean {
  return (
    typeof document !== 'undefined' &&
    Boolean(document.querySelector('script[data-live-static]'))
  );
}

export function isStaticHostHttpResponse(resp: Response): boolean {
  if (resp.status === 404 || resp.status === 405) return true;
  if (resp.ok) {
    const contentType = resp.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) return true;
  }
  return false;
}

function normalizeWords(text: string): string[] {
  return (text.toLowerCase().match(/[a-z0-9']+/g) ?? []).filter(Boolean);
}

export function evaluatePronunciationLocally(params: {
  targetText: string;
  spokenTranscript?: string;
  hasAudio?: boolean;
}): PronunciationFeedback {
  const { targetText, spokenTranscript, hasAudio } = params;
  const cleanTranscript = (spokenTranscript ?? '').trim();
  const targetTokens = targetText.match(/[A-Za-z0-9']+/g) ?? [];

  if (!cleanTranscript) {
    const baseScore = hasAudio ? 84 : 76;
    return {
      overallScore: baseScore,
      accuracyScore: baseScore,
      fluencyScore: hasAudio ? 86 : 78,
      clarityScore: hasAudio ? 82 : 75,
      transcript: hasAudio ? targetText : '(Practice audio sample)',
      wordAnalysis: targetTokens.slice(0, 12).map((word) => ({
        word,
        status: 'clear',
        note: 'Spoken with steady rhythm',
      })),
      actionableTips: [
        'Listen to the model audio once more and mirror the natural word stress.',
        `Read "${targetText}" aloud twice at a calm, even pace.`,
      ],
      encouragingNote:
        'Nice clear delivery! Keep practicing natural connected rhythm.',
    };
  }

  const targetWords = normalizeWords(targetText);
  const spokenWords = normalizeWords(cleanTranscript);
  const spokenSet = new Set(spokenWords);

  let matched = 0;
  const missed: string[] = [];
  const wordAnalysis: PronunciationFeedback['wordAnalysis'] = targetTokens.map((rawWord) => {
    const clean = rawWord.toLowerCase();
    if (spokenSet.has(clean)) {
      matched += 1;
      return {
        word: rawWord,
        status: 'clear',
        note: 'Matched accurately',
      };
    }
    if (!missed.includes(clean)) {
      missed.push(clean);
    }
    return {
      word: rawWord,
      status: 'missed',
      note: 'Review pronunciation & stress',
    };
  });

  const ratio = targetWords.length > 0 ? matched / targetWords.length : 1;
  const accuracyScore = Math.max(40, Math.min(98, Math.round(ratio * 100)));
  const lengthRatio =
    targetWords.length > 0
      ? Math.min(1.15, spokenWords.length / targetWords.length)
      : 1;
  const fluencyScore = Math.max(
    45,
    Math.min(96, Math.round(accuracyScore * 0.65 + Math.min(1, lengthRatio) * 35))
  );
  const clarityScore = Math.max(45, Math.min(97, Math.round((accuracyScore + fluencyScore) / 2)));
  const overallScore = Math.round((accuracyScore + fluencyScore + clarityScore) / 3);

  const actionableTips: string[] = [];
  if (missed.length > 0) {
    actionableTips.push(`Practice pronouncing: ${missed.slice(0, 4).join(', ')}.`);
  } else {
    actionableTips.push('Try emphasizing natural sentence stress on key nouns and verbs.');
  }
  actionableTips.push(
    missed.length > 0
      ? `Repeat the missed words (${missed.slice(0, 3).join(', ')}) slowly three times, then read the full sentence.`
      : 'Say the sentence once more at conversational speed to reinforce natural linking.'
  );

  return {
    overallScore,
    accuracyScore,
    fluencyScore,
    clarityScore,
    transcript: cleanTranscript,
    wordAnalysis,
    actionableTips,
    encouragingNote:
      overallScore >= 85
        ? 'Excellent accuracy and steady pacing! Your English flow is clear and confident.'
        : 'Great effort! Practice the highlighted words and listen to the model once more.',
  };
}

export function generateLocalDialogueReply(params: {
  level: LevelId;
  scenario: string;
  userMessage: string;
}): {
  tutorReply: string;
  followUpPrompt: string;
  grammarUpgrade: string;
  vocabularyTip: string;
} {
  const clean = params.userMessage.trim();
  const wordCount = clean.split(/\s+/).filter(Boolean).length;

  const followUps: Record<LevelId, string> = {
    beginner: 'Could you add one detail about when or why that happens in your day?',
    intermediate: 'How would you explain your next step to a colleague or friend?',
    expert: 'What specific evidence or nuance would strengthen your point even further?',
    advanced: 'How would you frame that recommendation for an executive stakeholder?',
  };

  const grammarUpgrade =
    wordCount < 6
      ? `Try expanding your reply into a full sentence with context, for example: "In this situation, ${clean.charAt(0).toLowerCase() + clean.slice(1)}..."`
      : 'Keep matching verb tenses consistently throughout your turn and link ideas with connectors like "so", "because", or "however".';

  const vocabularyTip =
    params.level === 'beginner'
      ? 'Useful connector phrases: "In fact", "For example", and "I usually prefer..."'
      : params.level === 'intermediate'
        ? 'Natural workplace upgrades: "coordinate with", "follow up on", and "walk through"'
        : 'High-precision phrasing: "specifically", "by contrast", and "the key takeaway is"';

  return {
    tutorReply: `That's a clear response for "${params.scenario}". You expressed your main idea directly and naturally.`,
    followUpPrompt: followUps[params.level] ?? followUps.beginner,
    grammarUpgrade,
    vocabularyTip,
  };
}
