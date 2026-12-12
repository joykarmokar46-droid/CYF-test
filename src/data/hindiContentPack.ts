import type { LevelId } from '../types/learning';

const MODULE_TITLES_HI: Record<LevelId, Record<number, { title: string; grammar: string }>> = {
  beginner: {
    1: {
      title: 'परिचय और दैनिक अभिवादन',
      grammar: 'Subject Pronouns और "To Be" क्रिया (am / is / are)',
    },
    2: {
      title: 'दैनिक दिनचर्या और Present Simple',
      grammar: 'Present Simple और Third-Person "-s" नियम',
    },
    3: {
      title: 'संज्ञा, Articles और बहुवचन',
      grammar: 'गणनीय व अगणनीय संज्ञा और Articles (a / an / the / some)',
    },
    4: {
      title: 'संबंधबोधक अव्यय, स्थान और दिशा',
      grammar: 'स्थान व समय के Preposition (in, on, at, next to, between)',
    },
    5: {
      title: 'वर्तमान में जारी कार्य: Present Continuous',
      grammar: 'Present Continuous (am / is / are + verb-ing)',
    },
    6: {
      title: 'बीती कहानियां और घटनाएं: Past Simple',
      grammar: 'Past Simple: नियमित (-ed) व अनियमित क्रियाएं + Did / Didn\'t',
    },
    7: {
      title: 'भविष्य की योजनाएं और विनम्र अनुरोध',
      grammar: 'Going To, Will और Would Like / Could You का उपयोग',
    },
    8: {
      title: 'विशेषण, तुलना और विवरण',
      grammar: 'Comparatives (-er / more) और Superlatives (the -est / the most)',
    },
    9: {
      title: 'रोजमर्रा की स्थितियां: खरीदारी, स्वास्थ्य और भोजन',
      grammar: 'व्यावहारिक Modals और Quantifiers (Need to, Have to, How much / How many)',
    },
    10: {
      title: 'वाक्य जोड़ना और शुरुआती कैपस्टोन',
      grammar: 'समुच्चयबोधक और वर्तमान-भूत प्रवाह (and, but, so, because, although)',
    },
  },
  intermediate: {
    1: {
      title: 'Present Perfect और जीवन के अनुभव',
      grammar: 'Present Perfect बनाम Past Simple (have/has + V3)',
    },
    2: {
      title: 'कथावाचन काल और कहानी सुनाना',
      grammar: 'Past Simple, Past Continuous और Past Perfect',
    },
    3: {
      title: 'अनिवार्यता, सलाह और अनुमान के Modals',
      grammar: 'Must, Have To, Should, Ought To, Might और Can\'t',
    },
    4: {
      title: 'शर्त आधारित वाक्य और काल्पनिक परिदृश्य',
      grammar: 'Zero, First और Second Conditionals (If + Present/Past)',
    },
    5: {
      title: 'Passive Voice और प्रक्रिया समझाना',
      grammar: 'विभिन्न कालों में Passive Voice (be + Past Participle)',
    },
    6: {
      title: 'असली बातचीत में Phrasal Verbs',
      grammar: 'विभाज्य और अविभाज्य Phrasal Verbs',
    },
    7: {
      title: 'प्रत्यक्ष से अप्रत्यक्ष कथन (Reported Speech)',
      grammar: 'Reported Statements, Questions और Requests (काल परिवर्तन)',
    },
    8: {
      title: 'Relative Clauses और जटिल वाक्य निर्माण',
      grammar: 'Defining और Non-Defining Relative Clauses (Who, Which, That, Whose, Where)',
    },
    9: {
      title: 'कार्यस्थल संवाद, इंटरव्यू और तर्क',
      grammar: 'पेशेवर लहजा, Collocations और संवाद संयोजक',
    },
    10: {
      title: 'मुहावरे, प्रवाह और मध्यम कैपस्टोन',
      grammar: 'स्वाभाविक Idioms, Gerunds बनाम Infinitives और गेट परीक्षा तैयारी',
    },
  },
  expert: {
    1: {
      title: 'Third और Mixed Conditionals',
      grammar: 'काल्पनिक अतीत और समय-मिश्रित Conditionals',
    },
    2: {
      title: 'Negative Inversion और Cleft प्रभावशाली वाक्य',
      grammar: 'Negative Adverbials और It-/What- Cleft संरचना',
    },
    3: {
      title: 'Participle Clauses और संक्षिप्त शैली',
      grammar: 'Present, Past और Perfect Participle Clauses',
    },
    4: {
      title: 'Subjunctive Mood और औपचारिक अभिव्यक्ति',
      grammar: 'Mandative Subjunctive, औपचारिक निर्देश और अकादमिक लहजा',
    },
    5: {
      title: 'अकादमिक और सटीक शब्दावली',
      grammar: 'उच्च-स्तरीय C1 क्रियाएं, संज्ञाएं और सूक्ष्म अर्थ भेद',
    },
    6: {
      title: 'संतुलित अभिव्यक्ति (Hedging) और आलोचनात्मक विश्लेषण',
      grammar: 'Epistemic Modality, Hedging और संतुलित तर्क',
    },
    7: {
      title: 'स्वाभाविक मुहावरे और नेटिव शब्द-युग्म',
      grammar: 'उच्च-स्तरीय Idioms, रूपक और स्वाभाविक Phrasal बदलाव',
    },
    8: {
      title: 'जटिल उपवाक्य और Ellipsis',
      grammar: 'Ellipsis, Substitution और लंबे वाक्यों की सुसंगति',
    },
    9: {
      title: 'प्रभावशाली वक्तृत्व और समालोचना',
      grammar: 'अलंकारिक तकनीक, समानांतर संरचना और प्रमाण संयोजन',
    },
    10: {
      title: 'विशेषज्ञ कैपस्टोन और गेट तैयारी',
      grammar: 'C1 समग्र व्याकरण, शब्दावली और प्रवाह मूल्यांकन',
    },
  },
  advanced: {
    1: {
      title: 'कार्यकारी ब्रीफिंग और उच्चस्तरीय संवाद',
      grammar: 'BLUF संरचना (मुख्य बात सबसे पहले) और निर्णायक वाक्य निर्माण',
    },
    2: {
      title: 'रणनीतिक वार्ता और कूटनीति',
      grammar: 'शर्त आधारित सौदेबाजी, विनम्र अस्वीकृति और पारस्परिक लाभ की भाषा',
    },
    3: {
      title: 'कानूनी, नीतिगत और अनुबंधात्मक सटीकता',
      grammar: 'सटीक Modal (Shall बनाम Must बनाम May) और स्पष्ट परिभाषाएं',
    },
    4: {
      title: 'तकनीकी और शोध संश्लेषण',
      grammar: 'कारण-प्रभाव श्रृंखला, कार्यकारी सारांश और जटिल प्रणाली व्याख्या',
    },
    5: {
      title: 'अंतर-सांस्कृतिक नेतृत्व और टीम तालमेल',
      grammar: 'समावेशी प्रस्तुति, कार्य सौंपना और वैश्विक संवाद',
    },
    6: {
      title: 'संकट प्रबंधन, मीडिया और कठिन प्रश्नोत्तर',
      grammar: 'ब्रिजिंग तकनीक, संतुलित पारदर्शिता और सार्वजनिक जवाबदेही',
    },
    7: {
      title: 'प्रभावशाली प्रस्तुति और कहानी बुनना',
      grammar: 'कथा प्रवाह, आवाज़ का उतार-चढ़ाव और श्रोता जुड़ाव',
    },
    8: {
      title: 'संपादकीय और विश्लेषणात्मक लेखन दक्षता',
      grammar: 'व्हाइट पेपर, दीर्घ लेखन सुसंगति और शैलीगत उत्कृष्टता',
    },
    9: {
      title: 'उच्चारण निपुणता, लय और परिष्कृत वाक् शैली',
      grammar: 'स्वराघात बदलाव, स्वर उतार-चढ़ाव, संयुक्त ध्वनि और स्पष्टता',
    },
    10: {
      title: 'प्रोफेशनल फ्लुएंसी कैपस्टोन और प्रमाणन',
      grammar: 'संपूर्ण 400-पाठ समन्वय और अंतिम C2 दक्षता तत्परता',
    },
  },
};

