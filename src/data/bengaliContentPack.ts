import type { LevelId } from '../types/learning';

const MODULE_TITLES_BN: Record<LevelId, Record<number, { title: string; grammar: string }>> = {
  beginner: {
    1: {
      title: 'পরিচয় ও দৈনন্দিন সম্ভাষণ',
      grammar: 'Subject Pronouns ও "To Be" ক্রিয়া (am / is / are)',
    },
    2: {
      title: 'দৈনন্দিন রুটিন ও Present Simple',
      grammar: 'Present Simple এবং Third-Person "-s" নিয়ম',
    },
    3: {
      title: 'বিশেষ্য, আর্টিকেল ও বহুবচন',
      grammar: 'গণনাযোগ্য ও অগণনাযোগ্য বিশেষ্য এবং আর্টিকেল (a / an / the / some)',
    },
    4: {
      title: 'পদাশ্রয়ী অব্যয়, স্থান ও দিকনির্দেশনা',
      grammar: 'স্থান ও সময়ের Preposition (in, on, at, next to, between)',
    },
    5: {
      title: 'বর্তমানে চলমান কাজ: Present Continuous',
      grammar: 'Present Continuous (am / is / are + verb-ing)',
    },
    6: {
      title: 'অতীতের গল্প ও ঘটনা: Past Simple',
      grammar: 'Past Simple: নিয়মিত (-ed) ও অনিয়মিত ক্রিয়া + Did / Didn\'t',
    },
    7: {
      title: 'ভবিষ্যৎ পরিকল্পনা ও বিনীত অনুরোধ',
      grammar: 'Going To, Will এবং Would Like / Could You ব্যবহার',
    },
    8: {
      title: 'বিশেষণ, তুলনা ও বর্ণনা',
      grammar: 'Comparatives (-er / more) ও Superlatives (the -est / the most)',
    },
    9: {
      title: 'দৈনন্দিন পরিস্থিতি: কেনাকাটা, স্বাস্থ্য ও খাবার',
      grammar: 'ব্যবহারিক Modals ও Quantifiers (Need to, Have to, How much / How many)',
    },
    10: {
      title: 'বাক্য সংযোগ ও বিগিনার ক্যাপস্টোন',
      grammar: 'সংযোজক অব্যয় ও বর্তমান-অতীত ধারাবাহিকতা (and, but, so, because, although)',
    },
  },
  intermediate: {
    1: {
      title: 'Present Perfect ও জীবনের অভিজ্ঞতা',
      grammar: 'Present Perfect বনাম Past Simple (have/has + V3)',
    },
    2: {
      title: 'বর্ণনামূলক কাল ও গল্প বলা',
      grammar: 'Past Simple, Past Continuous এবং Past Perfect',
    },
    3: {
      title: 'বাধ্যবাধকতা, পরামর্শ ও অনুমানের Modals',
      grammar: 'Must, Have To, Should, Ought To, Might ও Can\'t',
    },
    4: {
      title: 'শর্তসাপেক্ষ বাক্য ও কল্পনাপ্রসূত ভাবনা',
      grammar: 'Zero, First এবং Second Conditionals (If + Present/Past)',
    },
    5: {
      title: 'Passive Voice ও প্রক্রিয়া ব্যাখ্যা',
      grammar: 'বিভিন্ন কালে Passive Voice (be + Past Participle)',
    },
    6: {
      title: 'বাস্তব জীবনে Phrasal Verbs',
      grammar: 'বিচ্ছেদ্য ও অবিচ্ছেদ্য Phrasal Verbs',
    },
    7: {
      title: 'পরোক্ষ উক্তি (Reported Speech) ও তথ্য বিনিময়',
      grammar: 'Reported Statements, Questions ও Requests (কাল পরিবর্তন)',
    },
    8: {
      title: 'Relative Clauses ও জটিল বাক্য গঠন',
      grammar: 'Defining ও Non-Defining Relative Clauses (Who, Which, That, Whose, Where)',
    },
    9: {
      title: 'কর্মক্ষেত্র, সাক্ষাৎকার ও যুক্তি উপস্থাপন',
      grammar: 'পেশাদার ভাষাশৈলী, Collocations ও কথোপকথনের সংযোগ',
    },
    10: {
      title: 'বাগধারা, বাচনভঙ্গি ও ইন্টারমিডিয়েট ক্যাপস্টোন',
      grammar: 'স্বাভাবিক Idioms, Gerunds বনাম Infinitives ও গেট পরীক্ষার প্রস্তুতি',
    },
  },
  expert: {
    1: {
      title: 'Third ও Mixed Conditionals',
      grammar: 'অবাস্তব অতীত ও সময়-সংযুক্ত Conditionals',
    },
    2: {
      title: 'Negative Inversion ও Cleft জোরালো বাক্য',
      grammar: 'Negative Adverbials এবং It-/What- Cleft গঠন',
    },
    3: {
      title: 'Participle Clauses ও সংক্ষিপ্ত বাক্যরীতি',
      grammar: 'Present, Past ও Perfect Participle Clauses',
    },
    4: {
      title: 'Subjunctive Mood ও আনুষ্ঠানিক ভাষাশৈলী',
      grammar: 'Mandative Subjunctive, আনুষ্ঠানিক নির্দেশনা ও একাডেমিক শৈলী',
    },
    5: {
      title: 'একাডেমিক ও নির্ভুল শব্দভাণ্ডার',
      grammar: 'উচ্চ-স্তরের C1 ক্রিয়া, বিশেষ্য ও সূক্ষ্ম অর্থবোধ',
    },
    6: {
      title: 'সতর্ক প্রকাশভঙ্গি (Hedging) ও বিশ্লেষণমূলক সমালোচনা',
      grammar: 'Epistemic Modality, Hedging ও ভারসাম্যপূর্ণ যুক্তি',
    },
    7: {
      title: 'স্বাভাবিক বাগধারা ও নেটিভ শব্দযুগল',
      grammar: 'উচ্চ-স্তরের Idioms, রূপক ও স্বাভাবিক Phrasal বৈচিত্র্য',
    },
    8: {
      title: 'জটিল বাক্যাংশ ও Ellipsis',
      grammar: 'Ellipsis, Substitution ও দীর্ঘ বাক্যের সামঞ্জস্য',
    },
    9: {
      title: 'প্রভাবশালী বক্তৃতা ও সমালোচনামূলক বিশ্লেষণ',
      grammar: 'অলংকারশাস্ত্র, সমান্তরাল গঠন ও তথ্যপ্রমাণ সংযোজন',
    },
    10: {
      title: 'এক্সপার্ট ক্যাপস্টোন ও গেট প্রস্তুতি',
      grammar: 'C1 সমন্বিত ব্যাকরণ, শব্দভাণ্ডার ও সাবলীলতা মূল্যায়ন',
    },
  },
  advanced: {
    1: {
      title: 'নির্বাহী ব্রিফিং ও উচ্চপর্যায়ের বক্তব্য',
      grammar: 'BLUF কাঠামো (মূল বক্তব্য প্রথমে) ও দৃঢ় বাক্যগঠন',
    },
    2: {
      title: 'কৌশলগত সমঝোতা ও কূটনীতি',
      grammar: 'শর্তসাপেক্ষ দরকষাকষি, বিনীত প্রত্যাখ্যান ও পারস্পরিক লাভজনক উপস্থাপনা',
    },
    3: {
      title: 'আইনি, নীতিগত ও চুক্তিভিত্তিক নির্ভুলতা',
      grammar: 'নির্ভুল Modal (Shall বনাম Must বনাম May) ও সুস্পষ্ট সংজ্ঞা',
    },
    4: {
      title: 'কারিগরি ও গবেষণা সংশ্লেষণ',
      grammar: 'কারণ-প্রভাব শৃঙ্খল, সারসংক্ষেপ ও জটিল ব্যবস্থার ব্যাখ্যা',
    },
    5: {
      title: 'আন্তঃসাংস্কৃতিক নেতৃত্ব ও দলগত সমন্বয়',
      grammar: 'অন্তর্ভুক্তিমূলক উপস্থাপনা, দায়িত্ব বণ্টন ও বৈশ্বিক যোগাযোগ',
    },
    6: {
      title: 'সংকট, গণমাধ্যম ও উচ্চ-চাপের প্রশ্নোত্তর',
      grammar: 'ব্রিজেস কৌশল, পরিমিত স্বচ্ছতা ও জনদায়বদ্ধতা',
    },
    7: {
      title: 'উচ্চপর্যায়ের উপস্থাপনা ও গল্পকথন',
      grammar: 'বর্ণনার ধারাবাহিকতা, কণ্ঠস্বরের জোর ও শ্রোতা সংযোগ',
    },
    8: {
      title: 'সম্পাদকীয় ও বিশ্লেষণাত্মক লেখায় দক্ষতা',
      grammar: 'হোয়াইট পেপার, দীর্ঘ রচনার সংযোগ ও শৈল্পিক উৎকর্ষ',
    },
    9: {
      title: 'উচ্চারণ দক্ষতা, ছন্দ ও পরিশীলিত বাচনভঙ্গি',
      grammar: 'শব্দের জোর পরিবর্তন, সুরলহরী, সংযুক্ত উচ্চারণ ও স্পষ্টতা',
    },
    10: {
      title: 'প্রফেশনাল ফ্লুয়েন্সি ক্যাপস্টোন ও সার্টিফিকেশন',
      grammar: 'সম্পূর্ণ ৪০০-পাঠের সমন্বয় ও চূড়ান্ত C2 দক্ষতা প্রস্তুতি',
    },
  },
};

