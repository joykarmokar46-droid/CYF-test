import type { LevelId } from '../types/learning';
import { PASS_THRESHOLD } from './progression';

export interface ScriptWordToken {
  index: number;
  raw: string;
  normalized: string;
  paragraphIndex: number;
}

export interface SpeakingTestWordReview {
  index: number;
  raw: string;
  spoken: boolean;
  paragraphIndex: number;
}

export interface SpeakingTestEvaluation {
  testId: string;
  levelId: LevelId;
  testNumber: number;
  globalNumber: number;
  title: string;
  totalWords: number;
  matchedWords: number;
  missedWords: number;
  accuracyPercent: number;
  wpm: number;
  durationSeconds: number;
  passed: boolean;
  attemptedAt: string;
  wordReviews: SpeakingTestWordReview[];
}

const HOMOPHONE_GROUPS: string[][] = [
  ['to', 'too', 'two'],
  ['for', 'four', 'fore'],
  ['there', 'their', 'theyre'],
  ['its', 'it'],
  ['your', 'youre'],
  ['here', 'hear'],
  ['no', 'know'],
  ['one', 'won'],
  ['see', 'sea'],
  ['write', 'right'],
  ['be', 'bee'],
  ['by', 'buy', 'bye'],
  ['meet', 'meat'],
  ['week', 'weak'],
  ['wait', 'weight'],
  ['way', 'weigh'],
  ['new', 'knew'],
  ['our', 'hour'],
  ['are', 'r'],
  ['you', 'u'],
  ['through', 'threw'],
  ['read', 'red'],
  ['lead', 'led'],
  ['wear', 'where'],
  ['break', 'brake'],
  ['piece', 'peace'],
  ['plain', 'plane'],
  ['whole', 'hole'],
  ['sun', 'son'],
  ['sent', 'cent', 'scent'],
  ['wood', 'would'],
  ['won', 'one'],
  ['eight', 'ate'],
  ['percent', 'percentage'],
];

const HOMOPHONE_CANONICAL = new Map<string, string>();
for (const group of HOMOPHONE_GROUPS) {
  const root = group[0];
  for (const w of group) {
    HOMOPHONE_CANONICAL.set(w, root);
  }
}

export function normalizeSpokenToken(word: string): string {
  const cleaned = word
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[\u2018\u2019']/g, '')
    .replace(/[^a-z0-9]/g, '');
  return cleaned;
}

export function tokenizeScriptWords(script: string): ScriptWordToken[] {
  const paragraphs = script
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  const tokens: ScriptWordToken[] = [];
  let index = 0;

  paragraphs.forEach((paragraph, paragraphIndex) => {
    const rawWords = paragraph.split(/\s+/).filter(Boolean);
    for (const raw of rawWords) {
      tokens.push({
        index,
        raw,
        normalized: normalizeSpokenToken(raw),
        paragraphIndex,
      });
      index += 1;
    }
  });

  return tokens;
}

export function tokenizeSpokenTranscript(transcript: string): string[] {
  return transcript
    .split(/\s+/)
    .map((w) => normalizeSpokenToken(w))
    .filter(Boolean);
}

function editDistanceAtMostOne(a: string, b: string): boolean {
  if (a === b) return true;
  if (Math.abs(a.length - b.length) > 1) return false;
  if (a.length < 4 || b.length < 4) return false;

  let i = 0;
  let j = 0;
  let edits = 0;

  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      i += 1;
      j += 1;
    } else {
      edits += 1;
      if (edits > 1) return false;
      if (a.length > b.length) {
        i += 1;
      } else if (b.length > a.length) {
        j += 1;
      } else {
        i += 1;
        j += 1;
      }
    }
  }
  if (i < a.length || j < b.length) edits += 1;
  return edits <= 1;
}

export function wordsMatchLoosely(spoken: string, expected: string): boolean {
  if (!spoken || !expected) return false;
  if (spoken === expected) return true;

  const spokenCanon = HOMOPHONE_CANONICAL.get(spoken);
  const expectedCanon = HOMOPHONE_CANONICAL.get(expected);
  if (spokenCanon && expectedCanon && spokenCanon === expectedCanon) {
    return true;
  }

  // Handle common plural / past tense STT drops on longer words
  if (expected.length >= 4 && spoken.length >= 4) {
    if (`${spoken}s` === expected || `${expected}s` === spoken) return true;
    if (`${spoken}ed` === expected || `${expected}ed` === spoken) return true;
    if (editDistanceAtMostOne(spoken, expected)) return true;
  }

  return false;
}