const BEGINNER_M1_LESSONS_HI: Record<string, { title: string; objective: string }> = {
  'beginner-1': {
    title: 'अभिवादन और पहला परिचय',
    objective: 'दिन के अलग-अलग समय पर लोगों का स्वाभाविक रूप से अभिवादन करें और अपना नाम बताएं।',
  },
  'beginner-2': {
    title: 'व्यावहारिक Subject Pronouns',
    objective: 'एक ही संज्ञा को दोहराए बिना सही ढंग से I, you, he, she, it, we और they का उपयोग करें।',
  },
  'beginner-3': {
    title: 'सकारात्मक और नकारात्मक "To Be"',
    objective: 'am not, isn\'t और aren\'t के साथ स्पष्ट सकारात्मक और नकारात्मक वाक्य बनाएं।',
  },
  'beginner-4': {
    title: 'हाँ/नहीं प्रश्न पूछना',
    objective: 'स्पष्ट हाँ/नहीं प्रश्न बनाने के लिए कर्ता (subject) और "to be" क्रिया का स्थान बदलें।',
  },
  'beginner-5': {
    title: 'देश, शहर और राष्ट्रीयता',
    objective: 'from और in का सही उपयोग करके अपने शहर व देश के बारे में सटीक जानकारी दें।',
  },
  'beginner-6': {
    title: 'संख्याएं, उम्र और संपर्क जानकारी',
    objective: 'बिना किसी भ्रम के फ़ोन नंबर, उम्र और ईमेल पता स्पष्ट रूप से बोलें।',
  },
  'beginner-7': {
    title: 'पेशा और पढ़ाई के लक्ष्य',
    objective: 'a और an आर्टिकल का सही उपयोग करते हुए अपने काम या पढ़ाई के बारे में बताएं।',
  },
  'beginner-8': {
    title: 'वर्णमाला और बोलकर वर्तनी (Spelling)',
    objective: 'फ़ोन या वीडियो कॉल पर नाम और कठिन शब्दों की स्पेलिंग स्पष्ट बताएं।',
  },
  'beginner-9': {
    title: 'कक्षा और ऑनलाइन अध्ययन वाक्यांश',
    objective: 'विनम्रता से बात दोहराने, धीरे बोलने या शब्दों का अर्थ पूछने के लिए अनुरोध करें।',
  },
  'beginner-10': {
    title: 'मॉड्यूल 1 समीक्षा और छोटा संवाद',
    objective: 'अभिवादन, सर्वनाम, पेशे और विनम्र प्रश्नों को सहज बातचीत में एक साथ प्रयोग करें।',
  },
  'beginner-11': {
    title: 'सुबह की आदतें और समय के वाक्यांश',
    objective: 'क्रम से अपनी रोज की सुबह की दिनचर्या का अंग्रेजी में वर्णन करें।',
  },
  'beginner-12': {
    title: 'Third-Person Singular नियम (-s, -es, -ies)',
    objective: 'he, she और it के साथ क्रिया की वर्तनी और उच्चारण के नियमों का सही प्रयोग करें।',
  },
  'beginner-13': {
    title: 'आवृत्ति क्रियाविशेषण (Always, Often, Rarely)',
    objective: 'मुख्य क्रिया से पहले सही स्थान पर frequency adverbs का उपयोग करें।',
  },
  'beginner-14': {
    title: 'Don\'t और Doesn\'t के साथ नकारात्मक दिनचर्या',
    objective: 'स्पष्ट बताएं कि आप या अन्य लोग नियमित रूप से क्या नहीं करते हैं।',
  },
  'beginner-15': {
    title: 'Wh- प्रश्न पूछना (What, Where, When, Why)',
    objective: 'किसी के समय और दैनिक आदतों के बारे में जरूरी जानकारी पूछें।',
  },
  'beginner-16': {
    title: 'कामकाजी दिन बनाम सप्ताहांत की गतिविधियाँ',
    objective: 'सप्ताह के दिनों की जिम्मेदारियों की तुलना सप्ताहांत की योजनाओं से करें।',
  },
  'beginner-17': {
    title: 'शौक और खाली समय की अभिव्यक्तियां',
    objective: 'play, go और do का उपयोग करके खेल, संगीत और रचनात्मक शौक पर बात करें।',
  },
  'beginner-18': {
    title: 'स्वाभाविक रूप से पसंद और नापसंद बताना',
    objective: 'love, enjoy, don\'t mind और dislike के बाद verb-ing का सही उपयोग करें।',
  },
  'beginner-19': {
    title: 'सटीक समय बताना और समय-सारणी',
    objective: '"quarter past", "half past" और "to" का उपयोग करके घड़ी और डिजिटल समय बताएं।',
  },
  'beginner-20': {
    title: 'मॉड्यूल 2 अभ्यास: मेरा एक सामान्य दिन',
    objective: 'अपनी दैनिक दिनचर्या पर जुड़े हुए 4 वाक्यों में आत्मविश्वास से बोलें।',
  },
};