const BEGINNER_M1_LESSONS_BN: Record<string, { title: string; objective: string }> = {
  'beginner-1': {
    title: 'শুভেচ্ছা বিনিময় ও প্রথম পরিচয়',
    objective: 'দিনের বিভিন্ন সময়ে মানুষের সাথে স্বাভাবিকভাবে শুভেচ্ছা বিনিময় করুন এবং নিজের নাম বলুন।',
  },
  'beginner-2': {
    title: 'ব্যবহারিক Subject Pronouns',
    objective: 'বারবার একই বিশেষ্য না বলে সঠিকভাবে I, you, he, she, it, we এবং they ব্যবহার করুন।',
  },
  'beginner-3': {
    title: 'হ্যাঁ-বোধক ও না-বোধক "To Be"',
    objective: 'am not, isn\'t এবং aren\'t ব্যবহার করে স্পষ্ট হ্যাঁ-বোধক ও না-বোধক বাক্য গঠন করুন।',
  },
  'beginner-4': {
    title: 'হ্যাঁ/না প্রশ্ন জিজ্ঞাসা করা',
    objective: 'স্পষ্ট হ্যাঁ/না প্রশ্ন করতে কর্তা (subject) এবং "to be" ক্রিয়ার অবস্থান পরিবর্তন করুন।',
  },
  'beginner-5': {
    title: 'দেশ, শহর ও জাতীয়তা',
    objective: 'from এবং in পদাশ্রয়ী অব্যয় ব্যবহার করে সঠিকভাবে জন্মস্থান ও জাতীয়তা সম্পর্কে কথা বলুন।',
  },
  'beginner-6': {
    title: 'সংখ্যা, বয়স ও যোগাযোগের তথ্য',
    objective: 'কোনো বিভ্রান্তি ছাড়াই ফোন নম্বর, বয়স এবং ইমেইল ঠিকানা স্পষ্টভাবে বলুন।',
  },
  'beginner-7': {
    title: 'পেশা ও পড়াশোনার লক্ষ্য',
    objective: 'a এবং an আর্টিকেল ব্যবহার করে আপনার কাজ বা পড়াশোনার বিবরণ দিন।',
  },
  'beginner-8': {
    title: 'বর্ণমালা ও মুখে বানান বলা',
    objective: 'ফোন বা ভিডিও কলে নাম এবং কঠিন শব্দের বানান স্পষ্টভাবে বলুন।',
  },
  'beginner-9': {
    title: 'শ্রেণিকক্ষ ও অনলাইন পড়াশোনার বাক্যাংশ',
    objective: 'বিনীতভাবে কথা পুনরায় বলতে, ধীরে বলতে বা শব্দের অর্থ জানতে চান।',
  },
  'beginner-10': {
    title: 'মডিউল ১ পর্যালোচনা ও ছোট সংলাপ',
    objective: 'শুভেচ্ছা, সর্বনাম, পেশা এবং বিনীত প্রশ্নগুলো সাবলীলভাবে একসাথে ব্যবহার করুন।',
  },
  'beginner-11': {
    title: 'সকালের অভ্যাস ও সময়ের প্রকাশ',
    objective: 'ধারাবাহিকভাবে আপনার প্রতিদিনের সকালের কাজগুলো ইংরেজিতে বর্ণনা করুন।',
  },
  'beginner-12': {
    title: 'Third-Person Singular নিয়ম (-s, -es, -ies)',
    objective: 'he, she এবং it-এর সাথে ক্রিয়ার বানান ও উচ্চারণের নিয়ম সঠিকভাবে প্রয়োগ করুন।',
  },
  'beginner-13': {
    title: 'Frequency Adverbs (Always, Often, Rarely)',
    objective: 'মূল ক্রিয়ার আগে স্বাভাবিক অবস্থানে frequency adverbs সঠিকভাবে ব্যবহার করুন।',
  },
  'beginner-14': {
    title: 'Don\'t ও Doesn\'t দিয়ে না-বোধক রুটিন',
    objective: 'আপনি বা অন্যরা নিয়মিত কী করেন না তা স্পষ্টভাবে বলুন।',
  },
  'beginner-15': {
    title: 'Wh- প্রশ্ন জিজ্ঞাসা করা (What, Where, When, Why)',
    objective: 'কারো সময়সূচি ও দৈনন্দিন অভ্যাস সম্পর্কে প্রয়োজনীয় তথ্য জানুন।',
  },
  'beginner-16': {
    title: 'কর্মদিবস বনাম সাপ্তাহিক ছুটির দিনের কাজ',
    objective: 'সপ্তাহের কাজের দিনের দায়িত্বের সাথে ছুটির দিনের পরিকল্পনার তুলনা করুন।',
  },
  'beginner-17': {
    title: 'শখ ও অবসর সময়ের অভিব্যক্তি',
    objective: 'play, go এবং do ব্যবহার করে খেলাধুলা, সংগীত ও সৃজনশীল শখ নিয়ে কথা বলুন।',
  },
  'beginner-18': {
    title: 'স্বাভাবিকভাবে পছন্দ ও অপছন্দ প্রকাশ করা',
    objective: 'love, enjoy, don\'t mind ও dislike-এর পর verb-ing ব্যবহার করুন।',
  },
  'beginner-19': {
    title: 'নির্ভুলভাবে সময় বলা ও সময়সূচি',
    objective: '"quarter past", "half past" এবং "to" ব্যবহার করে অ্যানালগ ও ডিজিটাল সময় বলুন।',
  },
  'beginner-20': {
    title: 'মডিউল ২ সমন্বয়: আমার সাধারণ একটি দিন',
    objective: 'আপনার দৈনন্দিন রুটিন নিয়ে সংযুক্ত ৪টি বাক্যে সাবলীলভাবে কথা বলুন।',
  },
};