export interface MatchTranscriptResult {
  matchedIndices: Set<number>;
  cursorIndex: number;
  newlyMatchedIndices: number[];
}

/**
 * Progressively matches spoken words from live speech or typed transcript against
 * the 200-word script, turning matched words green while preserving previously matched words.
 */
export function matchSpokenTranscriptToScript(
  scriptTokens: ScriptWordToken[],
  spokenInput: string,
  existingMatched: Set<number> = new Set(),
  currentCursor: number = 0
): MatchTranscriptResult {
  const nextMatched = new Set(existingMatched);
  const newlyMatchedIndices: number[] = [];
  const spokenWords = tokenizeSpokenTranscript(spokenInput);

  if (spokenWords.length === 0 || scriptTokens.length === 0) {
    return {
      matchedIndices: nextMatched,
      cursorIndex: currentCursor,
      newlyMatchedIndices,
    };
  }

  let cursor = Math.max(0, Math.min(currentCursor, scriptTokens.length));

  // If speaker re-started or sent a cumulative transcript beginning earlier than cursor, realign cleanly
  if (cursor > 4 && spokenWords.length >= 3) {
    const nearCursorMatch = (() => {
      const start = Math.max(0, cursor - 2);
      const end = Math.min(scriptTokens.length - 1, cursor + 6);
      for (let idx = start; idx < end; idx += 1) {
        if (
          wordsMatchLoosely(spokenWords[0], scriptTokens[idx].normalized) &&
          wordsMatchLoosely(spokenWords[1], scriptTokens[idx + 1].normalized)
        ) {
          return true;
        }
      }
      return false;
    })();

    if (!nearCursorMatch) {
      for (let idx = 0; idx < cursor - 2 && idx < scriptTokens.length - 2; idx += 1) {
        if (
          wordsMatchLoosely(spokenWords[0], scriptTokens[idx].normalized) &&
          wordsMatchLoosely(spokenWords[1], scriptTokens[idx + 1].normalized) &&
          wordsMatchLoosely(spokenWords[2], scriptTokens[idx + 2].normalized)
        ) {
          cursor = idx;
          break;
        }
      }
    }
  }

  // Advance cursor past any already-matched contiguous prefix ONLY when not replaying from cursor 0
  if (cursor === currentCursor) {
    while (cursor < scriptTokens.length && nextMatched.has(cursor)) {
      cursor += 1;
    }
  }

  for (let sIdx = 0; sIdx < spokenWords.length; sIdx += 1) {
    const spoken = spokenWords[sIdx];
    if (!spoken) continue;

    // 1. Tight local forward window (0..4 words ahead) for unmatched words
    let foundIdx = -1;
    const tightLimit = Math.min(scriptTokens.length, cursor + 5);
    for (let idx = cursor; idx < tightLimit; idx += 1) {
      if (nextMatched.has(idx)) continue;
      if (wordsMatchLoosely(spoken, scriptTokens[idx].normalized)) {
        foundIdx = idx;
        break;
      }
    }

    // 2. If spoken aligns smoothly with an already-matched sequential token at cursor, step cursor forward
    if (foundIdx === -1 && cursor < scriptTokens.length && nextMatched.has(cursor)) {
      if (wordsMatchLoosely(spoken, scriptTokens[cursor].normalized)) {
        cursor += 1;
        continue;
      }
    }

    // 3. Wider forward jump requires 2 consecutive matching words so stop-words never vault cursor
    if (foundIdx === -1 && sIdx + 1 < spokenWords.length) {
      const nextSpoken = spokenWords[sIdx + 1];
      const wideLimit = Math.min(scriptTokens.length - 1, cursor + 36);
      for (let idx = tightLimit; idx < wideLimit; idx += 1) {
        if (
          !nextMatched.has(idx) &&
          wordsMatchLoosely(spoken, scriptTokens[idx].normalized) &&
          wordsMatchLoosely(nextSpoken, scriptTokens[idx + 1].normalized)
        ) {
          foundIdx = idx;
          break;
        }
      }
    }

    // 4. Fallback: match any nearby skipped word within 6 words behind cursor
    if (foundIdx === -1) {
      const backStart = Math.max(0, cursor - 6);
      for (let idx = backStart; idx < cursor; idx += 1) {
        if (!nextMatched.has(idx) && wordsMatchLoosely(spoken, scriptTokens[idx].normalized)) {
          foundIdx = idx;
          break;
        }
      }
    }

    if (foundIdx !== -1) {
      nextMatched.add(foundIdx);
      newlyMatchedIndices.push(foundIdx);
      if (foundIdx >= cursor) {
        cursor = foundIdx + 1;
        while (cursor < scriptTokens.length && nextMatched.has(cursor)) {
          cursor += 1;
        }
      }
    }
  }

  // Keep returned cursor synced past the contiguous matched prefix
  let finalCursor = cursor;
  while (finalCursor < scriptTokens.length && nextMatched.has(finalCursor)) {
    finalCursor += 1;
  }

  return {
    matchedIndices: nextMatched,
    cursorIndex: Math.max(currentCursor, finalCursor),
    newlyMatchedIndices,
  };
}

