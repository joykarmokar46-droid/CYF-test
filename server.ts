import express from 'express';
import http from 'http';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { WebSocketServer, WebSocket } from 'ws';
import {
  GoogleGenAI,
  Modality,
  ThinkingLevel,
  Type,
  type GenerateContentParameters,
  type LiveServerMessage,
} from '@google/genai';
import { getBangladeshLanguage } from './src/data/bangladeshLanguages.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

const apiKey = process.env.GEMINI_API_KEY;

const ai = new GoogleGenAI({
  apiKey,
  httpOptions: {
    headers: { 'User-Agent': 'aistudio-build' },
  },
});

const ttsAi = new GoogleGenAI({
  apiKey,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: { 'User-Agent': 'aistudio-build' },
  },
});

const liveAi = new GoogleGenAI({
  apiKey,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: { 'User-Agent': 'aistudio-build' },
  },
});

function requireGeminiKey(res: express.Response): boolean {
  if (!process.env.GEMINI_API_KEY) {
    res.status(503).json({
      error:
        'Gemini API key is not configured. Please add GEMINI_API_KEY in Settings > Secrets to enable AI speech features.',
    });
    return false;
  }
  return true;
}

function getErrorMessage(err: unknown): string {
  if (err instanceof Error) {
    const raw = err.message.trim();
    if (raw.startsWith('{')) {
      try {
        const parsed = JSON.parse(raw) as { error?: { message?: string; code?: number } };
        if (parsed.error?.message) {
          return parsed.error.message;
        }
      } catch {
        // fall through to raw message
      }
    }
    return raw;
  }
  return 'Unexpected server error while calling AI service.';
}

function isHighDemandError(msg: string): boolean {
  const lower = msg.toLowerCase();
  return (
    lower.includes('503') ||
    lower.includes('unavailable') ||
    lower.includes('high demand') ||
    lower.includes('timed out') ||
    lower.includes('overloaded')
  );
}

function isRateLimitError(msg: string): boolean {
  const lower = msg.toLowerCase();
  return (
    lower.includes('429') ||
    lower.includes('resource_exhausted') ||
    lower.includes('quota')
  );
}

function isTransientError(msg: string): boolean {
  return isHighDemandError(msg) || isRateLimitError(msg);
}