const BEGINNER_LESSON_1_HI: Record<string, string> = {
  'meta.moduleTitle': 'परिचय और दैनिक अभिवादन',
  'meta.title': 'अभिवादन और पहला परिचय',
  'meta.objective': 'दिन के अलग-अलग समय पर लोगों का स्वाभाविक रूप से अभिवादन करें और अपना नाम बताएं।',
  'grammar.title': 'Subject Pronouns और "To Be" क्रिया (am / is / are)',
  'grammar.explanation':
    'हर पूर्ण अंग्रेजी वाक्य में एक कर्ता (subject) और एक क्रिया (verb) होनी चाहिए। "I" के साथ "am", "he/she/it" या एकवचन संज्ञा के साथ "is", तथा "you/we/they" के साथ "are" का उपयोग करें।',
  'grammar.correctExample': 'वह टोरंटो से एक आर्किटेक्ट हैं, और वे उनके सहकर्मी हैं।',
  'grammar.tip':
    'स्वाभाविक बातचीत में संक्षिप्त रूपों को सुनें और बोलें: I am -> I\'m, she is -> she\'s, they are -> they\'re।',
  'dialogue.context': 'अंतर्राष्ट्रीय कार्यशाला का पहला दिन',
  'speak.contextNote': '"Good morning" बोलते समय सहज व विनम्र स्वर रखें और "pleased to" शब्दों को मिलाकर साफ बोलें।',
  'speak.targetSentence': 'सुप्रभात, मेरा नाम जॉर्डन है और आपसे मिलकर मुझे बहुत खुशी हुई।',
  'vocab.0.wordMeaning': 'स्वागत करने का विनम्र और मित्रवत शब्द या इशारा।',
  'vocab.0.partOfSpeech': 'संज्ञा (noun)',
  'vocab.0.example': 'एक आत्मीय अभिवादन हर बातचीत को आसान बना देता है।',
  'vocab.1.wordMeaning': 'किसी बात से खुश या संतुष्ट होना।',
  'vocab.1.partOfSpeech': 'विशेषण (adjective)',
  'vocab.1.example': 'इस कक्षा में शामिल होकर मुझे बहुत खुशी हो रही है।',
  'vocab.2.wordMeaning': 'अपना नाम बताना या किसी अन्य व्यक्ति से मिलवाना।',
  'vocab.2.partOfSpeech': 'क्रिया (verb)',
  'vocab.2.example': 'कृपया मुझे अपनी सहकर्मी माया से परिचय कराने दें।',
  'vocab.3.wordMeaning': 'वह व्यक्ति जो आपके साथ काम करता है (सहकर्मी)।',
  'vocab.3.partOfSpeech': 'संज्ञा (noun)',
  'vocab.3.example': 'मेरे सहकर्मी दैनिक रिपोर्ट की समीक्षा करने में मेरी मदद करते हैं।',
  'dialogue.line.0': 'सुप्रभात! मैं एलेना हूँ। क्या आप सुबह के अंग्रेजी समूह में हैं?',
  'dialogue.line.1': 'जी हाँ, मैं हूँ! आपसे मिलकर अच्छा लगा, एलेना। आप कहाँ से हैं?',
  'dialogue.line.2': 'मैं मैड्रिड से हूँ, और यह ओसाका से मेरे मित्र केंजी हैं।',
  'ex.0.prompt': '"Nice to meet you" का सबसे विनम्र और स्वाभाविक उत्तर क्या है?',
  'ex.0.explanation': 'अंत में "too" जोड़ने से विनम्र अभिवादन का उत्तर बिल्कुल स्वाभाविक लगता है।',
  'ex.1.prompt': '"to be" का सही रूप चुनें: "We ___ excited to start our first English lesson."',
  'ex.1.explanation': 'बहुवचन कर्ता "We" के साथ वर्तमान काल में हमेशा "are" का उपयोग होता है।',
  'ex.2.prompt': 'व्याकरण की दृष्टि से स्वाभाविक और सही अंग्रेजी अभिवादन चुनें:',
  'ex.2.explanation': 'अंग्रेजी वाक्य नियम Subject + Verb + Complement का पालन करता है: "My name is Daniel"।',
};

