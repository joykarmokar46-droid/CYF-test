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

const UNITS_WORDS: Record<string, number> = {
  zero: 0,
  oh: 0,
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
  thirteen: 13,
  fourteen: 14,
  fifteen: 15,
  sixteen: 16,
  seventeen: 17,
  eighteen: 18,
  nineteen: 19,
};

const TENS_WORDS: Record<string, number> = {
  twenty: 20,
  thirty: 30,
  forty: 40,
  fifty: 50,
  sixty: 60,
  seventy: 70,
  eighty: 80,
  ninety: 90,
};

const ORDINAL_TO_DIGIT: Record<string, string> = {
  first: '1st',
  second: '2nd',
  third: '3rd',
  fourth: '4th',
  fifth: '5th',
  sixth: '6th',
  seventh: '7th',
  eighth: '8th',
  ninth: '9th',
  tenth: '10th',
  eleventh: '11th',
  twelfth: '12th',
  thirteenth: '13th',
  fourteenth: '14th',
  fifteenth: '15th',
  sixteenth: '16th',
  seventeenth: '17th',
  eighteenth: '18th',
  nineteenth: '19th',
  twentieth: '20th',
  thirtieth: '30th',
  fortieth: '40th',
  fiftieth: '50th',
  hundredth: '100th',
};

const DIGIT_TO_ORDINAL: Record<string, string> = Object.fromEntries(
  Object.entries(ORDINAL_TO_DIGIT).map(([word, ord]) => [ord, word])
);

const SINGLE_NUM_WORD_TO_DIGIT = new Map<string, string>();
for (const [word, val] of Object.entries(UNITS_WORDS)) {
  if (word !== 'oh') {
    SINGLE_NUM_WORD_TO_DIGIT.set(word, String(val));
  }
}
for (const [tensWord, tensVal] of Object.entries(TENS_WORDS)) {
  SINGLE_NUM_WORD_TO_DIGIT.set(tensWord, String(tensVal));
  for (const [unitWord, unitVal] of Object.entries(UNITS_WORDS)) {
    if (unitVal >= 1 && unitVal <= 9) {
      SINGLE_NUM_WORD_TO_DIGIT.set(`${tensWord}${unitWord}`, String(tensVal + unitVal));
    }
  }
}
SINGLE_NUM_WORD_TO_DIGIT.set('hundred', '100');
SINGLE_NUM_WORD_TO_DIGIT.set('onehundred', '100');
SINGLE_NUM_WORD_TO_DIGIT.set('ahundred', '100');
SINGLE_NUM_WORD_TO_DIGIT.set('thousand', '1000');
SINGLE_NUM_WORD_TO_DIGIT.set('onethousand', '1000');
for (const [tensWord, tensVal] of Object.entries(TENS_WORDS)) {
  for (const [ordWord, ordCode] of Object.entries(ORDINAL_TO_DIGIT)) {
    const unitVal = parseInt(ordCode, 10);
    if (unitVal >= 1 && unitVal <= 9) {
      const n = tensVal + unitVal;
      const suffix = unitVal === 1 ? 'st' : unitVal === 2 ? 'nd' : unitVal === 3 ? 'rd' : 'th';
      ORDINAL_TO_DIGIT[`${tensWord}${ordWord}`] = `${n}${suffix}`;
      DIGIT_TO_ORDINAL[`${n}${suffix}`] = `${tensWord}${ordWord}`;
    }
  }
}

const DIGIT_TO_NUMBER_WORDS: Record<number, string[]> = {};
{
  const unitNames = [
    'zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine',
    'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen',
  ];
  const tensNames: Record<number, string> = {
    20: 'twenty', 30: 'thirty', 40: 'forty', 50: 'fifty',
    60: 'sixty', 70: 'seventy', 80: 'eighty', 90: 'ninety',
  };
  for (let i = 0; i < 20; i += 1) {
    DIGIT_TO_NUMBER_WORDS[i] = [unitNames[i]];
  }
  for (let t = 20; t <= 90; t += 10) {
    DIGIT_TO_NUMBER_WORDS[t] = [tensNames[t]];
    for (let u = 1; u <= 9; u += 1) {
      DIGIT_TO_NUMBER_WORDS[t + u] = [tensNames[t], unitNames[u]];
    }
  }
}