export function evaluateSpeakingTestResult(
  params: {
    testId: string;
    levelId: LevelId;
    testNumber: number;
    globalNumber: number;
    title: string;
  },
  scriptTokens: ScriptWordToken[],
  matchedIndices: Set<number>,
  elapsedSeconds: number,
  attemptedAt: string = new Date().toISOString()
): SpeakingTestEvaluation {
  const totalWords = scriptTokens.length;
  let matchedWords = 0;

  const wordReviews: SpeakingTestWordReview[] = scriptTokens.map((tok) => {
    const spoken = matchedIndices.has(tok.index);
    if (spoken) matchedWords += 1;
    return {
      index: tok.index,
      raw: tok.raw,
      spoken,
      paragraphIndex: tok.paragraphIndex,
    };
  });

  const missedWords = Math.max(0, totalWords - matchedWords);
  const accuracyPercent =
    totalWords > 0 ? Math.round((matchedWords / totalWords) * 100) : 0;
  const durationSeconds = Math.max(1, Math.round(elapsedSeconds));
  const wpm =
    matchedWords > 0 && durationSeconds >= 2
      ? Math.round((matchedWords / durationSeconds) * 60)
      : matchedWords;

  return {
    testId: params.testId,
    levelId: params.levelId,
    testNumber: params.testNumber,
    globalNumber: params.globalNumber,
    title: params.title,
    totalWords,
    matchedWords,
    missedWords,
    accuracyPercent,
    wpm,
    durationSeconds,
    passed: accuracyPercent >= PASS_THRESHOLD,
    attemptedAt,
    wordReviews,
  };
}

export function normalizeAudioMimeType(mimeType?: string): string {
  const base = (mimeType ?? 'audio/webm').split(';')[0].trim().toLowerCase();
  if (
    base === 'audio/webm' ||
    base === 'audio/mp4' ||
    base === 'audio/ogg' ||
    base === 'audio/wav' ||
    base === 'audio/mp3' ||
    base === 'audio/mpeg'
  ) {
    return base;
  }
  return 'audio/webm';
}

export function shouldFallbackToAudioRecorder(errorCode?: string): boolean {
  const code = (errorCode ?? '').toLowerCase();
  return (
    code === 'network' ||
    code === 'audio-capture' ||
    code === 'service-not-allowed' ||
    code === 'language-not-supported' ||
    code === 'not-supported'
  );
}

export function describeMicrophoneError(code?: string): string {
  const normalized = (code ?? '').toLowerCase();
  if (
    normalized === 'notallowederror' ||
    normalized === 'permissiondeniederror' ||
    normalized === 'not-allowed' ||
    normalized === 'securityerror'
  ) {
    return 'Microphone permission was blocked or denied. Please allow microphone access in your browser site settings, or type/paste spoken words below.';
  }
  if (
    normalized === 'notfounderror' ||
    normalized === 'devicesnotfounderror'
  ) {
    return 'No microphone was detected on this device. Connect a microphone and try again, or use the spoken text box below.';
  }
  if (
    normalized === 'notreadableerror' ||
    normalized === 'trackstarterror'
  ) {
    return 'Your microphone is busy in another app or tab. Close other apps using the mic and try again.';
  }
  if (normalized === 'unsupported') {
    return 'This browser context does not expose microphone recording (requires HTTPS or localhost). Allow mic permission or use the spoken text box below.';
  }
  return 'Could not start microphone capture right now. Please check browser permissions or use the spoken text practice box below.';
}

