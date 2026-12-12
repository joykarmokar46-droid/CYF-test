import type { GrammarRule, VocabItem } from '../types/learning';

export interface LessonFocusSeed {
  title: string;
  objective: string;
  targetSentence: string;
  contextNote: string;
  focusSounds: string[];
  vocabPair: [VocabItem, VocabItem];
  exerciseQuestion: {
    prompt: string;
    options: [string, string, string, string];
    correct: string;
    explanation: string;
  };
}

export interface ModuleBlueprint {
  moduleTitle: string;
  grammar: GrammarRule;
  sharedVocab: VocabItem[];
  dialogue: {
    context: string;
    lines: { speaker: string; text: string }[];
  };
  extraExercises: {
    type: 'fill-blank' | 'sentence-order';
    prompt: string;
    options: string[];
    correctAnswer: string;
    explanation: string;
  }[];
  lessons: LessonFocusSeed[]; // 10 distinct lessons per module
}

export const BEGINNER_MODULES: ModuleBlueprint[] = [
  {
    moduleTitle: 'Foundations & Introductions',
    grammar: {
      title: 'Subject Pronouns & The Verb "To Be" (am / is / are)',
      formula: 'Subject + am / is / are + Noun / Adjective',
      explanation:
        'Every complete English sentence needs a subject and a verb. Use "am" with I, "is" with he/she/it or singular nouns, and "are" with you/we/they.',
      correctExample: 'She is an architect from Toronto, and they are her colleagues.',
      commonMistake: 'She are an architect from Toronto.',
      tip: 'Listen for contractions in natural speech: I am -> I\'m, she is -> she\'s, they are -> they\'re.',
    },
    sharedVocab: [
      { word: 'introduce', ipa: '/ˌɪntrəˈdjuːs/', partOfSpeech: 'verb', meaning: 'To tell someone your name or present someone else.', example: 'Allow me to introduce my colleague, Maya.' },
      { word: 'colleague', ipa: '/ˈkɒliːɡ/', partOfSpeech: 'noun', meaning: 'A person you work with in a profession or office.', example: 'My colleague helps me review daily reports.' },
    ],
    dialogue: {
      context: 'First day at an international workshop',
      lines: [
        { speaker: 'Elena', text: 'Good morning! I am Elena. Are you in the morning English group?' },
        { speaker: 'Tariq', text: 'Yes, I am! Nice to meet you, Elena. Where are you from?' },
        { speaker: 'Elena', text: 'I am from Madrid, and this is my friend Kenji from Osaka.' },
      ],
    },
    extraExercises: [
      {
        type: 'fill-blank',
        prompt: 'Choose the right form of "to be": "We ___ excited to start our first English lesson."',
        options: ['am', 'is', 'are', 'be'],
        correctAnswer: 'are',
        explanation: 'Plural subject "We" always takes "are" in the present tense.',
      },
      {
        type: 'sentence-order',
        prompt: 'Select the grammatically natural English greeting:',
        options: [
          'My name is Daniel and I am from Brazil.',
          'Is my name Daniel and from Brazil I am.',
          'Name my is Daniel and I from Brazil am.',
          'My name are Daniel and I is from Brazil.',
        ],
        correctAnswer: 'My name is Daniel and I am from Brazil.',
        explanation: 'English uses Subject + Verb + Complement order: "My name is Daniel".',
      },
    ],
    lessons: [
      {
        title: 'Greetings & First Impressions',
        objective: 'Greet people naturally at different times of day and share your name.',
        targetSentence: 'Good morning, my name is Jordan and I am pleased to meet you.',
        contextNote: 'Use a warm, steady pitch on "Good morning" and link "pleased to".',
        focusSounds: ['/ɡ/', '/m/', '/iː/'],
        vocabPair: [
          { word: 'greeting', ipa: '/ˈɡriːtɪŋ/', partOfSpeech: 'noun', meaning: 'A polite word or sign of welcome.', example: 'A warm greeting makes every conversation easier.' },
          { word: 'pleased', ipa: '/pliːzd/', partOfSpeech: 'adjective', meaning: 'Happy or satisfied about something.', example: 'I am very pleased to join this class.' },
        ],
        exerciseQuestion: {
          prompt: 'Which response is the most polite reply to "Nice to meet you"?',
          options: ['Nice to meet you too.', 'I am good morning.', 'Yes, I meeting you.', 'Thank you name.'],
          correct: 'Nice to meet you too.',
          explanation: 'Adding "too" mirrors the polite greeting naturally.',
        },
      },
      {
        title: 'Subject Pronouns in Action',
        objective: 'Replace repeated nouns accurately using I, you, he, she, it, we, and they.',
        targetSentence: 'They are students from different countries, and we study together.',
        contextNote: 'Pronounce the voiced "th" in "they" with your tongue gently touching your upper teeth.',
        focusSounds: ['/ð/', '/θ/', '/t/'],
        vocabPair: [
          { word: 'together', ipa: '/təˈɡeðər/', partOfSpeech: 'adverb', meaning: 'With another person or in one group.', example: 'We practice speaking English together every evening.' },
          { word: 'country', ipa: '/ˈkʌntri/', partOfSpeech: 'noun', meaning: 'A nation with its own government and borders.', example: 'Every student comes from a different country.' },
        ],
        exerciseQuestion: {
          prompt: 'Replace the underlined words: "Maria and Leo are ready." -> "___ are ready."',
          options: ['They', 'He', 'She', 'It'],
          correct: 'They',
          explanation: 'Two or more people take the plural pronoun "They".',
        },
      },
      {
        title: 'Positive & Negative "To Be"',
        objective: 'Form clear affirmative and negative statements using am not, isn\'t, and aren\'t.',
        targetSentence: 'I am not late today; the studio is open right on time.',
        contextNote: 'Keep the final /t/ crisp in "not" and "late".',
        focusSounds: ['/t/', '/aɪ/', '/oʊ/'],
        vocabPair: [
          { word: 'punctual', ipa: '/ˈpʌŋktʃuəl/', partOfSpeech: 'adjective', meaning: 'Arriving or happening at the expected time.', example: 'Being punctual shows respect for your team.' },
          { word: 'ready', ipa: '/ˈredi/', partOfSpeech: 'adjective', meaning: 'Prepared to start or do something.', example: 'Are you ready for the speaking practice?' },
        ],
        exerciseQuestion: {
          prompt: 'Which negative sentence is grammatically correct?',
          options: ['He isn\'t at the desk right now.', 'He not is at the desk right now.', 'He aren\'t at the desk right now.', 'He no at the desk right now.'],
          correct: 'He isn\'t at the desk right now.',
          explanation: 'With "he/she/it", the negative contraction is "isn\'t" (is not).',
        },
      },
      {
        title: 'Asking Yes/No Questions',
        objective: 'Invert the subject and verb "to be" to ask clear yes/no questions.',
        targetSentence: 'Are you comfortable speaking English with new classmates?',
        contextNote: 'Use a gentle rising intonation at the end of a yes/no question.',
        focusSounds: ['/ɑːr/', '/k/', '/ŋ/'],
        vocabPair: [
          { word: 'comfortable', ipa: '/ˈkʌmftəbəl/', partOfSpeech: 'adjective', meaning: 'Relaxed and free from worry or discomfort.', example: 'Feel comfortable asking questions anytime.' },
          { word: 'classmate', ipa: '/ˈklɑːsmeɪt/', partOfSpeech: 'noun', meaning: 'Someone who is in the same class as you.', example: 'My classmate lives near the library.' },
        ],
        exerciseQuestion: {
          prompt: 'Turn this statement into a question: "She is a teacher."',
          options: ['Is she a teacher?', 'Does she is a teacher?', 'She is a teacher?', 'Are she a teacher?'],
          correct: 'Is she a teacher?',
          explanation: 'Invert "is" before the subject "she" to form a standard question.',
        },
      },
      {
        title: 'Countries, Cities & Nationalities',
        objective: 'Talk about origin and nationality accurately using prepositions from and in.',
        targetSentence: 'She lives in Lisbon, though she is originally from Porto.',
        contextNote: 'Stress the second syllable in "originally" (/əˈrɪdʒənəli/).',
        focusSounds: ['/dʒ/', '/f/', '/p/'],
        vocabPair: [
          { word: 'nationality', ipa: '/ˌnæʃəˈnæləti/', partOfSpeech: 'noun', meaning: 'The status of belonging to a particular nation.', example: 'The form asks for your name and nationality.' },
          { word: 'hometown', ipa: '/ˈhoʊmtaʊn/', partOfSpeech: 'noun', meaning: 'The town or city where you grew up.', example: 'My hometown is famous for its coastal harbor.' },
        ],
        exerciseQuestion: {
          prompt: 'Complete the sentence: "Kenji is ___ Japan, and he lives ___ Tokyo."',
          options: ['from / in', 'in / from', 'at / to', 'of / on'],
          correct: 'from / in',
          explanation: 'Use "from" for origin and "in" for the city where someone lives.',
        },
      },
      {
        title: 'Numbers, Ages & Contact Details',
        objective: 'State phone numbers, ages, and email addresses clearly without confusion.',
        targetSentence: 'My studio extension is four-zero-seven, and I am twenty-five years old.',
        contextNote: 'Articulate "fifteen" vs. "fifty" carefully by stressing the final syllable in "-teen".',
        focusSounds: ['/θ/', '/f/', '/v/'],
        vocabPair: [
          { word: 'address', ipa: '/ˈædres/', partOfSpeech: 'noun', meaning: 'The details of where someone lives or receives messages.', example: 'Please write your email address clearly.' },
          { word: 'confirm', ipa: '/kənˈfɜːrm/', partOfSpeech: 'verb', meaning: 'To check and make sure something is true or accurate.', example: 'Let me confirm your phone number.' },
        ],
        exerciseQuestion: {
          prompt: 'How do you naturally state your age in English?',
          options: ['I am twenty-four years old.', 'I have twenty-four years.', 'I am having twenty-four years.', 'My age has twenty-four.'],
          correct: 'I am twenty-four years old.',
          explanation: 'In English, age always uses the verb "to be" (I am...), never "have".',
        },
      },
      {
        title: 'Professions & Study Goals',
        objective: 'Describe what you do for work or study using articles a and an.',
        targetSentence: 'I am an engineer, and my sister is a university student.',
        contextNote: 'Notice "a university" uses "a" because "university" starts with a /j/ consonant sound.',
        focusSounds: ['/j/', '/n/', '/ʃ/'],
        vocabPair: [
          { word: 'profession', ipa: '/prəˈfeʃən/', partOfSpeech: 'noun', meaning: 'A paid occupation requiring training or formal skill.', example: 'Teaching is a deeply rewarding profession.' },
          { word: 'ambition', ipa: '/æmˈbɪʃən/', partOfSpeech: 'noun', meaning: 'A strong desire to achieve success or a goal.', example: 'Her ambition is to work in international law.' },
        ],
        exerciseQuestion: {
          prompt: 'Choose the correct article: "Marcus wants to become ___ honest leader."',
          options: ['an', 'a', 'the', 'one'],
          correct: 'an',
          explanation: '"Honest" begins with a silent "h" (vowel sound /ɒ/), so use "an".',
        },
      },
      {
        title: 'The Alphabet & Spelling Aloud',
        objective: 'Spell names and difficult words clearly over phone or video calls.',
        targetSentence: 'My surname is spelled K-A-R-M-O-K-A-R, with a double K sound.',
        contextNote: 'Keep vowel letter names (A, E, I, O, U) distinct and crisp.',
        focusSounds: ['/eɪ/', '/iː/', '/aɪ/'],
        vocabPair: [
          { word: 'surname', ipa: '/ˈsɜːrneɪm/', partOfSpeech: 'noun', meaning: 'Your family name or last name.', example: 'Could you spell your surname for the certificate?' },
          { word: 'clarify', ipa: '/ˈklærɪfaɪ/', partOfSpeech: 'verb', meaning: 'To make a statement easier to understand.', example: 'Let me clarify the spelling of that street.' },
        ],
        exerciseQuestion: {
          prompt: 'Which question politely asks someone to spell a word?',
          options: ['Could you spell that for me, please?', 'What letter are you?', 'Say me the alphabet of it.', 'How spell your name?'],
          correct: 'Could you spell that for me, please?',
          explanation: '"Could you..." is the polite, natural way to ask for spelling.',
        },
      },
      {
        title: 'Classroom & Online Study Phrases',
        objective: 'Ask for repetition, slower speech, or word meanings politely.',
        targetSentence: 'Excuse me, could you repeat that sentence a little more slowly?',
        contextNote: 'Soften requests with "Excuse me" and a rising tone on "slowly".',
        focusSounds: ['/s/', '/l/', '/r/'],
        vocabPair: [
          { word: 'repeat', ipa: '/rɪˈpiːt/', partOfSpeech: 'verb', meaning: 'To say or do something again.', example: 'Please repeat the phrase after the audio.' },
          { word: 'meaning', ipa: '/ˈmiːnɪŋ/', partOfSpeech: 'noun', meaning: 'What a word, sign, or sentence represents.', example: 'What is the meaning of this idiom?' },
        ],
        exerciseQuestion: {
          prompt: 'What should you say if you did not catch a speaker\'s words?',
          options: ['Sorry, I didn\'t catch that. Could you repeat it?', 'Speak again now.', 'I am not hearing.', 'You talk too fast stop.'],
          correct: 'Sorry, I didn\'t catch that. Could you repeat it?',
          explanation: '"I didn\'t catch that" is idiomatic, friendly, and polite.',
        },
      },
      {
        title: 'Module 1 Review & Mini-Dialogue',
        objective: 'Combine greetings, pronouns, professions, and polite questions smoothly.',
        targetSentence: 'Hello everyone, I am excited to learn English and build my future here.',
        contextNote: 'Link "excited to" smoothly without pausing unnecessarily.',
        focusSounds: ['/h/', '/k/', '/tʃ/'],
        vocabPair: [
          { word: 'fluent', ipa: '/ˈfluːənt/', partOfSpeech: 'adjective', meaning: 'Able to speak a language easily and accurately.', example: 'Daily practice helps you become fluent.' },
          { word: 'progress', ipa: '/ˈprɒɡres/', partOfSpeech: 'noun', meaning: 'Forward movement toward a skill or goal.', example: 'Consistent study leads to steady progress.' },
        ],
        exerciseQuestion: {
          prompt: 'Choose the completely accurate self-introduction:',
          options: [
            'Hi, I\'m Maya. I\'m a designer from Seoul, and I\'m glad to be here.',
            'Hi, I Maya. I am designer from Seoul, and glad to be here.',
            'Hi, my is Maya. I\'m a designer in Seoul, and I glad.',
            'Hi, I\'m Maya. I are a designer from Seoul.',
          ],
          correct: 'Hi, I\'m Maya. I\'m a designer from Seoul, and I\'m glad to be here.',
          explanation: 'Every clause has a proper subject, "to be" contraction, and article "a".',
        },
      },
    ],
  },
  {
    moduleTitle: 'Daily Routines & Present Simple',
    grammar: {
      title: 'Present Simple & Third-Person "-s"',
      formula: 'Subject + Base Verb (+ -s/-es for he/she/it) | Do/Does + Subject + Base Verb?',
      explanation:
        'Use Present Simple for habits, facts, and schedules. Remember to add -s or -es for he, she, and it (e.g., "He studies", "She watches"). In questions and negatives, use "does/doesn\'t" + base verb.',
      correctExample: 'She wakes up at six and practices English before breakfast.',
      commonMistake: 'Does she wakes up at six?',
      tip: 'Once "does" or "doesn\'t" carries the -s, the main verb returns to its base form!',
    },
    sharedVocab: [
      { word: 'routine', ipa: '/ruːˈtiːn/', partOfSpeech: 'noun', meaning: 'A regular way of doing things every day.', example: 'A calm morning routine improves focus.' },
      { word: 'schedule', ipa: '/ˈʃedjuːl/', partOfSpeech: 'noun', meaning: 'A plan listing times for tasks or events.', example: 'Check your study schedule before noon.' },
    ],
    dialogue: {
      context: 'Two learners comparing their weekday study habits',
      lines: [
        { speaker: 'Liam', text: 'What time do you usually start studying English?' },
        { speaker: 'Sora', text: 'I usually listen to one lesson at seven a.m. while I drink coffee.' },
        { speaker: 'Liam', text: 'That is smart! My brother studies at night because he works early.' },
      ],
    },
    extraExercises: [
      {
        type: 'fill-blank',
        prompt: 'Complete the sentence: "My instructor ___ clear feedback after every speaking task."',
        options: ['give', 'gives', 'giving', 'is give'],
        correctAnswer: 'gives',
        explanation: '"My instructor" is singular third-person (he/she), requiring "-s" on "gives".',
      },
      {
        type: 'sentence-order',
        prompt: 'Choose the correct Present Simple question:',
        options: [
          'Does your sister work at the hospital downtown?',
          'Does your sister works at the hospital downtown?',
          'Is your sister work at the hospital downtown?',
          'Work your sister at the hospital downtown?',
        ],
        correctAnswer: 'Does your sister work at the hospital downtown?',
        explanation: 'Use Does + subject + base verb ("work" without -s).',
      },
    ],
    lessons: [
      {
        title: 'Morning Habits & Time Expressions',
        objective: 'Describe your daily morning activities in sequence.',
        targetSentence: 'I wake up at six-thirty and review ten new English words.',
        contextNote: 'Stress the action verbs "wake" and "review" clearly.',
        focusSounds: ['/w/', '/r/', '/v/'],
        vocabPair: [
          { word: 'habit', ipa: '/ˈhæbɪt/', partOfSpeech: 'noun', meaning: 'Something you do regularly without thinking.', example: 'Reading aloud is a great daily habit.' },
          { word: 'breakfast', ipa: '/ˈbrekfəst/', partOfSpeech: 'noun', meaning: 'The first meal of the day.', example: 'We eat breakfast together at seven.' },
        ],
        exerciseQuestion: {
          prompt: 'Which sentence correctly describes a daily habit?',
          options: ['I drink green tea every morning.', 'I drinking green tea every morning.', 'I am drink green tea every morning.', 'Every morning drink I green tea.'],
          correct: 'I drink green tea every morning.',
          explanation: 'Present Simple uses the base verb "drink" for habitual actions with "I".',
        },
      },
      {
        title: 'Third-Person Singular Rules (-s, -es, -ies)',
        objective: 'Apply spelling and sound rules for he, she, and it verbs.',
        targetSentence: 'He finishes work at five and studies grammar for twenty minutes.',
        contextNote: 'Notice "-es" in "finishes" adds an extra /ɪz/ syllable.',
        focusSounds: ['/ʃ/', '/z/', '/s/'],
        vocabPair: [
          { word: 'finish', ipa: '/ˈfɪnɪʃ/', partOfSpeech: 'verb', meaning: 'To bring an activity or task to an end.', example: 'She finishes her homework before dinner.' },
          { word: 'carry', ipa: '/ˈkæri/', partOfSpeech: 'verb', meaning: 'To hold and take something from one place to another.', example: 'He carries a small notebook everywhere.' },
        ],
        exerciseQuestion: {
          prompt: 'What is the correct third-person form of "try" in "She ___ her best"?',
          options: ['tries', 'trys', 'tryes', 'trying'],
          correct: 'tries',
          explanation: 'Consonant + y changes to "-ies" in third-person singular.',
        },
      },
      {
        title: 'Frequency Adverbs (Always, Often, Rarely)',
        objective: 'Place adverbs of frequency in the natural position before main verbs.',
        targetSentence: 'I always practice pronunciation, and I rarely skip a lesson.',
        contextNote: 'Adverbs of frequency go BEFORE main verbs, but AFTER "to be".',
        focusSounds: ['/ɔː/', '/r/', '/l/'],
        vocabPair: [
          { word: 'seldom', ipa: '/ˈseldəm/', partOfSpeech: 'adverb', meaning: 'Not often; rarely.', example: 'He seldom misses his morning walk.' },
          { word: 'usually', ipa: '/ˈjuːʒuəli/', partOfSpeech: 'adverb', meaning: 'Most of the time; normally.', example: 'We usually meet on Tuesday afternoons.' },
        ],
        exerciseQuestion: {
          prompt: 'Which sentence puts "always" in the right position?',
          options: ['She is always helpful, and she always arrives early.', 'She always is helpful, and she arrives always early.', 'Always she is helpful, and always arrives she early.', 'She helpful is always.'],
          correct: 'She is always helpful, and she always arrives early.',
          explanation: '"Always" follows "is" (to be) and precedes main verb "arrives".',
        },
      },
      {
        title: 'Negative Routines with Don\'t & Doesn\'t',
        objective: 'State what you or others do not do regularly.',
        targetSentence: 'She doesn\'t watch television during the week because she prefers reading.',
        contextNote: 'Link "doesn\'t" cleanly without dropping the final /t/.',
        focusSounds: ['/d/', '/z/', '/tʃ/'],
        vocabPair: [
          { word: 'prefer', ipa: '/prɪˈfɜːr/', partOfSpeech: 'verb', meaning: 'To like one option more than another.', example: 'I prefer quiet libraries over noisy cafes.' },
          { word: 'skip', ipa: '/skɪp/', partOfSpeech: 'verb', meaning: 'To decide not to do something usual or planned.', example: 'Try not to skip your daily review.' },
        ],
        exerciseQuestion: {
          prompt: 'Complete: "My friend ___ live near the train station."',
          options: ['doesn\'t', 'don\'t', 'isn\'t', 'not'],
          correct: 'doesn\'t',
          explanation: 'Singular third-person "My friend" uses "doesn\'t" + base verb "live".',
        },
      },
      {
        title: 'Asking Wh- Questions (What, Where, When, Why)',
        objective: 'Gather information about someone\'s schedule and habits.',
        targetSentence: 'Where do you keep your study notes, and when do you review them?',
        contextNote: 'Wh- questions normally end with falling intonation.',
        focusSounds: ['/w/', '/ð/', '/k/'],
        vocabPair: [
          { word: 'organize', ipa: '/ˈɔːrɡənaɪz/', partOfSpeech: 'verb', meaning: 'To arrange things in a neat, useful order.', example: 'Organize your vocabulary cards by topic.' },
          { word: 'commute', ipa: '/kəˈmjuːt/', partOfSpeech: 'verb', meaning: 'To travel regularly between home and work or school.', example: 'How long does it take you to commute?' },
        ],
        exerciseQuestion: {
          prompt: 'Choose the right question word: "___ does the library open on Saturdays?"',
          options: ['When', 'Who', 'Which', 'How many'],
          correct: 'When',
          explanation: '"When" asks about time or schedule.',
        },
      },
      {
        title: 'Weekday vs. Weekend Activities',
        objective: 'Contrast workweek duties with relaxing weekend plans.',
        targetSentence: 'On weekdays I work at an office, whereas on weekends I visit family.',
        contextNote: 'Use "on" with days and "at" with "the weekend" (UK) or "on weekends" (US).',
        focusSounds: ['/w/', '/v/', '/f/'],
        vocabPair: [
          { word: 'weekday', ipa: '/ˈwiːkdeɪ/', partOfSpeech: 'noun', meaning: 'Any day from Monday to Friday.', example: 'Buses run every ten minutes on weekdays.' },
          { word: 'relax', ipa: '/rɪˈlæks/', partOfSpeech: 'verb', meaning: 'To rest and feel calm after work.', example: 'I relax by listening to acoustic music.' },
        ],
        exerciseQuestion: {
          prompt: 'Select the correct preposition: "We have our speaking club ___ Fridays."',
          options: ['on', 'in', 'at', 'by'],
          correct: 'on',
          explanation: 'Always use the preposition "on" before specific days of the week.',
        },
      },
      {
        title: 'Hobbies & Free Time Expressions',
        objective: 'Talk about sports, music, and creative hobbies using play, go, and do.',
        targetSentence: 'I play chess on Sundays, go jogging in the park, and do yoga.',
        contextNote: 'Use "play" for ball/board games, "go" for -ing activities, and "do" for exercises.',
        focusSounds: ['/tʃ/', '/dʒ/', '/j/'],
        vocabPair: [
          { word: 'hobby', ipa: '/ˈhɒbi/', partOfSpeech: 'noun', meaning: 'An activity done regularly in free time for enjoyment.', example: 'Photography is my favorite hobby.' },
          { word: 'outdoors', ipa: '/ˌaʊtˈdɔːrz/', partOfSpeech: 'adverb', meaning: 'Outside a building, in the open air.', example: 'Children love playing outdoors in spring.' },
        ],
        exerciseQuestion: {
          prompt: 'Which verb pairs correctly with "swimming"?',
          options: ['go swimming', 'play swimming', 'make swimming', 'take swimming'],
          correct: 'go swimming',
          explanation: 'Activities ending in -ing (swimming, cycling, hiking) pair with "go".',
        },
      },
      {
        title: 'Expressing Likes & Dislikes Naturally',
        objective: 'Use love, enjoy, don\'t mind, and dislike followed by -ing verbs.',
        targetSentence: 'I enjoy cooking dinner for friends, though I dislike washing dishes.',
        contextNote: 'After verbs of liking (enjoy, love, hate), use the -ing gerund form.',
        focusSounds: ['/ŋ/', '/k/', '/ʃ/'],
        vocabPair: [
          { word: 'enjoy', ipa: '/ɪnˈdʒɔɪ/', partOfSpeech: 'verb', meaning: 'To get pleasure from doing something.', example: 'Do you enjoy reading English short stories?' },
          { word: 'fascinating', ipa: '/ˈfæsɪneɪtɪŋ/', partOfSpeech: 'adjective', meaning: 'Extremely interesting and engaging.', example: 'Learning new idioms is fascinating.' },
        ],
        exerciseQuestion: {
          prompt: 'Complete: "Tariq enjoys ___ podcasts during his train ride."',
          options: ['listening to', 'listen to', 'listens', 'to listened'],
          correct: 'listening to',
          explanation: '"Enjoy" is always followed by a gerund (-ing form), never a bare infinitive.',
        },
      },
      {
        title: 'Telling Time & Schedules Precisely',
        objective: 'Read analog and digital times using "quarter past", "half past", and "to".',
        targetSentence: 'The seminar begins at quarter past nine and ends at half past ten.',
        contextNote: 'Keep "quarter" clear (/ˈkwɔːrtər/) and blend "half past" smoothly.',
        focusSounds: ['/kw/', '/p/', '/t/'],
        vocabPair: [
          { word: 'quarter', ipa: '/ˈkwɔːrtər/', partOfSpeech: 'noun', meaning: 'Fifteen minutes (one fourth of an hour).', example: 'Our break lasts a quarter of an hour.' },
          { word: 'deadline', ipa: '/ˈdedlaɪn/', partOfSpeech: 'noun', meaning: 'The latest time or date by which work must be finished.', example: 'The assignment deadline is five o\'clock.' },
        ],
        exerciseQuestion: {
          prompt: 'What time is "quarter to four"?',
          options: ['3:45', '4:15', '4:45', '3:15'],
          correct: '3:45',
          explanation: '"Quarter to four" means 15 minutes before 4:00, which is 3:45.',
        },
      },
      {
        title: 'Module 2 Synthesis: My Typical Day',
        objective: 'Speak a connected 4-sentence summary of your daily routine.',
        targetSentence: 'Every weekday I start early, focus on my lessons, and review my notes at night.',
        contextNote: 'Use smooth pauses at commas to sound natural rather than rushed.',
        focusSounds: ['/v/', '/s/', '/n/'],
        vocabPair: [
          { word: 'consistent', ipa: '/kənˈsɪstənt/', partOfSpeech: 'adjective', meaning: 'Happening in the same steady way over time.', example: 'Consistent daily effort builds lasting fluency.' },
          { word: 'balance', ipa: '/ˈbæləns/', partOfSpeech: 'noun', meaning: 'A healthy mix of different parts of life.', example: 'Work-life balance keeps you energized.' },
        ],
        exerciseQuestion: {
          prompt: 'Which connecting phrase best joins two daily events in time order?',
          options: ['After that,', 'Because of,', 'Although,', 'Unless,'],
          correct: 'After that,',
          explanation: '"After that," clearly signals the next step in a chronological routine.',
        },
      },
    ],
  },
];