const COMMON_FUNCTION_WORDS = new Set<string>([
  'the', 'a', 'an', 'and', 'or', 'but', 'of', 'to', 'in', 'on', 'at', 'by',
  'for', 'with', 'from', 'as', 'is', 'are', 'was', 'were', 'be', 'it', 'its',
  'that', 'this', 'my', 'your', 'his', 'her', 'our', 'their', 'i', 'you',
  'he', 'she', 'we', 'they', 'not', 'so', 'then', 'there', 'here', 'had',
  'has', 'have', 'do', 'did', 'will', 'would', 'can', 'could',
]);

export function normalizeSpokenToken(word: string): string {
  const cleaned = word
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[\u2018\u2019']/g, '')
    .replace(/[^a-z0-9]/g, '');
  return cleaned;
}

export function normalizeNumericRepresentation(token: string): string | null {
  if (!token) return null;
  if (/^\d+$/.test(token)) return String(Number(token));
  if (/^\d+(st|nd|rd|th)$/.test(token)) return token;
  if (ORDINAL_TO_DIGIT[token]) return ORDINAL_TO_DIGIT[token];
  const card = SINGLE_NUM_WORD_TO_DIGIT.get(token);
  if (card) return card;
  return null;
}

/**
 * Parses 1..4 consecutive spoken number words (e.g. ["twenty", "five"], ["two", "hundred"],
 * ["two", "hundred", "fifty"], ["seven", "thirty"]) into a comparable digit/code string.
 */
function parseSpokenNumberSpan(
  words: string[],
  startIdx: number
): { valueStr: string; consumed: number } | null {
  if (startIdx >= words.length) return null;
  const w0 = words[startIdx];
  const w1 = words[startIdx + 1];
  const w2 = words[startIdx + 2];

  // e.g. ["twenty", "first"] -> "21st"
  if (w0 && w1 && TENS_WORDS[w0] !== undefined && ORDINAL_TO_DIGIT[w1]) {
    const unit = parseInt(ORDINAL_TO_DIGIT[w1], 10);
    if (unit >= 1 && unit <= 9) {
      const n = TENS_WORDS[w0] + unit;
      const suffix = unit === 1 ? 'st' : unit === 2 ? 'nd' : unit === 3 ? 'rd' : 'th';
      return { valueStr: `${n}${suffix}`, consumed: 2 };
    }
  }

  // e.g. ["twenty", "five"] -> "25"
  if (
    w0 &&
    w1 &&
    TENS_WORDS[w0] !== undefined &&
    UNITS_WORDS[w1] !== undefined &&
    UNITS_WORDS[w1] >= 1 &&
    UNITS_WORDS[w1] <= 9
  ) {
    return { valueStr: String(TENS_WORDS[w0] + UNITS_WORDS[w1]), consumed: 2 };
  }

  // e.g. ["one", "hundred", ...] or ["two", "hundred"] -> "100" / "200" / "250"
  const leadNum = w0 ? UNITS_WORDS[w0] ?? (/^\d+$/.test(w0) ? Number(w0) : undefined) : undefined;
  if (leadNum !== undefined && leadNum >= 1 && leadNum <= 99 && w1 === 'hundred') {
    let base = leadNum * 100;
    let consumed = 2;
    if (w2 && TENS_WORDS[w2] !== undefined) {
      base += TENS_WORDS[w2];
      consumed = 3;
      const w3 = words[startIdx + 3];
      if (w3 && UNITS_WORDS[w3] !== undefined && UNITS_WORDS[w3] >= 1 && UNITS_WORDS[w3] <= 9) {
        base += UNITS_WORDS[w3];
        consumed = 4;
      }
    } else if (w2 && UNITS_WORDS[w2] !== undefined) {
      base += UNITS_WORDS[w2];
      consumed = 3;
    }
    return { valueStr: String(base), consumed };
  }

  // e.g. ["a", "hundred"] -> "100"
  if ((w0 === 'a' || w0 === 'one') && w1 === 'hundred') {
    return { valueStr: '100', consumed: 2 };
  }

  // e.g. ["two", "thousand"] -> "2000"
  if (leadNum !== undefined && leadNum >= 1 && leadNum <= 99 && w1 === 'thousand') {
    return { valueStr: String(leadNum * 1000), consumed: 2 };
  }

  // Clock time like ["seven", "thirty"] -> "730" matching "7:30"
  if (
    w0 &&
    w1 &&
    UNITS_WORDS[w0] !== undefined &&
    UNITS_WORDS[w0] >= 1 &&
    UNITS_WORDS[w0] <= 12 &&
    TENS_WORDS[w1] !== undefined
  ) {
    return { valueStr: `${UNITS_WORDS[w0]}${TENS_WORDS[w1]}`, consumed: 2 };
  }

  return null;
}

/**
 * Checks whether a single spoken digit token like "25" or "200" matches
 * a two-word written number starting at scriptTokens[idx] (e.g. "twenty" + "five" or "two" + "hundred").
 */
function spokenDigitMatchesScriptNumberSpan(
  spoken: string,
  scriptTokens: ScriptWordToken[],
  idx: number
): number {
  if (!/^\d+$/.test(spoken)) return 0;
  const num = Number(spoken);
  const t0 = scriptTokens[idx]?.normalized ?? '';
  const t1 = scriptTokens[idx + 1]?.normalized ?? '';
  const t2 = scriptTokens[idx + 2]?.normalized ?? '';

  // Two-word number 21..99 e.g. "twenty" "five"
  if (num >= 21 && num <= 99 && DIGIT_TO_NUMBER_WORDS[num]?.length === 2) {
    const [w0, w1] = DIGIT_TO_NUMBER_WORDS[num];
    if (t0 === w0 && t1 === w1) return 2;
  }

  // Hundreds: "two" "hundred" (200) or "two" "hundred" "fifty" (250)
  if (num >= 100 && num <= 999) {
    const hundredsDigit = Math.floor(num / 100);
    const rem = num % 100;
    const hWord = DIGIT_TO_NUMBER_WORDS[hundredsDigit]?.[0];
    if (t0 === hWord && t1 === 'hundred') {
      if (rem === 0) return 2;
      const remWords = DIGIT_TO_NUMBER_WORDS[rem];
      if (remWords?.length === 1 && t2 === remWords[0]) return 3;
    }
  }

  return 0;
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

/**
 * Computes only newly added words between consecutive SpeechRecognition events
 * so cumulative interim hypotheses never re-send already matched repeated words like "the".
 */
export function extractIncrementalSpokenDelta(
  prevWords: string[],
  nextWords: string[]
): string[] {
  if (nextWords.length === 0) return [];
  let common = 0;
  while (
    common < prevWords.length &&
    common < nextWords.length &&
    prevWords[common] === nextWords[common]
  ) {
    common += 1;
  }
  return nextWords.slice(common);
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

  // Bidirectional number word <-> digit / ordinal equivalence
  const spokenNum = normalizeNumericRepresentation(spoken);
  const expectedNum = normalizeNumericRepresentation(expected);
  if (spokenNum !== null && expectedNum !== null && spokenNum === expectedNum) {
    return true;
  }

  // Ordinal digit spoken as word e.g. "1st" <-> "first"
  if (DIGIT_TO_ORDINAL[spoken] && DIGIT_TO_ORDINAL[spoken] === expected) return true;
  if (DIGIT_TO_ORDINAL[expected] && DIGIT_TO_ORDINAL[expected] === spoken) return true;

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
 * the 200-word story script. Prevents high-frequency function words (e.g. "the", "and")
 * from jumping ahead to highlight future occurrences unless confirmed by context.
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

  // Advance cursor past any already-matched contiguous prefix
  while (cursor < scriptTokens.length && nextMatched.has(cursor)) {
    cursor += 1;
  }

  for (let sIdx = 0; sIdx < spokenWords.length; sIdx += 1) {
    const spoken = spokenWords[sIdx];
    if (!spoken) continue;

    // 0. Check multi-word spoken number span (e.g. "twenty five", "two hundred") against single digit token at or near cursor
    const numSpan = parseSpokenNumberSpan(spokenWords, sIdx);
    if (numSpan) {
      let spanMatchedIdx = -1;
      const numLimit = Math.min(scriptTokens.length, cursor + 5);
      for (let idx = cursor; idx < numLimit; idx += 1) {
        if (nextMatched.has(idx)) continue;
        if (wordsMatchLoosely(numSpan.valueStr, scriptTokens[idx].normalized)) {
          spanMatchedIdx = idx;
          break;
        }
      }
      if (spanMatchedIdx !== -1) {
        nextMatched.add(spanMatchedIdx);
        newlyMatchedIndices.push(spanMatchedIdx);
        if (spanMatchedIdx >= cursor) {
          cursor = spanMatchedIdx + 1;
          while (cursor < scriptTokens.length && nextMatched.has(cursor)) {
            cursor += 1;
          }
        }
        sIdx += numSpan.consumed - 1;
        continue;
      }
    }

    // 0b. Check single spoken digit (e.g. "25", "200") against multi-word written number in script
    if (/^\d+$/.test(spoken)) {
      let multiWordStart = -1;
      let multiWordLen = 0;
      const numLimit = Math.min(scriptTokens.length - 1, cursor + 5);
      for (let idx = cursor; idx < numLimit; idx += 1) {
        if (nextMatched.has(idx)) continue;
        const len = spokenDigitMatchesScriptNumberSpan(spoken, scriptTokens, idx);
        if (len > 0) {
          multiWordStart = idx;
          multiWordLen = len;
          break;
        }
      }
      if (multiWordStart !== -1) {
        for (let k = 0; k < multiWordLen; k += 1) {
          const targetIdx = multiWordStart + k;
          if (!nextMatched.has(targetIdx)) {
            nextMatched.add(targetIdx);
            newlyMatchedIndices.push(targetIdx);
          }
        }
        if (multiWordStart + multiWordLen - 1 >= cursor) {
          cursor = multiWordStart + multiWordLen;
          while (cursor < scriptTokens.length && nextMatched.has(cursor)) {
            cursor += 1;
          }
        }
        continue;
      }
    }

    const isFunctionWord = COMMON_FUNCTION_WORDS.has(spoken);
    const nextSpoken = sIdx + 1 < spokenWords.length ? spokenWords[sIdx + 1] : '';
    let foundIdx = -1;

    // 1. Exact cursor match (distance 0) is always allowed for any word
    if (
      cursor < scriptTokens.length &&
      !nextMatched.has(cursor) &&
      wordsMatchLoosely(spoken, scriptTokens[cursor].normalized)
    ) {
      foundIdx = cursor;
    }

    // 2. If spoken aligns sequentially with an already-matched token right at cursor, step cursor forward
    if (foundIdx === -1 && cursor < scriptTokens.length && nextMatched.has(cursor)) {
      if (wordsMatchLoosely(spoken, scriptTokens[cursor].normalized)) {
        cursor += 1;
        while (cursor < scriptTokens.length && nextMatched.has(cursor)) {
          cursor += 1;
        }
        continue;
      }
    }

    // 3. Tight forward lookahead:
    //    - Common function words ("the", "a", "and", etc.) ONLY skip ahead (cursor+1..cursor+3)
    //      if confirmed by the next spoken word matching scriptTokens[idx + 1] (never from isolated "the"!).
    //    - Content words / numbers can skip up to 4 words ahead.
    if (foundIdx === -1) {
      if (isFunctionWord) {
        if (nextSpoken) {
          const fnLimit = Math.min(scriptTokens.length - 1, cursor + 4);
          for (let idx = cursor + 1; idx < fnLimit; idx += 1) {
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
      } else {
        const tightLimit = Math.min(scriptTokens.length, cursor + 5);
        for (let idx = cursor + 1; idx < tightLimit; idx += 1) {
          if (nextMatched.has(idx)) continue;
          if (wordsMatchLoosely(spoken, scriptTokens[idx].normalized)) {
            foundIdx = idx;
            break;
          }
        }
      }
    }

    // 4. Wider forward jump requires 2 consecutive matching words where at least ONE word is content/number
    if (foundIdx === -1 && nextSpoken) {
      const nextIsFn = COMMON_FUNCTION_WORDS.has(nextSpoken);
      if (!isFunctionWord || !nextIsFn) {
        const wideLimit = Math.min(scriptTokens.length - 1, cursor + 36);
        for (let idx = cursor + 1; idx < wideLimit; idx += 1) {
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
    }

    // 5. Fallback: backfill recently skipped word behind cursor
    //    Function words only backfill within 2 words behind cursor and only if non-isolated or immediate -1
    if (foundIdx === -1) {
      const backDepth = isFunctionWord ? 2 : 6;
      const backStart = Math.max(0, cursor - backDepth);
      for (let idx = backStart; idx < cursor; idx += 1) {
        if (nextMatched.has(idx)) continue;
        if (!wordsMatchLoosely(spoken, scriptTokens[idx].normalized)) continue;
        if (isFunctionWord && !nextSpoken && idx < cursor - 1) continue;
        foundIdx = idx;
        break;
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