const BEGINNER_LESSON_1_BN: Record<string, string> = {
  'meta.moduleTitle': 'পরিচয় ও দৈনন্দিন সম্ভাষণ',
  'meta.title': 'শুভেচ্ছা বিনিময় ও প্রথম পরিচয়',
  'meta.objective': 'দিনের বিভিন্ন সময়ে মানুষের সাথে স্বাভাবিকভাবে শুভেচ্ছা বিনিময় করুন এবং নিজের নাম বলুন।',
  'grammar.title': 'Subject Pronouns ও "To Be" ক্রিয়া (am / is / are)',
  'grammar.explanation':
    'প্রতিটি পূর্ণাঙ্গ ইংরেজি বাক্যে একটি কর্তা (subject) ও একটি ক্রিয়া (verb) থাকা প্রয়োজন। "I"-এর সাথে "am", "he/she/it" বা একবচন বিশেষ্যের সাথে "is", এবং "you/we/they"-এর সাথে "are" ব্যবহার করুন।',
  'grammar.correctExample': 'তিনি টরন্টোর একজন স্থপতি, এবং তারা তার সহকর্মী।',
  'grammar.tip':
    'স্বাভাবিক কথা বলার সময় সংক্ষিপ্ত রূপগুলো শুনুন ও চর্চা করুন: I am -> I\'m, she is -> she\'s, they are -> they\'re।',
  'dialogue.context': 'একটি আন্তর্জাতিক কর্মশালার প্রথম দিন',
  'speak.contextNote': '"Good morning" বলার সময় উষ্ণ ও স্থির স্বর ব্যবহার করুন এবং "pleased to" শব্দ দুটি মসৃণভাবে যুক্ত করুন।',
  'speak.targetSentence': 'সুপ্রভাত, আমার নাম জর্ডান এবং আপনার সাথে পরিচিত হয়ে আমি আনন্দিত।',
  'vocab.0.wordMeaning': 'ভদ্র ও আন্তরিক স্বাগত জানানোর শব্দ বা ইঙ্গিত।',
  'vocab.0.partOfSpeech': 'বিশেষ্য (noun)',
  'vocab.0.example': 'একটি উষ্ণ সম্ভাষণ প্রতিটি কথোপকথনকে সহজ করে তোলে।',
  'vocab.1.wordMeaning': 'কোনো বিষয়ে আনন্দিত বা সন্তুষ্ট।',
  'vocab.1.partOfSpeech': 'বিশেষণ (adjective)',
  'vocab.1.example': 'এই ক্লাসে যোগ দিতে পেরে আমি খুবই আনন্দিত।',
  'vocab.2.wordMeaning': 'কাউকে নিজের নাম বলা বা অন্য কাউকে পরিচয় করিয়ে দেওয়া।',
  'vocab.2.partOfSpeech': 'ক্রিয়া (verb)',
  'vocab.2.example': 'আমাকে আমার সহকর্মী মায়াকে পরিচয় করিয়ে দেওয়ার অনুমতি দিন।',
  'vocab.3.wordMeaning': 'পেশা বা অফিসে যিনি আপনার সাথে কাজ করেন (সহকর্মী)।',
  'vocab.3.partOfSpeech': 'বিশেষ্য (noun)',
  'vocab.3.example': 'আমার সহকর্মী আমাকে দৈনিক প্রতিবেদন পর্যালোচনা করতে সাহায্য করেন।',
  'dialogue.line.0': 'সুপ্রভাত! আমি এলেনা। আপনি কি সকালের ইংরেজি গ্রুপে আছেন?',
  'dialogue.line.1': 'হ্যাঁ, আমি আছি! আপনার সাথে পরিচিত হয়ে ভালো লাগল, এলেনা। আপনি কোথা থেকে এসেছেন?',
  'dialogue.line.2': 'আমি মাদ্রিদ থেকে এসেছি, আর ইনি ওসাকা থেকে আসা আমার বন্ধু কেনজি।',
  'ex.0.prompt': '"Nice to meet you"-এর সবচেয়ে ভদ্র ও স্বাভাবিক উত্তর কোনটি?',
  'ex.0.explanation': 'শেষে "too" যোগ করলে ভদ্র শুভেচ্ছার জবাবটি অত্যন্ত স্বাভাবিক শোনায়।',
  'ex.1.prompt': '"to be"-এর সঠিক রূপ বেছে নিন: "We ___ excited to start our first English lesson."',
  'ex.1.explanation': 'বহুবচন কর্তা "We"-এর সাথে বর্তমান কালে সবসময় "are" বসে।',
  'ex.2.prompt': 'ব্যাকরণগতভাবে স্বাভাবিক ও সঠিক ইংরেজি শুভেচ্ছাটি বেছে নিন:',
  'ex.2.explanation': 'ইংরেজিতে Subject + Verb + Complement নিয়ম অনুসরণ করে: "My name is Daniel"।',
};