const BEGINNER_EXAM_HI: Record<string, string> = {
  'q.beg-ex-1.category': 'व्याकरण',
  'q.beg-ex-1.prompt': '"to be" क्रिया का उपयोग करने वाला सही वाक्य चुनें:',
  'q.beg-ex-1.explanation': 'बहुवचन "My colleagues" के साथ "are" लगता है; एकवचन "Elena" के साथ "is" लगता है।',
  'q.beg-ex-2.category': 'व्याकरण',
  'q.beg-ex-2.prompt': 'Present Simple प्रश्न पूरा करें: "___ your brother study English in the evening?"',
  'q.beg-ex-2.explanation': 'तीसरे पुरुष एकवचन ("your brother") के साथ प्रश्न में "Does" + मूल क्रिया ("study") का प्रयोग होता है।',
  'q.beg-ex-3.category': 'शब्दावली',
  'q.beg-ex-3.prompt': 'निम्न में से कौन सा शब्द अंग्रेजी में UNCOUNTABLE (अगणनीय) संज्ञा है और कभी "-s" नहीं लेता?',
  'q.beg-ex-3.explanation': '"Advice" (जैसे "information" और "luggage") हमेशा अगणनीय संज्ञा होती है।',
  'q.beg-ex-4.category': 'व्याकरण',
  'q.beg-ex-4.prompt': 'सही Preposition चुनें: "Our speaking workshop meets ___ Mondays ___ 6:30 p.m. ___ Room 12."',
  'q.beg-ex-4.explanation': 'दिनों के लिए "on", निश्चित घड़ी के समय के लिए "at" और कमरे के अंदर के लिए "in" उपयोग होता है।',
  'q.beg-ex-5.category': 'वाक्य रचना',
  'q.beg-ex-5.prompt': 'दैनिक आदत और इस समय चल रहे कार्य के बीच सही अंतर दिखाने वाला वाक्य चुनें:',
  'q.beg-ex-5.explanation': 'नियमित आदत के लिए Present Simple ("take") और आज की अस्थायी स्थिति के लिए Present Continuous ("am walking") आता है।',
  'q.beg-ex-6.category': 'व्याकरण',
  'q.beg-ex-6.prompt': 'बिना किसी गलती वाला Past Simple नकारात्मक वाक्य चुनें:',
  'q.beg-ex-6.explanation': 'Past Simple नकारात्मक वाक्य हमेशा "didn\'t" + क्रिया के मूल रूप ("hear") का उपयोग करते हैं।',
  'q.beg-ex-7.category': 'शब्दावली',
  'q.beg-ex-7.prompt': 'कौन सा प्रश्न विनम्रता से दो टिकटों की कीमत पूछता है?',
  'q.beg-ex-7.explanation': 'कीमत पूछने के लिए हमेशा "How much is/are...?" का प्रयोग करें।',
  'q.beg-ex-8.category': 'व्याकरण',
  'q.beg-ex-8.prompt': 'तुलना पूरी करें: "Speaking aloud daily is much ___ than silent reading alone."',
  'q.beg-ex-8.explanation': 'एक से अधिक शब्दांश वाले विशेषणों की तुलना में "than" के साथ "more + adjective" लगता है।',
  'q.beg-ex-9.category': 'वाक्य रचना',
  'q.beg-ex-9.prompt': 'फ़ोन बज रहा है और आप तुरंत उठाने की पेशकश करते हैं: "Hold on—I ___ answer it!"',
  'q.beg-ex-9.explanation': 'बोलते समय तुरंत लिए गए निर्णय या पेशकश के लिए "will" का उपयोग होता है।',
  'q.beg-ex-10.category': 'व्याकरण',
  'q.beg-ex-10.prompt': 'किस वाक्य में दोहरे संयोजक (double-conjunction) की गलती नहीं है?',
  'q.beg-ex-10.explanation': 'एक ही वाक्य में "although" के साथ "but" या "because" के साथ "so" एक साथ कभी न लगाएं।',
  'q.beg-ex-11.category': 'समझ (Comprehension)',
  'q.beg-ex-11.prompt': 'गद्यांश के अनुसार, कल शाम माया ने क्या किया?',
  'q.beg-ex-11.passage':
    'माया हर कार्यदिवस की शुरुआत सुबह 7:00 बजे करती है। पहले वह चाय पीते हुए एक छोटा अंग्रेजी लेख पढ़ती है। फिर वह अपना उच्चारण जांचने के लिए तीन वाक्य जोर से रिकॉर्ड करती है। कल वह थकी हुई थी, इसलिए सोने से पहले उसने केवल शब्दावली कार्ड दोहराए।',
  'q.beg-ex-11.explanation': 'अंतिम वाक्य स्पष्ट बताता है कि सोने से पहले उसने केवल शब्दावली कार्ड दोहराए।',
  'q.beg-ex-12.category': 'शब्दावली',
  'q.beg-ex-12.prompt': '"You don\'t have to print your ticket" का क्या अर्थ है?',
  'q.beg-ex-12.explanation': '"Don\'t have to" का अर्थ है कि कुछ अनिवार्य नहीं है (वैकल्पिक है)।',
};

