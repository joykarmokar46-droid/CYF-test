export type BangladeshLanguageId =
  | 'bn'
  | 'ctg'
  | 'syl'
  | 'rhg'
  | 'ccp'
  | 'rmz'
  | 'grt'
  | 'sat'
  | 'trp'
  | 'mni'
  | 'en';

export interface BangladeshLanguageOption {
  id: BangladeshLanguageId;
  nativeName: string;
  englishName: string;
  regionHint: string;
  welcomePhrase: string;
  meaningHeadingPrefix: string;
  aiPromptName: string;
  uiBase: 'bn' | 'en';
}

export const BANGLADESH_LANGUAGES: BangladeshLanguageOption[] = [
  {
    id: 'bn',
    nativeName: 'বাংলা (প্রমিত বাংলা)',
    englishName: 'Bengali (Standard)',
    regionHint: 'সারা বাংলাদেশ / National Language',
    welcomePhrase: 'স্বাগতম! আপনার মাতৃভাষা বাংলায় সহজে ইংরেজি শিখুন।',
    meaningHeadingPrefix: 'বাংলা অর্থ',
    aiPromptName: 'Standard Bengali (বাংলা)',
    uiBase: 'bn',
  },
  {
    id: 'ctg',
    nativeName: 'চাটগাঁইয়া (Chittagonian)',
    englishName: 'Chittagonian',
    regionHint: 'চট্টগ্রাম ও কক্সবাজার',
    welcomePhrase: 'স্বাগতম! আঁরার চাটগাঁইয়া ভাষার সহায়তায় সহজে ইংরেজি শিখুন।',
    meaningHeadingPrefix: 'চাটগাঁইয়া ও বাংলা অর্থ',
    aiPromptName: 'Chittagonian (চাটগাঁইয়া / Chatgaiya dialect of Bangladesh, written clearly in Bengali script)',
    uiBase: 'bn',
  },
  {
    id: 'syl',
    nativeName: 'সিলেটি (Sylheti)',
    englishName: 'Sylheti',
    regionHint: 'সিলেট বিভাগ',
    welcomePhrase: 'আসসালামু আলাইকুম ও স্বাগতম! আপনার সিলেটি ভাষার সহায়তায় সহজে ইংরেজি শিখুন।',
    meaningHeadingPrefix: 'সিলেটি ও বাংলা অর্থ',
    aiPromptName: 'Sylheti (সিলেটি language of Sylhet, Bangladesh, written clearly in Bengali script)',
    uiBase: 'bn',
  },
  {
    id: 'rhg',
    nativeName: 'রংপুরী / রাজবংশী (Rangpuri)',
    englishName: 'Rangpuri / Kamtapuri',
    regionHint: 'রংপুর ও উত্তরবঙ্গ',
    welcomePhrase: 'স্বাগতম! হামার রংপুরী ভাষার সহায়তায় সহজে ইংরেজি শিখুন।',
    meaningHeadingPrefix: 'রংপুরী ও বাংলা অর্থ',
    aiPromptName: 'Rangpuri (রংপুরী language of northern Bangladesh, written clearly in Bengali script)',
    uiBase: 'bn',
  },
  {
    id: 'ccp',
    nativeName: 'চাকমা / চাঙমা (Chakma)',
    englishName: 'Chakma',
    regionHint: 'রাঙামাটি, খাগড়াছড়ি ও বান্দরবান',
    welcomePhrase: 'জু জু! আপনার চাঙমা/চাকমা মাতৃভাষার সহায়তায় সহজে ইংরেজি শিখুন।',
    meaningHeadingPrefix: 'চাকমা ও বাংলা অর্থ',
    aiPromptName: 'Chakma (চাকমা / Changma language of the Chittagong Hill Tracts, Bangladesh, explained clearly in Chakma-Bengali)',
    uiBase: 'bn',
  },
  {
    id: 'rmz',
    nativeName: 'মারমা (Marma)',
    englishName: 'Marma',
    regionHint: 'বান্দরবান, রাঙামাটি ও খাগড়াছড়ি',
    welcomePhrase: 'মিঙ্গালাবা! আপনার মারমা মাতৃভাষার সহায়তায় সহজে ইংরেজি শিখুন।',
    meaningHeadingPrefix: 'মারমা ও বাংলা অর্থ',
    aiPromptName: 'Marma (মারমা language of Bangladesh, explained clearly using Marma terms alongside Bengali script)',
    uiBase: 'bn',
  },
  {
    id: 'grt',
    nativeName: 'গারো / আচিক (Garo / Achik)',
    englishName: 'Garo (Achik)',
    regionHint: 'ময়মনসিংহ, টাঙ্গাইল ও নেত্রকোণা',
    welcomePhrase: 'নামাংআ! আপনার আচিক (গারো) মাতৃভাষার সহায়তায় সহজে ইংরেজি শিখুন।',
    meaningHeadingPrefix: 'গারো (আচিক) ও বাংলা অর্থ',
    aiPromptName: 'Garo / Achik (গারো / আচিক language of Bangladesh, explained clearly with Achik & Bengali)',
    uiBase: 'bn',
  },
  {
    id: 'sat',
    nativeName: 'সাঁওতালি (Santali)',
    englishName: 'Santali',
    regionHint: 'রাজশাহী, দিনাজপুর ও রংপুর',
    welcomePhrase: 'জহার! আপনার সাঁওতালি মাতৃভাষার সহায়তায় সহজে ইংরেজি শিখুন।',
    meaningHeadingPrefix: 'সাঁওতালি ও বাংলা অর্থ',
    aiPromptName: 'Santali (সাঁওতালি language of Bangladesh, explained clearly using Santali & Bengali script)',
    uiBase: 'bn',
  },
  {
    id: 'trp',
    nativeName: 'ত্রিপুরা / ককবরক (Kokborok)',
    englishName: 'Tripuri (Kokborok)',
    regionHint: 'খাগড়াছড়ি, বান্দরবান ও কুমিল্লা',
    welcomePhrase: 'খুলুমখা! আপনার ককবরক (ত্রিপুরা) মাতৃভাষার সহায়তায় সহজে ইংরেজি শিখুন।',
    meaningHeadingPrefix: 'ককবরক ও বাংলা অর্থ',
    aiPromptName: 'Kokborok / Tripuri (ত্রিপুরা / ককবরক language of Bangladesh, explained clearly with Kokborok & Bengali)',
    uiBase: 'bn',
  },
  {
    id: 'mni',
    nativeName: 'মণিপুরী / মৈতৈ (Manipuri)',
    englishName: 'Manipuri (Meitei / Bishnupriya)',
    regionHint: 'সিলেট ও মৌলভীবাজার',
    welcomePhrase: 'খুরুমজরি! আপনার মণিপুরী মাতৃভাষার সহায়তায় সহজে ইংরেজি শিখুন।',
    meaningHeadingPrefix: 'মণিপুরী ও বাংলা অর্থ',
    aiPromptName: 'Manipuri / Meitei & Bishnupriya Manipuri (মণিপুরী language of Bangladesh, explained clearly with Manipuri & Bengali)',
    uiBase: 'bn',
  },
  {
    id: 'en',
    nativeName: 'English (ইংরেজি)',
    englishName: 'English',
    regionHint: 'International / English-Only Mode',
    welcomePhrase: 'Learn English directly with a full English interface and coaching.',
    meaningHeadingPrefix: 'English Meaning',
    aiPromptName: 'English',
    uiBase: 'en',
  },
];

const LANGUAGE_MAP = new Map<BangladeshLanguageId, BangladeshLanguageOption>(
  BANGLADESH_LANGUAGES.map((lang) => [lang.id, lang])
);

export function getBangladeshLanguage(id?: string): BangladeshLanguageOption {
  if (id && LANGUAGE_MAP.has(id as BangladeshLanguageId)) {
    return LANGUAGE_MAP.get(id as BangladeshLanguageId)!;
  }
  return BANGLADESH_LANGUAGES[0]; // Default: Standard Bengali
}

export function isValidBangladeshLanguageId(id: unknown): id is BangladeshLanguageId {
  return typeof id === 'string' && LANGUAGE_MAP.has(id as BangladeshLanguageId);
}