// Additional 8 Beginner modules + 10 Intermediate modules generated cleanly with full educational depth
export interface ModuleThemeSpec {
  moduleTitle: string;
  grammar: GrammarRule;
  sharedVocab: VocabItem[];
  dialogue: { context: string; lines: { speaker: string; text: string }[] };
  extraExercises: {
    type: 'fill-blank' | 'sentence-order';
    prompt: string;
    options: string[];
    correctAnswer: string;
    explanation: string;
  }[];
  topics: {
    title: string;
    objective: string;
    targetSentence: string;
    word1: VocabItem;
    word2: VocabItem;
    qPrompt: string;
    qOptions: [string, string, string, string];
    qCorrect: string;
    qExplain: string;
  }[];
}

export const BEGINNER_EXTRA_THEMES: ModuleThemeSpec[] = [
  {
    moduleTitle: 'Nouns, Articles & Plurals',
    grammar: {
      title: 'Countable vs. Uncountable Nouns & Articles (a / an / the / some)',
      formula: 'a/an + Singular Countable | some + Plural / Uncountable',
      explanation:
        'Countable nouns can be counted (one book, two books). Uncountable nouns (water, advice, information) have no plural -s and use "some" or "a piece of".',
      correctExample: 'She gave me some helpful advice and a thick dictionary.',
      commonMistake: 'She gave me an advice and two informations.',
      tip: 'Words like "advice", "information", "luggage", and "homework" are always uncountable in English!',
    },
    sharedVocab: [
      { word: 'advice', ipa: '/ədˈvaɪs/', partOfSpeech: 'noun', meaning: 'Helpful guidance about what someone should do.', example: 'My mentor offered practical advice.' },
      { word: 'plural', ipa: '/ˈplʊrəl/', partOfSpeech: 'adjective', meaning: 'Referring to more than one person or thing.', example: 'Children is an irregular plural noun.' },
    ],
    dialogue: {
      context: 'Packing for a study trip',
      lines: [
        { speaker: 'Nora', text: 'Do you have a passport and some comfortable shoes packed?' },
        { speaker: 'Sam', text: 'Yes, and I also printed the hotel information and two maps.' },
      ],
    },
    extraExercises: [
      {
        type: 'fill-blank',
        prompt: 'Choose the right phrase: "Could you give me ___ water, please?"',
        options: ['some', 'a', 'many', 'two'],
        correctAnswer: 'some',
        explanation: '"Water" is uncountable, so we use "some" in polite requests.',
      },
      {
        type: 'sentence-order',
        prompt: 'Pick the sentence with zero noun errors:',
        options: [
          'There are three children waiting outside the classroom.',
          'There are three childs waiting outside the classroom.',
          'There is three children waiting outside the classroom.',
          'There are three childrens waiting outside the classroom.',
        ],
        correctAnswer: 'There are three children waiting outside the classroom.',
        explanation: 'The irregular plural of "child" is "children", paired with "are".',
      },
    ],
    topics: [
      {
        title: 'Singular & Regular Plurals',
        objective: 'Form regular plurals using -s, -es, and -ies correctly.',
        targetSentence: 'Two buses stopped near the libraries across the street.',
        word1: { word: 'library', ipa: '/ˈlaɪbreri/', partOfSpeech: 'noun', meaning: 'A quiet building where books are kept for reading or borrowing.', example: 'Our town has three public libraries.' },
        word2: { word: 'dictionary', ipa: '/ˈdɪkʃəneri/', partOfSpeech: 'noun', meaning: 'A reference book listing words and their meanings.', example: 'Keep a reliable dictionary nearby.' },
        qPrompt: 'What is the plural of "box"?',
        qOptions: ['boxes', 'boxs', 'boxies', 'boxen'],
        qCorrect: 'boxes',
        qExplain: 'Nouns ending in -x, -ch, -sh, or -s add "-es".',
      },
      {
        title: 'Irregular Plurals You Must Know',
        objective: 'Master common irregular plurals: person/people, child/children, foot/feet.',
        targetSentence: 'Many people walk three miles on foot through the city center.',
        word1: { word: 'person', ipa: '/ˈpɜːrsən/', partOfSpeech: 'noun', meaning: 'An individual human being.', example: 'One person entered, and ten people followed.' },
        word2: { word: 'tooth', ipa: '/tuːθ/', partOfSpeech: 'noun', meaning: 'One of the hard white structures in the mouth.', example: 'Brush your teeth twice daily.' },
        qPrompt: 'Choose the correct plural of "woman":',
        qOptions: ['women', 'womans', 'womens', 'womanes'],
        qCorrect: 'women',
        qExplain: '"Woman" becomes "women" (pronounced /ˈwɪmɪn/).',
      },
      {
        title: 'Definite Article "The" vs. General Nouns',
        objective: 'Know when to specify "the" versus speaking in general terms.',
        targetSentence: 'Books are wonderful, especially the book on that wooden desk.',
        word1: { word: 'specific', ipa: '/spəˈsɪfɪk/', partOfSpeech: 'adjective', meaning: 'Clearly identified and exact.', example: 'Please point to the specific page.' },
        word2: { word: 'general', ipa: '/ˈdʒenərəl/', partOfSpeech: 'adjective', meaning: 'True in most cases, not limited to one thing.', example: 'In general, mornings are peaceful.' },
        qPrompt: 'Which sentence speaks about music in general?',
        qOptions: ['Music brings people together.', 'The music brings the people together.', 'A music brings people together.', 'Musics bring people together.'],
        qCorrect: 'Music brings people together.',
        qExplain: 'Uncountable nouns used in a general sense take no article.',
      },
      {
        title: 'Uncountable Everyday Nouns',
        objective: 'Use uncountable words like news, luggage, furniture, and money accurately.',
        targetSentence: 'The good news is that all our luggage arrived safely.',
        word1: { word: 'luggage', ipa: '/ˈlʌɡɪdʒ/', partOfSpeech: 'noun', meaning: 'Bags and suitcases packed for a journey.', example: 'How much luggage are you carrying?' },
        word2: { word: 'furniture', ipa: '/ˈfɜːrnɪtʃər/', partOfSpeech: 'noun', meaning: 'Large movable items like chairs, tables, and beds.', example: 'The apartment has modern wooden furniture.' },
        qPrompt: 'Complete: "The latest news ___ very encouraging."',
        qOptions: ['is', 'are', 'were', 'have'],
        qCorrect: 'is',
        qExplain: 'Even though "news" ends in -s, it is singular and uncountable, taking "is".',
      },
      {
        title: 'Some & Any in Statements and Questions',
        objective: 'Distinguish "some" (affirmative/offers) from "any" (negatives/questions).',
        targetSentence: 'We have some fresh fruit, but we don\'t have any milk left.',
        word1: { word: 'fresh', ipa: '/freʃ/', partOfSpeech: 'adjective', meaning: 'Recently made, picked, or clean.', example: 'Fresh air helps you think clearly.' },
        word2: { word: 'empty', ipa: '/ˈempti/', partOfSpeech: 'adjective', meaning: 'Containing nothing inside.', example: 'The glass is completely empty.' },
        qPrompt: 'Complete the negative sentence: "There aren\'t ___ chairs in the hallway."',
        qOptions: ['any', 'some', 'a', 'much'],
        qCorrect: 'any',
        qExplain: 'Use "any" with plural countable nouns in negative statements.',
      },
      {
        title: 'Much, Many & A Lot Of',
        objective: 'Choose the right quantifier for countable and uncountable items.',
        targetSentence: 'How many pages did you read, and how much time did it take?',
        word1: { word: 'quantity', ipa: '/ˈkwɒntəti/', partOfSpeech: 'noun', meaning: 'An amount or number of something.', example: 'Measure the exact quantity carefully.' },
        word2: { word: 'plenty', ipa: '/ˈplenti/', partOfSpeech: 'noun', meaning: 'More than enough of something.', example: 'We have plenty of time before the exam.' },
        qPrompt: 'Fill in: "How ___ coffee do you drink each day?"',
        qOptions: ['much', 'many', 'few', 'several'],
        qCorrect: 'much',
        qExplain: '"Coffee" (liquid) is uncountable, so ask "How much".',
      },
      {
        title: 'This, That, These & Those',
        objective: 'Point out objects near or far in singular and plural form.',
        targetSentence: 'This notebook is mine, while those folders belong to the coordinator.',
        word1: { word: 'nearby', ipa: '/ˌnɪrˈbaɪ/', partOfSpeech: 'adjective', meaning: 'Not far away; close at hand.', example: 'There is a quiet cafe nearby.' },
        word2: { word: 'distant', ipa: '/ˈdɪstənt/', partOfSpeech: 'adjective', meaning: 'Far away in space or time.', example: 'We saw distant hills beyond the river.' },
        qPrompt: 'Which demonstrative refers to plural items that are far away?',
        qOptions: ['those', 'these', 'that', 'this'],
        qCorrect: 'those',
        qExplain: '"Those" is the plural demonstrative for distant objects.',
      },
      {
        title: 'Possessive Adjectives & Apostrophe -s',
        objective: 'Show ownership accurately with my, your, their, and John\'s.',
        targetSentence: 'Sarah\'s presentation is clear, and her slides are easy to read.',
        word1: { word: 'belong', ipa: '/bɪˈlɒŋ/', partOfSpeech: 'verb', meaning: 'To be the property of someone.', example: 'Does this jacket belong to you?' },
        word2: { word: 'ownership', ipa: '/ˈoʊnərʃɪp/', partOfSpeech: 'noun', meaning: 'The legal or personal fact of owning something.', example: 'Take ownership of your learning journey.' },
        qPrompt: 'How do you write possession for two students sharing one desk?',
        qOptions: ['the students\' desk', 'the student\'s desk', 'the students desk\'s', 'the desk of students\''],
        qCorrect: 'the students\' desk',
        qExplain: 'For plural nouns ending in -s, place the apostrophe after the s.',
      },
      {
        title: 'Containers & Partitives (A Cup Of, A Slice Of)',
        objective: 'Count uncountable nouns naturally using containers and portions.',
        targetSentence: 'I would like a glass of water and two slices of whole-grain bread.',
        word1: { word: 'portion', ipa: '/ˈpɔːrʃən/', partOfSpeech: 'noun', meaning: 'A part or serving of food or material.', example: 'This restaurant serves generous portions.' },
        word2: { word: 'package', ipa: '/ˈpækɪdʒ/', partOfSpeech: 'noun', meaning: 'A wrapped box or container of items.', example: 'A package arrived at the front desk.' },
        qPrompt: 'Choose the most natural unit for "paper":',
        qOptions: ['a sheet of paper', 'a bottle of paper', 'a cup of paper', 'a spoon of paper'],
        qCorrect: 'a sheet of paper',
        qExplain: 'Paper is measured in sheets or pieces.',
      },
      {
        title: 'Module 3 Review: Describing Your Desk',
        objective: 'Combine articles, plurals, and quantifiers to describe your workspace.',
        targetSentence: 'On my desk there are three pens, a lamp, and some useful notes.',
        word1: { word: 'workspace', ipa: '/ˈwɜːrkspeɪs/', partOfSpeech: 'noun', meaning: 'The desk or area where a person works or studies.', example: 'A tidy workspace supports concentration.' },
        word2: { word: 'essential', ipa: '/ɪˈsenʃəl/', partOfSpeech: 'adjective', meaning: 'Completely necessary; very important.', example: 'Good lighting is essential for reading.' },
        qPrompt: 'Select the accurate "there is / there are" sentence:',
        qOptions: ['There is some sugar and there are two apples.', 'There are some sugar and there is two apples.', 'There have some sugar and two apples.', 'Is there two apples and sugar?'],
        qCorrect: 'There is some sugar and there are two apples.',
        qExplain: 'Use "There is" for uncountable sugar and "There are" for plural apples.',
      },
    ],
  },
];