const BEGINNER_EXAM_BN: Record<string, string> = {
  'q.beg-ex-1.category': 'ব্যাকরণ',
  'q.beg-ex-1.prompt': '"to be" ক্রিয়া ব্যবহার করে সঠিক বাক্যটি বেছে নিন:',
  'q.beg-ex-1.explanation': 'বহুবচন "My colleagues"-এর সাথে "are" বসে; একবচন "Elena"-এর সাথে "is" বসে।',
  'q.beg-ex-2.category': 'ব্যাকরণ',
  'q.beg-ex-2.prompt': 'Present Simple প্রশ্নটি সম্পূর্ণ করুন: "___ your brother study English in the evening?"',
  'q.beg-ex-2.explanation': 'তৃতীয় পুরুষ একবচন ("your brother") প্রশ্নে "Does" + মূল ক্রিয়া ("study") ব্যবহার করে।',
  'q.beg-ex-3.category': 'শব্দভাণ্ডার',
  'q.beg-ex-3.prompt': 'নিচের কোন শব্দটি ইংরেজিতে একটি UNCOUNTABLE (অগণনাযোগ্য) বিশেষ্য এবং কখনো "-s" নেয় না?',
  'q.beg-ex-3.explanation': '"Advice" (যেমন "information" ও "luggage") সবসময় অগণনাযোগ্য বিশেষ্য।',
  'q.beg-ex-4.category': 'ব্যাকরণ',
  'q.beg-ex-4.prompt': 'সঠিক Preposition বেছে নিন: "Our speaking workshop meets ___ Mondays ___ 6:30 p.m. ___ Room 12."',
  'q.beg-ex-4.explanation': 'বারের নামের আগে "on", নির্দিষ্ট ঘড়ির সময়ের আগে "at", এবং কক্ষের ভেতর বোঝাতে "in" বসে।',
  'q.beg-ex-5.category': 'বাক্য গঠন',
  'q.beg-ex-5.prompt': 'দৈনন্দিন অভ্যাস এবং ঠিক এই মুহূর্তের কাজের মধ্যে সঠিকভাবে পার্থক্য দেখান:',
  'q.beg-ex-5.explanation': 'অভ্যাসের ক্ষেত্রে Present Simple ("take") এবং আজকের সাময়িক কাজের ক্ষেত্রে Present Continuous ("am walking") বসে।',
  'q.beg-ex-6.category': 'ব্যাকরণ',
  'q.beg-ex-6.prompt': 'ত্রুটিমুক্ত Past Simple না-বোধক বাক্যটি বেছে নিন:',
  'q.beg-ex-6.explanation': 'Past Simple না-বোধক বাক্যে সবসময় "didn\'t" + মূল ক্রিয়া ("hear") ব্যবহৃত হয়।',
  'q.beg-ex-7.category': 'শব্দভাণ্ডার',
  'q.beg-ex-7.prompt': 'কোন প্রশ্নটি ভদ্রভাবে দুটি টিকিটের দাম জানতে চায়?',
  'q.beg-ex-7.explanation': 'দাম জিজ্ঞাসা করতে সবসময় "How much is/are...?" ব্যবহার করুন।',
  'q.beg-ex-8.category': 'ব্যাকরণ',
  'q.beg-ex-8.prompt': 'তুলনাটি সম্পূর্ণ করুন: "Speaking aloud daily is much ___ than silent reading alone."',
  'q.beg-ex-8.explanation': 'বহু-সিলেবলযুক্ত বিশেষণের তুলনায় "than"-এর সাথে "more + adjective" বসে।',
  'q.beg-ex-9.category': 'বাক্য গঠন',
  'q.beg-ex-9.prompt': 'ফোন বাজছে এবং আপনি তাৎক্ষণিকভাবে ধরতে চাইছেন: "Hold on—I ___ answer it!"',
  'q.beg-ex-9.explanation': 'কথা বলার মুহূর্তে তাৎক্ষণিক কোনো সাহায্য বা প্রস্তাব দিতে "will" ব্যবহৃত হয়।',
  'q.beg-ex-10.category': 'ব্যাকরণ',
  'q.beg-ex-10.prompt': 'কোন বাক্যটিতে দ্বৈত-সংযোজক (double-conjunction) ভুল নেই?',
  'q.beg-ex-10.explanation': 'একই বাক্যে কখনো "although"-এর সাথে "but" অথবা "because"-এর সাথে "so" একসাথে বসাবেন না।',
  'q.beg-ex-11.category': 'বোধগম্যতা',
  'q.beg-ex-11.prompt': 'অনুচ্ছেদ অনুযায়ী, গতকাল সন্ধ্যায় মায়া কী করেছিল?',
  'q.beg-ex-11.passage':
    'মায়া প্রতি কর্মদিবস সকাল ৭:০০ টায় শুরু করে। প্রথমে সে চা পান করতে করতে একটি ছোট ইংরেজি প্রবন্ধ পড়ে। এরপর সে তার উচ্চারণ যাচাই করার জন্য জোরে তিনটি বাক্য রেকর্ড করে। গতকাল সে ক্লান্ত অনুভব করছিল, তাই ঘুমানোর আগে সে কেবল শব্দভাণ্ডার কার্ডগুলো রিভিশন দিয়েছিল।',
  'q.beg-ex-11.explanation': 'শেষ বাক্যে স্পষ্টভাবে বলা হয়েছে যে সে ঘুমানোর আগে কেবল শব্দভাণ্ডার কার্ডগুলো রিভিশন দিয়েছিল।',
  'q.beg-ex-12.category': 'শব্দভাণ্ডার',
  'q.beg-ex-12.prompt': '"You don\'t have to print your ticket"-এর অর্থ কী?',
  'q.beg-ex-12.explanation': '"Don\'t have to" বোঝায় যে কোনো কিছু বাধ্যতামূলক নয় (ঐচ্ছিক)।',
};