export function getBuiltinHindiCurriculumPack(levelId: LevelId): Record<string, string> {
  const mods = MODULE_TITLES_HI[levelId];
  const out: Record<string, string> = {};
  for (const [idxStr, info] of Object.entries(mods)) {
    out[`mod:${idxStr}:title`] = info.title;
    out[`mod:${idxStr}:grammar`] = info.grammar;
  }
  if (levelId === 'beginner') {
    for (const [lessonId, info] of Object.entries(BEGINNER_M1_LESSONS_HI)) {
      out[`lesson:${lessonId}:title`] = info.title;
      out[`lesson:${lessonId}:objective`] = info.objective;
    }
  }
  return out;
}

export function getBuiltinHindiLessonPack(lessonId: string): Record<string, string> {
  if (lessonId === 'beginner-1') {
    return { ...BEGINNER_LESSON_1_HI };
  }
  const m1 = BEGINNER_M1_LESSONS_HI[lessonId];
  if (m1) {
    return {
      'meta.moduleTitle': MODULE_TITLES_HI.beginner[1].title,
      'meta.title': m1.title,
      'meta.objective': m1.objective,
      'grammar.title': MODULE_TITLES_HI.beginner[1].grammar,
    };
  }
  return {};
}

export function getBuiltinHindiExamPack(levelId: LevelId): Record<string, string> {
  if (levelId === 'beginner') {
    return { ...BEGINNER_EXAM_HI };
  }
  return {};
}