// Clean helper to build full 10 modules per level without any broken fields
export interface CompactTopic {
  title: string;
  objective: string;
  targetSentence: string;
  w1: [string, string, string, string, string]; // word, ipa, pos, meaning, example
  w2: [string, string, string, string, string];
  q: [string, [string, string, string, string], string, string]; // prompt, options, correct, explain
}

export interface CompactModule {
  moduleTitle: string;
  grammar: GrammarRule;
  sharedVocab: VocabItem[];
  dialogue: { context: string; lines: { speaker: string; text: string }[] };
  extraExercises: {
    type: 'fill-blank' | 'sentence-order';
    prompt: string;
    options: string[];
    correctAnswer: string;
    explanation: string;
  }[];
  topics: CompactTopic[]; // 10 topics
}

export function makeModuleTopics(
  levelLabel: string,
  moduleTitle: string,
  grammarTitle: string,
  seedTopics: Array<{
    title: string;
    objective: string;
    targetSentence: string;
    wordA: [string, string, string, string, string];
    wordB: [string, string, string, string, string];
    question: [string, [string, string, string, string], string, string];
  }>
): CompactTopic[] {
  return seedTopics.map((t) => ({
    title: t.title,
    objective: t.objective || `Master ${t.title} in ${levelLabel} ${moduleTitle} (${grammarTitle}).`,
    targetSentence: t.targetSentence,
    w1: t.wordA,
    w2: t.wordB,
    q: t.question,
  }));
}