const EXAM_CATEGORY_BN: Record<string, string> = {
  Grammar: 'ব্যাকরণ',
  Vocabulary: 'শব্দভাণ্ডার',
  Structure: 'বাক্য গঠন',
  Comprehension: 'বোধগম্যতা',
};

export function getBuiltinBengaliCurriculumPack(levelId: LevelId): Record<string, string> {
  const mods = MODULE_TITLES_BN[levelId];
  const out: Record<string, string> = {};
  for (const [idxStr, info] of Object.entries(mods)) {
    out[`mod:${idxStr}:title`] = info.title;
    out[`mod:${idxStr}:grammar`] = info.grammar;
  }
  if (levelId === 'beginner') {
    for (const [lessonId, info] of Object.entries(BEGINNER_M1_LESSONS_BN)) {
      out[`lesson:${lessonId}:title`] = info.title;
      out[`lesson:${lessonId}:objective`] = info.objective;
    }
  }
  return out;
}

export function getBuiltinBengaliLessonPack(lessonId: string): Record<string, string> {
  if (lessonId === 'beginner-1') {
    return { ...BEGINNER_LESSON_1_BN };
  }
  const m1 = BEGINNER_M1_LESSONS_BN[lessonId];
  if (m1) {
    return {
      'meta.moduleTitle': MODULE_TITLES_BN.beginner[1].title,
      'meta.title': m1.title,
      'meta.objective': m1.objective,
      'grammar.title': MODULE_TITLES_BN.beginner[1].grammar,
    };
  }
  return {};
}

export function getBuiltinBengaliExamPack(levelId: LevelId): Record<string, string> {
  if (levelId === 'beginner') {
    return { ...BEGINNER_EXAM_BN };
  }
  return {};
}

export function getBuiltinBengaliExamCategory(category: string): string | undefined {
  return EXAM_CATEGORY_BN[category];
}