function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`${label} timed out after ${ms}ms`)), ms);
    promise.then(
      (val) => {
        clearTimeout(timer);
        resolve(val);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

function sleepWithJitter(baseMs: number): Promise<void> {
  const jitter = Math.floor(Math.random() * 200);
  return new Promise((r) => setTimeout(r, baseMs + jitter));
}

async function generateTextWithRetry(
  params: Omit<GenerateContentParameters, 'model'> & { model?: string },
  timeoutMs = 12000
) {
  const primaryModel = params.model || 'gemini-4-hydrogen';
  const secondaryModel =
    primaryModel === 'gemini-3.1-flash-lite'
      ? 'gemini-4-hydrogen'
      : 'gemini-3.1-flash-lite';

  const attempts: { model: string; delayMs: number }[] = [
    { model: primaryModel, delayMs: 0 },
    { model: secondaryModel, delayMs: 500 },
    { model: primaryModel, delayMs: 1200 },
    { model: secondaryModel, delayMs: 2200 },
    { model: secondaryModel, delayMs: 3500 },
  ];

  let lastError: unknown;
  for (const attempt of attempts) {
    if (attempt.delayMs > 0) {
      await sleepWithJitter(attempt.delayMs);
    }
    try {
      const useHydrogenThinking = attempt.model === 'gemini-4-hydrogen';
      const baseConfig =
        params.config && typeof params.config === 'object' ? params.config : {};
      return await withTimeout(
        ai.models.generateContent({
          ...params,
          model: attempt.model,
          config: useHydrogenThinking
            ? {
                ...baseConfig,
                thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
              }
            : baseConfig,
        }),
        timeoutMs,
        attempt.model
      );
    } catch (err) {
      lastError = err;
      const msg = getErrorMessage(err);
      if (!isTransientError(msg)) {
        throw err;
      }
    }
  }
  throw lastError;
}

async function generateFlashLiteWithRetry(
  params: Omit<GenerateContentParameters, 'model'>,
  timeoutMs = 12000,
  allowHydrogenFallback = false
) {
  const attemptPlan: { model: string; delayMs: number }[] = allowHydrogenFallback
    ? [
        { model: 'gemini-3.1-flash-lite', delayMs: 0 },
        { model: 'gemini-4-hydrogen', delayMs: 300 },
        { model: 'gemini-3.1-flash-lite', delayMs: 1100 },
      ]
    : [
        { model: 'gemini-3.1-flash-lite', delayMs: 0 },
        { model: 'gemini-3.1-flash-lite', delayMs: 500 },
        { model: 'gemini-3.1-flash-lite', delayMs: 1300 },
      ];

  let lastError: unknown;
  for (const attempt of attemptPlan) {
    if (attempt.delayMs > 0) {
      await sleepWithJitter(attempt.delayMs);
    }
    try {
      const baseConfig =
        params.config && typeof params.config === 'object' ? params.config : {};
      const useHydrogenThinking = attempt.model === 'gemini-4-hydrogen';
      return await withTimeout(
        ai.models.generateContent({
          ...params,
          model: attempt.model,
          config: useHydrogenThinking
            ? {
                ...baseConfig,
                thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
              }
            : baseConfig,
        }),
        timeoutMs,
        attempt.model
      );
    } catch (err) {
      lastError = err;
      const msg = getErrorMessage(err);
      if (isHighDemandError(msg)) {
        continue;
      }
      if (isRateLimitError(msg)) {
        // Brief pause on burst 429 before trying next step (never fail over to hydrogen on 429)
        if (attempt.model === 'gemini-4-hydrogen') {
          continue;
        }
        await sleepWithJitter(1600);
        continue;
      }
      throw err;
    }
  }

  throw lastError;
}

async function retryTransientCall<T>(
  fn: () => Promise<T>,
  label: string,
  delaysMs: number[] = [0, 500, 1400],
  timeoutMs = 15000
): Promise<T> {
  let lastError: unknown;
  for (const delayMs of delaysMs) {
    if (delayMs > 0) {
      await sleepWithJitter(delayMs);
    }
    try {
      return await withTimeout(fn(), timeoutMs, label);
    } catch (err) {
      lastError = err;
      if (!isTransientError(getErrorMessage(err))) {
        throw err;
      }
    }
  }
  throw lastError;
}

interface ResolvedLearnerLanguage {
  languageName: string;
  countryName: string;
  isEnglish: boolean;
  isBengali: boolean;
  isHindi: boolean;
}

function resolveLearnerLanguage(input: {
  targetLanguageName?: string | null;
  countryName?: string | null;
  motherLanguage?: string | null;
  language?: string | null;
}): ResolvedLearnerLanguage {
  const rawTarget = (input.targetLanguageName ?? '').trim();
  const rawCountry = (input.countryName ?? '').trim();

  if (rawTarget) {
    const lower = rawTarget.toLowerCase();
    return {
      languageName: rawTarget,
      countryName: rawCountry || 'Global',
      isEnglish: lower === 'english' || lower.startsWith('english '),
      isBengali:
        lower === 'bengali' ||
        lower === 'bangla' ||
        lower.includes('বাংলা') ||
        lower.includes('bengali'),
      isHindi: lower === 'hindi' || lower.includes('हिन्दी') || lower.includes('hindi'),
    };
  }

  const banglaFallback = getBangladeshLanguage(
    input.motherLanguage || (input.language === 'en' ? 'en' : 'bn')
  );
  return {
    languageName: banglaFallback.aiPromptName,
    countryName: rawCountry || 'Bangladesh',
    isEnglish: banglaFallback.id === 'en',
    isBengali: banglaFallback.id === 'bn',
    isHindi: false,
  };
}

function formatFriendlyApiError(
  err: unknown,
  resolvedLang?: ResolvedLearnerLanguage
): {
  status: number;
  errorCode: 'HIGH_DEMAND' | 'RATE_LIMITED' | 'SERVER_ERROR';
  error: string;
} {
  const raw = getErrorMessage(err);
  const isBn = Boolean(resolvedLang?.isBengali);
  const isHi = Boolean(resolvedLang?.isHindi);

  if (isRateLimitError(raw)) {
    return {
      status: 429,
      errorCode: 'RATE_LIMITED',
      error: isBn
        ? 'ফ্রি AI কোটা সাময়িকভাবে পূর্ণ হয়েছে। একটু অপেক্ষা করে আবার চেষ্টা করুন।'
        : isHi
          ? 'मुफ्त AI सीमा अभी अस्थायी रूप से व्यस्त है। कृपया एक क्षण प्रतीक्षा करें और फिर प्रयास करें।'
          : 'Free AI quota is briefly busy right now. Please wait a moment and try again.',
    };
  }

  if (isHighDemandError(raw)) {
    return {
      status: 503,
      errorCode: 'HIGH_DEMAND',
      error: isBn
        ? 'AI টিউটর এখন সাময়িকভাবে খুব ব্যস্ত। অনুগ্রহ করে কয়েক সেকেন্ড পর আবার চেষ্টা করুন।'
        : isHi
          ? 'AI ट्यूटर अभी अधिक मांग के कारण व्यस्त है। कृपया कुछ सेकंड बाद फिर प्रयास करें।'
          : 'Our AI tutor is briefly busy right now. Please try again in a few seconds.',
    };
  }

  return {
    status: 500,
    errorCode: 'SERVER_ERROR',
    error: isBn
      ? 'AI সেবার সাথে সংযোগে সাময়িক সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।'
      : isHi
        ? 'AI सेवा से कनेक्ट करते समय अस्थायी समस्या हुई। कृपया पुनः प्रयास करें।'
        : 'Temporary error connecting to AI tutor. Please try again.',
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '12mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      hasGeminiKey: Boolean(process.env.GEMINI_API_KEY),
    });
  });

  // Text-to-Speech via gemini-3.8-flash-lite-tts (returns complete WAV base64)
  app.post('/api/tts', async (req, res) => {
    if (!requireGeminiKey(res)) return;
    const { text, style } = req.body as { text?: string; style?: string };

    if (!text || typeof text !== 'string' || !text.trim()) {
      res.status(400).json({ error: 'Text is required for speech generation.' });
      return;
    }

    try {
      const cleanText = text.trim().slice(0, 600);
      const response = await retryTransientCall(
        () =>
          ttsAi.models.generateContent({
            model: 'gemini-3.8-flash-lite-tts',
            contents: [
              {
                role: 'user',
                parts: [
                  {
                    text: cleanText,
                    speechMetadata: {
                      style: style || 'Warm, articulate, clear English language coach',
                    },
                  },
                ],
              },
            ],
            config: {
              responseModalities: ['AUDIO'],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName: 'Kore' },
                },
              },
            },
          }),
        'gemini-3.8-flash-lite-tts',
        [0, 500, 1200],
        15000
      );

      const base64Audio =
        response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

      if (!base64Audio) {
        res.status(502).json({
          errorCode: 'SERVER_ERROR',
          error: 'No audio returned from speech model. Please try again.',
        });
        return;
      }

      res.json({
        audioBase64: base64Audio,
        mimeType: 'audio/wav',
      });
    } catch (err) {
      console.error('TTS error:', getErrorMessage(err));
      const formatted = formatFriendlyApiError(err);
      res.status(formatted.status).json({
        errorCode: formatted.errorCode,
        error: formatted.error,
      });
    }
  });

  // Direct Audio-to-Text Transcription via gemini-3.5-transcribe (used by Speaking Test mic fallback)
  app.post('/api/speech-transcribe', async (req, res) => {
    if (!requireGeminiKey(res)) return;
    const { audioBase64, mimeType } = req.body as {
      audioBase64?: string;
      mimeType?: string;
    };

    if (!audioBase64 || typeof audioBase64 !== 'string' || audioBase64.trim().length < 16) {
      res.status(400).json({ error: 'Audio recording data is required.' });
      return;
    }

    const baseMime = (mimeType || 'audio/webm').split(';')[0].trim() || 'audio/webm';

    try {
      const transcribeResp = await retryTransientCall(
        () =>
          ai.models.generateContent({
            model: 'gemini-3.5-transcribe',
            contents: {
              parts: [
                {
                  inlineData: {
                    mimeType: baseMime,
                    data: audioBase64,
                  },
                },
                {
                  text: 'Transcribe all spoken English words accurately. Return only the plain spoken English words with no commentary. If there is only silence or background noise, return an empty string.',
                },
              ],
            },
          }),
        'gemini-3.5-transcribe',
        [0, 400, 1000],
        15000
      );

      const transcript = (transcribeResp.text ?? '').trim();
      res.json({ transcript });
    } catch (err) {
      console.error('Speech transcribe error:', getErrorMessage(err));
      const formatted = formatFriendlyApiError(err);
      res.status(formatted.status).json({
        errorCode: formatted.errorCode,
        error: formatted.error,
      });
    }
  });

  // AI Pronunciation & Fluency Coach (supports audio recording OR typed speech attempt)
  app.post('/api/pronunciation', async (req, res) => {
    if (!requireGeminiKey(res)) return;
    const {
      audioBase64,
      mimeType,
      spokenTranscript,
      targetText,
      level,
      language,
      motherLanguage,
      targetLanguageName,
      countryName,
    } = req.body as {
      audioBase64?: string;
      mimeType?: string;
      spokenTranscript?: string;
      targetText?: string;
      level?: string;
      language?: 'bn' | 'en';
      motherLanguage?: string;
      targetLanguageName?: string;
      countryName?: string;
    };

    const resolvedLang = resolveLearnerLanguage({
      targetLanguageName,
      countryName,
      motherLanguage,
      language,
    });
    const useMotherCoach = !resolvedLang.isEnglish;

    if (!targetText || typeof targetText !== 'string') {
      res.status(400).json({ error: 'targetText is required.' });
      return;
    }

    try {
      let transcript = (spokenTranscript ?? '').trim();

      if (audioBase64) {
        const cleanMime = (mimeType || 'audio/webm').split(';')[0].trim() || 'audio/webm';
        const audioPart = {
          inlineData: {
            mimeType: cleanMime,
            data: audioBase64,
          },
        };
        const transcribeResp = await retryTransientCall(
          () =>
            ai.models.generateContent({
              model: 'gemini-3.5-transcribe',
              contents: {
                parts: [
                  audioPart,
                  {
                    text: 'Transcribe the spoken English accurately. Return only the words spoken.',
                  },
                ],
              },
            }),
          'gemini-3.5-transcribe',
          [0, 500, 1200],
          15000
        );
        transcript = (transcribeResp.text ?? '').trim();
      }

      if (!transcript) {
        res.status(400).json({
          error: resolvedLang.isBengali
            ? 'কোনো কথা শোনা যায়নি। মাইক্রোফোনে স্পষ্টভাবে ইংরেজিতে বলুন অথবা নিচে লিখে চেষ্টা করুন।'
            : 'No speech was detected. Please speak clearly into your microphone or type what you practiced.',
        });
        return;
      }

      const coachingLangNote = useMotherCoach
        ? `IMPORTANT: The learner is from ${resolvedLang.countryName} and speaks ${resolvedLang.languageName}. Write wordAnalysis[].note, actionableTips, and encouragingNote in clear, natural ${resolvedLang.languageName} so the learner easily understands pronunciation and stress tips, while keeping transcript and wordAnalysis[].word in English.`
        : 'Write wordAnalysis[].note, actionableTips, and encouragingNote in clear English.';

      const evalPrompt = `You are a supportive, expert English pronunciation and fluency coach for the Create Your Future (CYF) academy.
Learner level: ${level || 'beginner'}
Target sentence: "${targetText}"
Learner's spoken transcript: "${transcript}"

Evaluate how closely and naturally the learner delivered the target sentence. Score accuracy, fluency, clarity, and overall (0-100). Provide word-by-word analysis for up to 8 key words from the target sentence, 2-3 specific phonetic or stress tips, and one encouraging coaching note.
${coachingLangNote}`;

      const evalResp = await generateTextWithRetry({
        model: 'gemini-4-hydrogen',
        contents: evalPrompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              transcript: { type: Type.STRING },
              accuracyScore: { type: Type.INTEGER },
              fluencyScore: { type: Type.INTEGER },
              clarityScore: { type: Type.INTEGER },
              overallScore: { type: Type.INTEGER },
              wordAnalysis: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    word: { type: Type.STRING },
                    status: { type: Type.STRING },
                    note: { type: Type.STRING },
                  },
                  required: ['word', 'status', 'note'],
                },
              },
              actionableTips: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              encouragingNote: { type: Type.STRING },
            },
            required: [
              'transcript',
              'accuracyScore',
              'fluencyScore',
              'clarityScore',
              'overallScore',
              'wordAnalysis',
              'actionableTips',
              'encouragingNote',
            ],
          },
        },
      });

      const parsed = JSON.parse(evalResp.text ?? '{}');
      res.json({
        ...parsed,
        transcript: parsed.transcript || transcript,
      });
    } catch (err) {
      console.error('Pronunciation evaluation error:', getErrorMessage(err));
      const formatted = formatFriendlyApiError(err, resolvedLang);
      res.status(formatted.status).json({
        errorCode: formatted.errorCode,
        error: formatted.error,
      });
    }
  });

  // Turn-based Interactive Speaking Coach (supports text or audio-transcribed turns)
  app.post('/api/speaking/respond', async (req, res) => {
    if (!requireGeminiKey(res)) return;
    const {
      level,
      scenario,
      history,
      userMessage,
      audioBase64,
      mimeType,
      language,
      motherLanguage,
      targetLanguageName,
      countryName,
    } = req.body as {
      level?: string;
      scenario?: string;
      history?: { role: 'user' | 'tutor'; text: string }[];
      userMessage?: string;
      audioBase64?: string;
      mimeType?: string;
      language?: 'bn' | 'en';
      motherLanguage?: string;
      targetLanguageName?: string;
      countryName?: string;
    };

    const resolvedLang = resolveLearnerLanguage({
      targetLanguageName,
      countryName,
      motherLanguage,
      language,
    });
    const useMotherCoach = !resolvedLang.isEnglish;

    try {
      let messageText = (userMessage ?? '').trim();

      if (audioBase64 && !messageText) {
        const transcribeResp = await retryTransientCall(
          () =>
            ai.models.generateContent({
              model: 'gemini-3.5-transcribe',
              contents: {
                parts: [
                  {
                    inlineData: {
                      mimeType: mimeType || 'audio/webm',
                      data: audioBase64,
                    },
                  },
                  { text: 'Transcribe this spoken English message accurately.' },
                ],
              },
            }),
          'gemini-3.5-transcribe',
          [0, 500, 1200],
          15000
        );
        messageText = (transcribeResp.text ?? '').trim();
      }

      if (!messageText) {
        res.status(400).json({
          error: resolvedLang.isBengali
            ? 'কথোপকথন চালিয়ে যেতে দয়া করে বলুন অথবা ইংরেজিতে উত্তর লিখুন।'
            : 'Please speak or enter a response to continue the dialogue.',
        });
        return;
      }

      const conversationContext = (history ?? [])
        .slice(-6)
        .map((turn) => `${turn.role === 'user' ? 'Learner' : 'Coach'}: ${turn.text}`)
        .join('\n');

      const coachingLanguageRule = useMotherCoach
        ? `Keep tutorReply and followUpPrompt in clear, natural conversational English so the learner practices English dialogue. Write grammarUpgrade and vocabularyTip in clear ${resolvedLang.languageName} (for a learner from ${resolvedLang.countryName}) with quoted English examples.`
        : 'Write tutorReply, followUpPrompt, grammarUpgrade, and vocabularyTip in clear English.';

      const prompt = `You are a live English communication coach at Create Your Future (CYF).
Level: ${level || 'beginner'}
Scenario: ${scenario || 'Everyday confident conversation'}
Recent dialogue:
${conversationContext || '(Start of session)'}

Learner just said: "${messageText}"

Respond naturally in character to keep the conversation flowing, then provide one concrete grammar or phrasing upgrade tailored to their level, one useful vocabulary upgrade, and a clear follow-up question.
${coachingLanguageRule}`;

      const resp = await generateTextWithRetry({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              learnerTranscript: { type: Type.STRING },
              tutorReply: { type: Type.STRING },
              grammarUpgrade: { type: Type.STRING },
              vocabularyTip: { type: Type.STRING },
              followUpPrompt: { type: Type.STRING },
            },
            required: [
              'learnerTranscript',
              'tutorReply',
              'grammarUpgrade',
              'vocabularyTip',
              'followUpPrompt',
            ],
          },
        },
      });

      const data = JSON.parse(resp.text ?? '{}');
      res.json({
        ...data,
        learnerTranscript: data.learnerTranscript || messageText,
      });
    } catch (err) {
      console.error('Speaking respond error:', getErrorMessage(err));
      const formatted = formatFriendlyApiError(err, resolvedLang);
      res.status(formatted.status).json({
        errorCode: formatted.errorCode,
        error: formatted.error,
      });
    }
  });

  // Instant Global English-to-Mother-Language Word / Sentence Dictionary & Learner Helper
  const translationCache = new Map<
    string,
    {
      query: string;
      meaning: string;
      partOfSpeechLocal: string;
      pronunciationGuide: string;
      simpleExplanation: string;
      exampleLocal: string;
      partOfSpeechBn: string;
      bengaliMeaning: string;
      pronunciationBn: string;
      simpleExplanationBn: string;
      exampleBn: string;
    }
  >();

  app.post('/api/translate-word', async (req, res) => {
    if (!requireGeminiKey(res)) return;
    const { query, context, motherLanguage, targetLanguageName, countryName } = req.body as {
      query?: string;
      context?: string;
      motherLanguage?: string;
      targetLanguageName?: string;
      countryName?: string;
    };

    const resolvedLang = resolveLearnerLanguage({
      targetLanguageName,
      countryName,
      motherLanguage,
    });
    const cleanQuery = (query ?? '').trim().slice(0, 320);
    if (!cleanQuery) {
      res.status(400).json({
        error: resolvedLang.isBengali
          ? 'অনুবাদ করার জন্য একটি ইংরেজি শব্দ বা বাক্য দিন।'
          : 'Please enter an English word or sentence to translate.',
      });
      return;
    }

    const cacheKey = `${resolvedLang.languageName.toLowerCase()}::${cleanQuery.toLowerCase()}::${(context ?? '').slice(0, 80).toLowerCase()}`;
    const cached = translationCache.get(cacheKey);
    if (cached) {
      res.json(cached);
      return;
    }

    try {
      const prompt = `You are a helpful English-to-${resolvedLang.languageName} dictionary and tutor for learners in ${resolvedLang.countryName}.
English word or sentence: "${cleanQuery}"
${context ? `Context where it appeared: "${context.slice(0, 200)}"` : ''}

Provide every field clearly in natural ${resolvedLang.languageName} (keeping the English query and quoted English example words in English):
1. partOfSpeechLocal: Part of speech in ${resolvedLang.languageName} & English (e.g., Adjective / Sentence)
2. meaning: Clear, accurate meaning(s) in ${resolvedLang.languageName}.
3. pronunciationGuide: Easy phonetic pronunciation guide written in ${resolvedLang.languageName} script so a speaker in ${resolvedLang.countryName} pronounces it smoothly.
4. simpleExplanation: A short 1-sentence explanation in ${resolvedLang.languageName} of how/when to use it.
5. exampleLocal: One simple English example sentence followed by its natural ${resolvedLang.languageName} translation.`;

      const resp = await generateFlashLiteWithRetry(
        {
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                query: { type: Type.STRING },
                partOfSpeechLocal: { type: Type.STRING },
                meaning: { type: Type.STRING },
                pronunciationGuide: { type: Type.STRING },
                simpleExplanation: { type: Type.STRING },
                exampleLocal: { type: Type.STRING },
              },
              required: [
                'query',
                'partOfSpeechLocal',
                'meaning',
                'pronunciationGuide',
                'simpleExplanation',
                'exampleLocal',
              ],
            },
          },
        },
        12000,
        true
      );

      const parsed = JSON.parse(resp.text ?? '{}') as {
        query?: string;
        partOfSpeechLocal?: string;
        meaning?: string;
        pronunciationGuide?: string;
        simpleExplanation?: string;
        exampleLocal?: string;
      };
      const result = {
        query: parsed.query || cleanQuery,
        meaning: parsed.meaning || '',
        partOfSpeechLocal: parsed.partOfSpeechLocal || 'English',
        pronunciationGuide: parsed.pronunciationGuide || '',
        simpleExplanation: parsed.simpleExplanation || '',
        exampleLocal: parsed.exampleLocal || '',
        partOfSpeechBn: parsed.partOfSpeechLocal || 'English',
        bengaliMeaning: parsed.meaning || '',
        pronunciationBn: parsed.pronunciationGuide || '',
        simpleExplanationBn: parsed.simpleExplanation || '',
        exampleBn: parsed.exampleLocal || '',
      };

      if (translationCache.size > 500) {
        const firstKey = translationCache.keys().next().value;
        if (firstKey) translationCache.delete(firstKey);
      }
      translationCache.set(cacheKey, result);
      res.json(result);
    } catch (err) {
      const formatted = formatFriendlyApiError(err, resolvedLang);
      console.warn('Translate word error:', getErrorMessage(err));
      res.status(formatted.status).json({
        rateLimited: formatted.errorCode === 'RATE_LIMITED',
        errorCode: formatted.errorCode,
        error: formatted.error,
      });
    }
  });

  // Full-app UI Localization for any of the 195 countries' official languages
  const uiPackCache = new Map<string, Map<string, string>>();

  app.post('/api/translate-ui', async (req, res) => {
    if (!requireGeminiKey(res)) return;
    const { targetLanguageName, countryName, stringsMap } = req.body as {
      targetLanguageName?: string;
      countryName?: string;
      stringsMap?: Record<string, string>;
    };

    const resolvedLang = resolveLearnerLanguage({ targetLanguageName, countryName });
    if (!stringsMap || typeof stringsMap !== 'object' || resolvedLang.isEnglish) {
      res.json({ translatedMap: stringsMap ?? {} });
      return;
    }

    const cacheKey = resolvedLang.languageName.toLowerCase();
    let langCache = uiPackCache.get(cacheKey);
    if (!langCache) {
      if (uiPackCache.size > 120) {
        const firstKey = uiPackCache.keys().next().value;
        if (firstKey) uiPackCache.delete(firstKey);
      }
      langCache = new Map<string, string>();
      uiPackCache.set(cacheKey, langCache);
    }

    const translatedMap: Record<string, string> = {};
    const missingEntries: { key: string; text: string }[] = [];

    for (const [key, rawText] of Object.entries(stringsMap)) {
      const cachedValue = langCache.get(key);
      if (cachedValue) {
        translatedMap[key] = cachedValue;
      } else {
        missingEntries.push({ key, text: String(rawText) });
      }
    }

    if (missingEntries.length === 0) {
      res.json({ translatedMap });
      return;
    }

    try {
      const CHUNK_SIZE = 110;
      const chunks: { key: string; text: string }[][] = [];
      for (let i = 0; i < missingEntries.length; i += CHUNK_SIZE) {
        chunks.push(missingEntries.slice(i, i + CHUNK_SIZE));
      }

      let translatedCount = 0;
      let nextIdx = 0;
      let firstError: unknown = null;
      const concurrency = 2;
      const allowUiHydrogenFallback = chunks.length <= 3;

      const worker = async () => {
        while (true) {
          const chunkIndex = nextIdx++;
          if (chunkIndex >= chunks.length) break;
          const chunk = chunks[chunkIndex];
          try {
            const indexedInput = chunk.map((entry, idx) => ({
              id: idx,
              text: entry.text,
            }));
            const prompt = `Localize these English Academy UI strings completely into natural, everyday ${resolvedLang.languageName} for learners in ${resolvedLang.countryName}.
Translate EVERY button, label, heading, placeholder, and explanation into ${resolvedLang.languageName}—do NOT leave English phrases untranslated. Keep each "id" unchanged, preserve {0}, {1}, {2}, {3}, {4} placeholders, and keep "Create Your Future" / "CYF" recognizable.
${JSON.stringify(indexedInput)}`;

            const resp = await generateFlashLiteWithRetry(
              {
                contents: prompt,
                config: {
                  responseMimeType: 'application/json',
                  responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                      items: {
                        type: Type.ARRAY,
                        items: {
                          type: Type.OBJECT,
                          properties: {
                            id: { type: Type.INTEGER },
                            text: { type: Type.STRING },
                          },
                          required: ['id', 'text'],
                        },
                      },
                    },
                    required: ['items'],
                  },
                },
              },
              28000,
              allowUiHydrogenFallback
            );

            const parsed = JSON.parse(resp.text ?? '{}') as {
              items?: { id: number; text: string }[];
            };
            for (const item of parsed.items ?? []) {
              const target = chunk[item.id];
              if (target && typeof item.text === 'string' && item.text.trim()) {
                const value = item.text.trim();
                translatedMap[target.key] = value;
                langCache!.set(target.key, value);
                translatedCount += 1;
              }
            }
          } catch (err) {
            if (!firstError) firstError = err;
          }
        }
      };

      await Promise.all(Array.from({ length: concurrency }, () => worker()));

      if (translatedCount === 0 && firstError) {
        throw firstError;
      }

      res.json({ translatedMap });
    } catch (err) {
      const formatted = formatFriendlyApiError(err, resolvedLang);
      console.warn('UI localization error:', getErrorMessage(err));
      res.status(formatted.status).json({
        errorCode: formatted.errorCode,
        error: formatted.error,
      });
    }
  });

  // Batch vocabulary translation for lesson vocabulary cards in any world language
  const vocabBatchCache = new Map<string, Record<string, string>>();

  app.post('/api/translate-vocab', async (req, res) => {
    if (!requireGeminiKey(res)) return;
    const { words, targetLanguageName, countryName } = req.body as {
      words?: string[];
      targetLanguageName?: string;
      countryName?: string;
    };

    const resolvedLang = resolveLearnerLanguage({ targetLanguageName, countryName });
    const cleanWords = (words ?? [])
      .map((w) => String(w).trim())
      .filter(Boolean)
      .slice(0, 12);

    if (cleanWords.length === 0 || resolvedLang.isEnglish || resolvedLang.isBengali) {
      res.json({ meanings: {} });
      return;
    }

    const cacheKey = `${resolvedLang.languageName.toLowerCase()}::${cleanWords.map((w) => w.toLowerCase()).join('|')}`;
    const cached = vocabBatchCache.get(cacheKey);
    if (cached) {
      res.json({ meanings: cached });
      return;
    }

    try {
      const prompt = `Translate each English vocabulary word below into concise, accurate ${resolvedLang.languageName} meanings (1-3 words per item) for an English learner in ${resolvedLang.countryName}.
Words: ${JSON.stringify(cleanWords)}`;

      const resp = await generateFlashLiteWithRetry(
        {
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                items: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      word: { type: Type.STRING },
                      meaning: { type: Type.STRING },
                    },
                    required: ['word', 'meaning'],
                  },
                },
              },
              required: ['items'],
            },
          },
        },
        12000,
        true
      );

      const parsed = JSON.parse(resp.text ?? '{}') as {
        items?: { word: string; meaning: string }[];
      };
      const meanings: Record<string, string> = {};
      for (const item of parsed.items ?? []) {
        if (item.word && item.meaning) {
          meanings[item.word.toLowerCase()] = item.meaning.trim();
        }
      }

      if (vocabBatchCache.size > 400) {
        const firstKey = vocabBatchCache.keys().next().value;
        if (firstKey) vocabBatchCache.delete(firstKey);
      }
      vocabBatchCache.set(cacheKey, meanings);
      res.json({ meanings });
    } catch (err) {
      const formatted = formatFriendlyApiError(err, resolvedLang);
      console.warn('Vocab batch translation error:', getErrorMessage(err));
      res.status(formatted.status).json({
        errorCode: formatted.errorCode,
        error: formatted.error,
      });
    }
  });

  // Dynamic learning content translation (curriculum modules/lessons, grammar explanations, dialogues, exams, tutor translations)
  // Translates for ALL non-English languages including Bengali
  const batchTranslationCache = new Map<string, Map<string, string>>();

  app.post('/api/translate-batch', async (req, res) => {
    if (!requireGeminiKey(res)) return;
    const { targetLanguageName, countryName, items } = req.body as {
      targetLanguageName?: string;
      countryName?: string;
      items?: Record<string, string>;
    };

    const resolvedLang = resolveLearnerLanguage({ targetLanguageName, countryName });
    if (!items || typeof items !== 'object' || resolvedLang.isEnglish) {
      res.json({ translatedMap: items ?? {} });
      return;
    }

    const cacheKey = resolvedLang.languageName.toLowerCase();
    let langCache = batchTranslationCache.get(cacheKey);
    if (!langCache) {
      if (batchTranslationCache.size > 100) {
        const firstKey = batchTranslationCache.keys().next().value;
        if (firstKey) batchTranslationCache.delete(firstKey);
      }
      langCache = new Map<string, string>();
      batchTranslationCache.set(cacheKey, langCache);
    }

    const translatedMap: Record<string, string> = {};
    const missingEntries: { key: string; text: string }[] = [];

    for (const [key, rawVal] of Object.entries(items)) {
      const text = String(rawVal ?? '').trim();
      if (!text) continue;
      const entryCacheKey = `${key}::${text}`;
      const cached = langCache.get(entryCacheKey);
      if (cached) {
        translatedMap[key] = cached;
      } else {
        missingEntries.push({ key, text });
      }
    }

    if (missingEntries.length === 0) {
      res.json({ translatedMap });
      return;
    }

    try {
      const CHUNK_SIZE = 55;
      const chunks: { key: string; text: string }[][] = [];
      for (let i = 0; i < missingEntries.length; i += CHUNK_SIZE) {
        chunks.push(missingEntries.slice(i, i + CHUNK_SIZE));
      }

      let translatedCount = 0;
      let nextIdx = 0;
      let firstError: unknown = null;
      const concurrency = 2;
      const allowSmallBatchHydrogenFallback = chunks.length <= 3;

      const worker = async () => {
        while (true) {
          const chunkIndex = nextIdx++;
          if (chunkIndex >= chunks.length) break;
          const chunk = chunks[chunkIndex];
          try {
            const indexedInput = chunk.map((entry, idx) => ({
              id: idx,
              text: entry.text,
            }));
            const prompt = `Translate these English Academy lesson/exam learning items into natural, clear ${resolvedLang.languageName} for a learner in ${resolvedLang.countryName}.
Keep each "id" unchanged. If an item tests filling in an English blank ("___") or quotes specific English target words/sentences inside quotes, keep the English blank or quoted English example words clear while writing the surrounding explanation/question in ${resolvedLang.languageName}.
${JSON.stringify(indexedInput)}`;

            const resp = await generateFlashLiteWithRetry(
              {
                contents: prompt,
                config: {
                  responseMimeType: 'application/json',
                  responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                      items: {
                        type: Type.ARRAY,
                        items: {
                          type: Type.OBJECT,
                          properties: {
                            id: { type: Type.INTEGER },
                            text: { type: Type.STRING },
                          },
                          required: ['id', 'text'],
                        },
                      },
                    },
                    required: ['items'],
                  },
                },
              },
              20000,
              allowSmallBatchHydrogenFallback
            );

            const parsed = JSON.parse(resp.text ?? '{}') as {
              items?: { id: number; text: string }[];
            };
            for (const item of parsed.items ?? []) {
              const target = chunk[item.id];
              if (target && typeof item.text === 'string' && item.text.trim()) {
                const value = item.text.trim();
                translatedMap[target.key] = value;
                langCache!.set(`${target.key}::${target.text}`, value);
                translatedCount += 1;
              }
            }
          } catch (err) {
            if (!firstError) firstError = err;
          }
        }
      };

      await Promise.all(Array.from({ length: concurrency }, () => worker()));

      if (translatedCount === 0 && firstError) {
        throw firstError;
      }

      res.json({ translatedMap });
    } catch (err) {
      const formatted = formatFriendlyApiError(err, resolvedLang);
      console.warn('Batch content translation error:', getErrorMessage(err));
      res.status(formatted.status).json({
        errorCode: formatted.errorCode,
        error: formatted.error,
      });
    }
  });

  // Open-Ended Exam Writing Topic Evaluation (Verb & Grammar Accuracy + Topic Marks via Gemini Interactions API)
  app.post('/api/evaluate-writing', async (req, res) => {
    if (!requireGeminiKey(res)) return;
    const { levelId, items } = req.body as {
      levelId?: string;
      items?: {
        taskId: string;
        title: string;
        prompt: string;
        minLines: number;
        responseText: string;
        linesWritten: number;
        wordCount: number;
      }[];
    };

    if (!Array.isArray(items) || items.length === 0) {
      res.status(400).json({ error: 'Writing items are required for evaluation.' });
      return;
    }

    const sanitizedItems = items
      .filter((it) => it && typeof it.taskId === 'string' && typeof it.responseText === 'string')
      .slice(0, 4)
      .map((it) => ({
        taskId: it.taskId,
        title: String(it.title || '').slice(0, 140),
        prompt: String(it.prompt || '').slice(0, 320),
        minLines: Number(it.minLines) || 3,
        linesWritten: Number(it.linesWritten) || 1,
        wordCount: Number(it.wordCount) || 0,
        responseText: it.responseText.trim().slice(0, 2000),
      }));

    if (sanitizedItems.length === 0) {
      res.json({ evaluations: [] });
      return;
    }

    try {
      const prompt = `You are a strict, fair English examination grader at Create Your Future (CYF).
Learner Level: ${levelId || 'beginner'}.

Evaluate each learner writing response below for:
1. grammarMarks (0 to 50): Check verb tense consistency, subject-verb agreement, auxiliary/modal verbs, articles, and sentence grammar. Deduct 7-10 marks per clear verb/grammar mistake; give 46-50 if clean and accurate.
2. topicMarks (0 to 20): Check if the learner genuinely wrote about the given topic with clear ideas and structure.
3. grammarCorrect (boolean): true ONLY if all verbs and grammar are correct (0 errors).
4. findings (array of 1 to 5 items): Each item has:
   - status: "correct" or "incorrect"
   - category: one of "Verb Tense", "Subject-Verb Agreement", "Auxiliary / Modal Verb", "Grammar & Articles", "Sentence Mechanics"
   - excerpt: short exact phrase from the learner's writing (optional for positive confirmation)
   - correction: corrected English phrase when status is "incorrect" (optional)
   - message: concise plain-English explanation of what is correct or incorrect.
5. feedback: 1-2 helpful sentences summarizing verb/grammar accuracy and how well the learner covered the topic.

Items to evaluate:
${JSON.stringify(sanitizedItems)}`;

      const interaction = await retryTransientCall(
        () =>
          ai.interactions.create({
            model: 'gemini-4-hydrogen',
            input: prompt,
            store: false,
            generation_config: { thinking_level: 'low' },
            response_format: {
              type: 'text',
              mime_type: 'application/json',
              schema: {
                type: 'object',
                properties: {
                  evaluations: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        taskId: { type: 'string' },
                        grammarMarks: { type: 'integer' },
                        topicMarks: { type: 'integer' },
                        grammarCorrect: { type: 'boolean' },
                        feedback: { type: 'string' },
                        findings: {
                          type: 'array',
                          items: {
                            type: 'object',
                            properties: {
                              status: { type: 'string' },
                              category: { type: 'string' },
                              excerpt: { type: 'string' },
                              correction: { type: 'string' },
                              message: { type: 'string' },
                            },
                            required: ['status', 'category', 'message'],
                          },
                        },
                      },
                      required: [
                        'taskId',
                        'grammarMarks',
                        'topicMarks',
                        'grammarCorrect',
                        'findings',
                        'feedback',
                      ],
                    },
                  },
                },
                required: ['evaluations'],
              },
            },
          }),
        'gemini-4-hydrogen-writing-eval',
        [0, 500, 1200],
        12000
      );

      const parsed = JSON.parse(interaction.output_text?.trim() || '{"evaluations":[]}') as {
        evaluations?: unknown[];
      };
      res.json({ evaluations: parsed.evaluations ?? [] });
    } catch (err) {
      console.warn('Writing evaluation error:', getErrorMessage(err));
      const formatted = formatFriendlyApiError(err);
      res.status(formatted.status).json({
        errorCode: formatted.errorCode,
        error: formatted.error,
      });
    }
  });

  if (!isProduction) {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  const server = http.createServer(app);

  // Real-time Gemini Live Voice Speaking Session WebSocket Bridge (/live)
  const wss = new WebSocketServer({ server, path: '/live' });

  wss.on('connection', async (clientWs: WebSocket, req) => {
    if (!process.env.GEMINI_API_KEY) {
      clientWs.send(
        JSON.stringify({
          error:
            'Gemini API key is not configured. Please add GEMINI_API_KEY in Settings > Secrets.',
        })
      );
      clientWs.close();
      return;
    }

    const reqUrl = new URL(req.url || '/live', `http://${req.headers.host || 'localhost'}`);
    const level = reqUrl.searchParams.get('level') || 'beginner';
    const scenario = reqUrl.searchParams.get('scenario') || 'Everyday Fluency Practice';
    const language = reqUrl.searchParams.get('language') === 'en' ? 'en' : 'bn';
    const motherLangParam = reqUrl.searchParams.get('motherLanguage') || language;
    const targetLanguageName = reqUrl.searchParams.get('targetLanguageName');
    const countryName = reqUrl.searchParams.get('countryName');
    const resolvedLang = resolveLearnerLanguage({
      targetLanguageName,
      countryName,
      motherLanguage: motherLangParam,
      language,
    });

    let session: Awaited<ReturnType<typeof liveAi.live.connect>> | null = null;

    try {
      session = await retryTransientCall(
        () =>
          liveAi.live.connect({
            model: 'gemini-4-live',
            config: {
              responseModalities: [Modality.AUDIO],
              inputAudioTranscription: {},
              outputAudioTranscription: {},
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName: 'Kore' },
                },
              },
              systemInstruction: `You are an encouraging, clear English speaking coach at Create Your Future (CYF).
The learner is a ${resolvedLang.isEnglish ? 'global' : `${resolvedLang.languageName}-speaking student from ${resolvedLang.countryName}`} at the ${level} level practicing the scenario: "${scenario}".
Keep turns natural and conversational (2-4 sentences) in clear English so they practice real English speaking. Gently model correct grammar and pronunciation, praise effort briefly, ${!resolvedLang.isEnglish ? `offer a brief ${resolvedLang.languageName} clarification only if the learner seems stuck, ` : ''}and always end with an inviting open question so the learner keeps speaking.`,
            },
            callbacks: {
              onopen: () => {
                if (clientWs.readyState === WebSocket.OPEN) {
                  clientWs.send(JSON.stringify({ ready: true }));
                }
              },
              onmessage: (message: LiveServerMessage) => {
                if (clientWs.readyState !== WebSocket.OPEN) return;
                const content = message.serverContent;

                if (content?.inputTranscription?.text) {
                  clientWs.send(
                    JSON.stringify({ inputTranscript: content.inputTranscription.text })
                  );
                }
                if (content?.outputTranscription?.text) {
                  clientWs.send(
                    JSON.stringify({ outputTranscript: content.outputTranscription.text })
                  );
                }
                for (const part of content?.modelTurn?.parts ?? []) {
                  if (part.inlineData?.data) {
                    clientWs.send(JSON.stringify({ audio: part.inlineData.data }));
                  }
                }
                if (content?.interrupted) {
                  clientWs.send(JSON.stringify({ interrupted: true }));
                }
                if (content?.turnComplete) {
                  clientWs.send(JSON.stringify({ turnComplete: true }));
                }
              },
              onerror: (err: unknown) => {
                console.error('Gemini Live session error:', getErrorMessage(err));
                const formatted = formatFriendlyApiError(err, resolvedLang);
                if (clientWs.readyState === WebSocket.OPEN) {
                  clientWs.send(
                    JSON.stringify({
                      errorCode: formatted.errorCode,
                      error: formatted.error,
                    })
                  );
                }
              },
              onclose: () => {
                if (clientWs.readyState === WebSocket.OPEN) {
                  clientWs.send(JSON.stringify({ closed: true }));
                }
              },
            },
          }),
        'gemini-4-live',
        [0, 600, 1500],
        15000
      );
    } catch (err) {
      console.error('Failed to connect Gemini Live:', getErrorMessage(err));
      const formatted = formatFriendlyApiError(err, resolvedLang);
      if (clientWs.readyState === WebSocket.OPEN) {
        clientWs.send(
          JSON.stringify({
            errorCode: formatted.errorCode,
            error: formatted.error,
          })
        );
        clientWs.close();
      }
      return;
    }

    clientWs.on('message', (raw) => {
      if (!session) return;
      try {
        const msg = JSON.parse(raw.toString()) as { audio?: string; text?: string };
        if (msg.audio) {
          session.sendRealtimeInput({
            audio: { data: msg.audio, mimeType: 'audio/pcm;rate=16000' },
          });
        } else if (msg.text) {
          session.sendRealtimeInput({ text: msg.text });
        }
      } catch (err) {
        console.error('Client WS message parse error:', err);
      }
    });

    clientWs.on('close', () => {
      try {
        session?.close();
      } catch {
        // ignore close errors
      }
    });
  });

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Create Your Future (CYF) server running at http://localhost:${PORT}`);
  });
}

startServer();
