import { BENGALI_DICT_PART_1 } from './bengaliDictA';
import { BENGALI_DICT_PART_2 } from './bengaliDictB';

export const BENGALI_VOCAB_DICT: Record<string, string> = {
  ...BENGALI_DICT_PART_1,
  ...BENGALI_DICT_PART_2,
};

const POS_BN_MAP: Record<string, string> = {
  noun: 'বিশেষ্য (Noun)',
  verb: 'ক্রিয়া (Verb)',
  adjective: 'বিশেষণ (Adjective)',
  adverb: 'ক্রিয়াবিশেষণ (Adverb)',
  pronoun: 'সর্বনাম (Pronoun)',
  preposition: 'অব্যয় (Preposition)',
  conjunction: 'সংযোজক অব্যয় (Conjunction)',
  phrase: 'বাক্যাংশ (Phrase)',
  'phrasal verb': 'ফ্রেজাল ভার্ব (Phrasal Verb)',
  idiom: 'বাগধারা (Idiom)',
  interjection: 'বিস্ময়সূচক (Interjection)',
  determiner: 'নির্দেশক (Determiner)',
  'noun / verb': 'বিশেষ্য / ক্রিয়া',
  'verb / noun': 'ক্রিয়া / বিশেষ্য',
  'adjective / noun': 'বিশেষণ / বিশেষ্য',
};

export function getPartOfSpeechBn(pos: string): string {
  const key = pos.trim().toLowerCase();
  return POS_BN_MAP[key] || pos;
}

const IRREGULAR_TO_BASE: Record<string, string> = {
  am: 'be',
  is: 'be',
  are: 'be',
  was: 'be',
  were: 'be',
  been: 'be',
  went: 'go',
  gone: 'go',
  came: 'come',
  saw: 'see',
  seen: 'see',
  said: 'say',
  told: 'tell',
  spoke: 'speak',
  spoken: 'speak',
  wrote: 'write',
  written: 'write',
  made: 'make',
  took: 'take',
  taken: 'take',
  gave: 'give',
  given: 'give',
  got: 'get',
  gotten: 'get',
  knew: 'know',
  known: 'know',
  thought: 'think',
  felt: 'feel',
  built: 'build',
  left: 'leave',
  met: 'meet',
  sent: 'send',
  kept: 'keep',
  understood: 'understand',
  forgot: 'forget',
  forgotten: 'forget',
  learnt: 'learn',
  learned: 'learn',
  children: 'child',
  people: 'person',
  men: 'man',
  women: 'woman',
  teeth: 'tooth',
};

export function cleanEnglishToken(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/^[^a-z]+|[^a-z'-]+$/g, '');
}

export function getLocalBengaliMeaning(rawWord: string): string | null {
  const direct = rawWord.trim().toLowerCase();
  if (BENGALI_VOCAB_DICT[direct]) {
    return BENGALI_VOCAB_DICT[direct];
  }

  const cleaned = cleanEnglishToken(rawWord);
  if (!cleaned) return null;
  if (BENGALI_VOCAB_DICT[cleaned]) {
    return BENGALI_VOCAB_DICT[cleaned];
  }

  const irregularBase = IRREGULAR_TO_BASE[cleaned];
  if (irregularBase && BENGALI_VOCAB_DICT[irregularBase]) {
    return BENGALI_VOCAB_DICT[irregularBase];
  }

  // Common English inflections (e.g., greetings -> greeting, studied -> study, politely -> polite)
  const candidates: string[] = [];
  if (cleaned.endsWith('ies') && cleaned.length > 4) {
    candidates.push(cleaned.slice(0, -3) + 'y');
  }
  if (cleaned.endsWith('es') && cleaned.length > 3) {
    candidates.push(cleaned.slice(0, -2), cleaned.slice(0, -1));
  }
  if (cleaned.endsWith('s') && cleaned.length > 2) {
    candidates.push(cleaned.slice(0, -1));
  }
  if (cleaned.endsWith('ied') && cleaned.length > 4) {
    candidates.push(cleaned.slice(0, -3) + 'y');
  }
  if (cleaned.endsWith('ed') && cleaned.length > 3) {
    candidates.push(cleaned.slice(0, -2), cleaned.slice(0, -1));
  }
  if (cleaned.endsWith('ing') && cleaned.length > 4) {
    candidates.push(cleaned.slice(0, -3), cleaned.slice(0, -3) + 'e');
  }
  if (cleaned.endsWith('ly') && cleaned.length > 3) {
    candidates.push(cleaned.slice(0, -2));
  }
  if (cleaned.endsWith('er') && cleaned.length > 3) {
    candidates.push(cleaned.slice(0, -2), cleaned.slice(0, -1));
  }
  if (cleaned.endsWith('est') && cleaned.length > 4) {
    candidates.push(cleaned.slice(0, -3), cleaned.slice(0, -2));
  }

  for (const cand of candidates) {
    if (BENGALI_VOCAB_DICT[cand]) {
      return BENGALI_VOCAB_DICT[cand];
    }
  }

  return null;
}
