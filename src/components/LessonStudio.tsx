import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Languages,
  Mic,
  RotateCcw,
  Square,
  Volume2,
  XCircle,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useUiStrings } from '../context/UiLanguageContext';
import {
  getLocalBengaliMeaning,
  getPartOfSpeechBn,
} from '../data/bengaliVocabDict';
import {
  getNativeDisplayName,
  isBengaliLanguageName,
  isEnglishLanguageName,
} from '../data/worldLanguages';
import type { AppLanguage, Lesson, PronunciationFeedback } from '../types/learning';
import { playPronunciationAudio } from '../utils/audioClient';
import {
  buildLessonBatchItems,
  fetchStaticContentPack,
  fetchTranslatedBatch,
  getBuiltinLessonPack,
  getFriendlyErrorMessage,
  getLessonCacheKey,
  readContentPackCache,
  writeContentPackCache,
} from '../utils/contentTranslator';
import {
  evaluatePronunciationLocally,
  isStaticHostHttpResponse,
  isStaticLiveServerMode,
} from '../utils/localSpeechFallback';
import {
  BengaliDictionaryPanel,
  ClickableEnglishText,
  useBengaliWordLookup,
} from './BengaliWordLookup';

interface LessonStudioProps {
  lesson: Lesson;
  language: AppLanguage;
  selectedCountry?: string;
  selectedLanguageName?: string;
  isCompleted: boolean;
  hasNextLesson: boolean;
  hasPrevLesson: boolean;
  onBackToCurriculum: () => void;
  onCompleteLesson: (lesson: Lesson) => void;
  onGoToAdjacentLesson: (direction: 'prev' | 'next') => void;
  onRecordSpeakingBonus: () => void;
}

type StudioTab = 'learn' | 'vocabulary' | 'practice' | 'speak';

const VOCAB_BATCH_CACHE_KEY = 'cyf_vocab_batch_v1';

function readBatchCache(key: string): Record<string, string> | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(VOCAB_BATCH_CACHE_KEY);
    const parsed = raw ? (JSON.parse(raw) as Record<string, Record<string, string>>) : {};
    return parsed[key] ?? null;
  } catch {
    return null;
  }
}

function writeBatchCache(key: string, value: Record<string, string>) {
  if (typeof window === 'undefined') return;
  try {
    const raw = window.localStorage.getItem(VOCAB_BATCH_CACHE_KEY);
    const parsed = raw ? (JSON.parse(raw) as Record<string, Record<string, string>>) : {};
    parsed[key] = value;
    window.localStorage.setItem(VOCAB_BATCH_CACHE_KEY, JSON.stringify(parsed));
  } catch {
    // ignore
  }
}

export function LessonStudio({
  lesson,
  language,
  selectedCountry = 'Bangladesh',
  selectedLanguageName = language === 'en' ? 'English' : 'Bengali',
  isCompleted,
  hasNextLesson,
  hasPrevLesson,
  onBackToCurriculum,
  onCompleteLesson,
  onGoToAdjacentLesson,
  onRecordSpeakingBonus,
}: LessonStudioProps) {
  const [activeTab, setActiveTab] = useState<StudioTab>('learn');
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [checkedExercises, setCheckedExercises] = useState<Record<string, boolean>>({});
  const [playingWord, setPlayingWord] = useState<string | null>(null);
  const [translatedVocabMap, setTranslatedVocabMap] = useState<Record<string, string>>({});
  const [translatedLessonMap, setTranslatedLessonMap] = useState<Record<string, string>>({});
  const [translatingLesson, setTranslatingLesson] = useState(false);
  const [lessonTranslationError, setLessonTranslationError] = useState<string | null>(null);
  const [lessonRetryNonce, setLessonRetryNonce] = useState(0);

  const [isRecording, setIsRecording] = useState(false);
  const [spokenDraft, setSpokenDraft] = useState('');
  const [evaluating, setEvaluating] = useState(false);
  const [feedback, setFeedback] = useState<PronunciationFeedback | null>(null);
  const [speechError, setSpeechError] = useState<string | null>(null);
  const lastPronPayloadRef = useRef<{
    audioBase64?: string;
    mimeType?: string;
    spokenTranscript?: string;
  } | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const isEnglishOnly = isEnglishLanguageName(selectedLanguageName);
  const isBengali = isBengaliLanguageName(selectedLanguageName);
  const assistEnabled = !isEnglishOnly;
  const displayLang = getNativeDisplayName(selectedLanguageName);
  const meaningBadgeLabel = isBengali ? 'বাংলা অর্থ' : displayLang;

  const { lookupResult, loading: lookupLoading, lookupError, lookup, clearLookup } =
    useBengaliWordLookup(selectedLanguageName, selectedCountry);

  const t = useUiStrings();
  const locLevel = t.levels[lesson.levelId];

  useEffect(() => {
    setActiveTab('learn');
    setAnswers({});
    setCheckedExercises({});
    setFeedback(null);
    setSpeechError(null);
    setSpokenDraft('');
    lastPronPayloadRef.current = null;
    clearLookup();
  }, [lesson.id, clearLookup]);

  // Translate full lesson content (title, objective, grammar rules, examples, dialogues, exercises) into active mother language
  useEffect(() => {
    if (isEnglishOnly) {
      setTranslatedLessonMap({});
      setTranslatingLesson(false);
      setLessonTranslationError(null);
      return;
    }

    const cacheKey = getLessonCacheKey(selectedLanguageName, lesson.id);
    const builtin = getBuiltinLessonPack(selectedLanguageName, lesson.id);
    const cached = { ...readContentPackCache(cacheKey), ...builtin };
    const items = buildLessonBatchItems(lesson);

    setTranslatedLessonMap(cached);
    setLessonTranslationError(null);

    let cancelled = false;
    const controller = new AbortController();
    const merged: Record<string, string> = { ...cached };

    const run = async () => {
      try {
        const staticBundle = await fetchStaticContentPack(
          selectedLanguageName,
          controller.signal
        );
        if (cancelled) return;
        const staticLesson = staticBundle?.lessons?.[lesson.id];
        if (staticLesson && Object.keys(staticLesson).length > 0) {
          Object.assign(merged, staticLesson);
          writeContentPackCache(cacheKey, merged);
          setTranslatedLessonMap({ ...merged });
        }

        const missing = Object.fromEntries(
          Object.entries(items).filter(([k]) => !merged[k])
        );
        if (Object.keys(missing).length === 0) {
          setTranslatingLesson(false);
          return;
        }

        setTranslatingLesson(true);
        const respMap = await fetchTranslatedBatch({
          items: missing,
          targetLanguageName: selectedLanguageName,
          countryName: selectedCountry,
          signal: controller.signal,
        });
        if (cancelled) return;
        Object.assign(merged, respMap);
        writeContentPackCache(cacheKey, merged);
        setTranslatedLessonMap({ ...merged });
        setLessonTranslationError(null);
      } catch (err) {
        if (!cancelled && !(err instanceof DOMException && err.name === 'AbortError')) {
          setLessonTranslationError(
            getFriendlyErrorMessage(err, t.errors.highDemand, t)
          );
        }
      } finally {
        if (!cancelled) {
          setTranslatingLesson(false);
        }
      }
    };

    void run();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [isEnglishOnly, lesson, selectedCountry, selectedLanguageName, lessonRetryNonce]);

  // Translate lesson vocabulary short meanings into non-English/non-Bengali world language when viewing Vocabulary tab
  useEffect(() => {
    if (isEnglishOnly || isBengali || activeTab !== 'vocabulary' || isStaticLiveServerMode()) return;
    const cacheKey = `${selectedLanguageName.toLowerCase()}:${lesson.id}`;
    const cached = readBatchCache(cacheKey);
    if (cached) {
      setTranslatedVocabMap(cached);
      return;
    }

    let cancelled = false;
    void fetch('/api/translate-vocab', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        words: lesson.vocabulary.map((v) => v.word),
        targetLanguageName: selectedLanguageName,
        countryName: selectedCountry,
      }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { meanings?: Record<string, string> } | null) => {
        if (!cancelled && data?.meanings) {
          writeBatchCache(cacheKey, data.meanings);
          setTranslatedVocabMap(data.meanings);
        }
      })
      .catch(() => {
        // silent fallback: user still has batch word meanings + single lookup
      });

    return () => {
      cancelled = true;
    };
  }, [activeTab, isBengali, isEnglishOnly, lesson.id, lesson.vocabulary, selectedCountry, selectedLanguageName]);

  const tr = (key: string, fallback: string): string => {
    if (isEnglishOnly) return fallback;
    const val = translatedLessonMap[key];
    return val && val.trim() ? val : fallback;
  };

  const trOptional = (key: string, englishSource?: string): string | null => {
    if (isEnglishOnly) return null;
    const val = translatedLessonMap[key];
    if (!val || !val.trim()) return null;
    const trimmed = val.trim();
    if (
      englishSource &&
      trimmed.toLowerCase() === englishSource.trim().toLowerCase()
    ) {
      return null;
    }
    return trimmed;
  };

  const handleListen = async (text: string, key: string) => {
    setPlayingWord(key);
    await playPronunciationAudio(text);
    setPlayingWord(null);
  };

  const handleSelectOption = (exerciseId: string, option: string) => {
    setAnswers((prev) => ({ ...prev, [exerciseId]: option }));
    setCheckedExercises((prev) => ({ ...prev, [exerciseId]: true }));
  };

  const startRecording = async () => {
    setSpeechError(null);
    setFeedback(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((tr) => tr.stop());
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = async () => {
          const result = String(reader.result || '');
          const base64 = result.split(',')[1] || '';
          await submitPronunciationCheck({
            audioBase64: base64,
            mimeType: blob.type || 'audio/webm',
          });
        };
        reader.readAsDataURL(blob);
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
    } catch {
      setSpeechError(t.lesson.micUnavailable);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const submitPronunciationCheck = async (payload: {
    audioBase64?: string;
    mimeType?: string;
    spokenTranscript?: string;
  }) => {
    lastPronPayloadRef.current = payload;
    if (isStaticLiveServerMode()) {
      setFeedback(
        evaluatePronunciationLocally({
          targetText: lesson.speakingPrompt.targetSentence,
          spokenTranscript: payload.spokenTranscript,
          hasAudio: Boolean(payload.audioBase64),
        })
      );
      onRecordSpeakingBonus();
      return;
    }
    setEvaluating(true);
    setSpeechError(null);
    try {
      const resp = await fetch('/api/pronunciation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...payload,
          targetText: lesson.speakingPrompt.targetSentence,
          level: lesson.levelId,
          language,
          targetLanguageName: selectedLanguageName,
          countryName: selectedCountry,
        }),
      });
      if (isStaticHostHttpResponse(resp)) {
        setFeedback(
          evaluatePronunciationLocally({
            targetText: lesson.speakingPrompt.targetSentence,
            spokenTranscript: payload.spokenTranscript,
            hasAudio: Boolean(payload.audioBase64),
          })
        );
        onRecordSpeakingBonus();
        return;
      }
      const data = await resp.json().catch(() => null);
      if (!resp.ok) {
        setSpeechError(
          getFriendlyErrorMessage(data, t.errors.pronunciationFailed, t)
        );
      } else {
        setFeedback(data as PronunciationFeedback);
        onRecordSpeakingBonus();
      }
    } catch {
      setFeedback(
        evaluatePronunciationLocally({
          targetText: lesson.speakingPrompt.targetSentence,
          spokenTranscript: payload.spokenTranscript,
          hasAudio: Boolean(payload.audioBase64),
        })
      );
      onRecordSpeakingBonus();
    } finally {
      setEvaluating(false);
    }
  };

  const exercisesCorrectCount = lesson.exercises.filter(
    (ex) => answers[ex.id] === ex.correctAnswer
  ).length;

  const localizedModuleTitle = tr('meta.moduleTitle', lesson.moduleTitle);
  const localizedLessonTitle = tr('meta.title', lesson.title);
  const localizedObjective = tr('meta.objective', lesson.objective);
  const localizedGrammarTitle = tr('grammar.title', lesson.grammar.title);
  const localizedGrammarExplanation = tr(
    'grammar.explanation',
    lesson.grammar.explanation
  );
  const localizedGrammarTip = tr('grammar.tip', lesson.grammar.tip);
  const translatedModelExample = trOptional(
    'grammar.correctExample',
    lesson.grammar.correctExample
  );
  const localizedDialogueContext = tr('dialogue.context', lesson.dialogue.context);
  const localizedSpeakContext = tr('speak.contextNote', lesson.speakingPrompt.contextNote);
  const translatedTargetSentence = trOptional(
    'speak.targetSentence',
    lesson.speakingPrompt.targetSentence
  );

  return (
    <div className="mx-auto max-w-[1100px] space-y-6 px-4 py-8 sm:px-6">
      {/* Lesson Breadcrumb & Meta */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={onBackToCurriculum}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {t.lesson.backToCurriculum(locLevel.shortLabel)}
          </button>
          <p className="text-xs font-medium text-slate-500">
            {t.lesson.metaLine(
              locLevel.shortLabel,
              lesson.moduleIndex,
              localizedModuleTitle,
              lesson.lessonNumber,
              lesson.durationMinutes
            )}
          </p>
          <h1 className="font-display text-2xl font-semibold text-slate-900 sm:text-3xl">
            {localizedLessonTitle}
          </h1>
          <p className="text-sm text-slate-600">
            {isEnglishOnly ? (
              localizedObjective
            ) : (
              <span>{localizedObjective}</span>
            )}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={!hasPrevLesson}
            onClick={() => onGoToAdjacentLesson('prev')}
            className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {t.lesson.prev}
          </button>
          <button
            type="button"
            disabled={!hasNextLesson}
            onClick={() => onGoToAdjacentLesson('next')}
            className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
          >
            {t.lesson.next}
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {translatingLesson && (
        <div
          data-testid="lesson-translating-notice"
          className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-2 text-xs font-medium text-blue-800"
        >
          {t.lesson.translatingLesson(displayLang)}
        </div>
      )}

      {lessonTranslationError && !translatingLesson && (
        <div
          data-testid="lesson-translation-error"
          className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-900"
        >
          <span>{lessonTranslationError}</span>
          <button
            type="button"
            onClick={() => setLessonRetryNonce((n) => n + 1)}
            className="rounded-md border border-amber-300 bg-white px-2.5 py-1 font-semibold text-amber-900 hover:bg-amber-100"
          >
            {t.errors.retryBtn}
          </button>
        </div>
      )}

      {/* 4-Part Interactive Learning Stage Tabs */}
      <div
        role="tablist"
        aria-label="Lesson learning stages"
        className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1"
      >
        {(
          [
            { id: 'learn', label: t.lesson.tabs.learn },
            { id: 'vocabulary', label: t.lesson.tabs.vocabulary },
            { id: 'practice', label: t.lesson.tabs.practice },
            { id: 'speak', label: t.lesson.tabs.speak },
          ] as { id: StudioTab; label: string }[]
        ).map((tab) => (
          <button
            key={tab.id}
            role="tab"
            type="button"
            aria-selected={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              activeTab === tab.id
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Instant Mother-Language Word / Sentence Dictionary Bar */}
      {assistEnabled && (
        <BengaliDictionaryPanel
          targetLanguageName={selectedLanguageName}
          lookupResult={lookupResult}
          loading={lookupLoading}
          lookupError={lookupError}
          onSearch={(q) => lookup(q, lesson.title)}
          onClear={clearLookup}
        />
      )}

      {/* Stage 1: Grammar & Concept */}
      {activeTab === 'learn' && (
        <section className="space-y-6 rounded-xl border border-slate-200 bg-white p-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-medium text-blue-700">
              <BookOpen className="h-4 w-4" />
              <span>{t.lesson.coreRuleLabel}</span>
            </div>
            <h2 className="font-display text-xl font-semibold text-slate-900">
              {localizedGrammarTitle}
            </h2>
            <p
              dir="ltr"
              className="rounded-lg bg-slate-50 px-4 py-3 font-mono text-xs font-medium text-slate-800 border border-slate-200"
            >
              {lesson.grammar.formula}
            </p>
            <p className="pt-2 text-sm leading-relaxed text-slate-700">
              {localizedGrammarExplanation}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold text-emerald-800">
                  {t.lesson.naturalModelSentence}
                </p>
                <div className="flex items-center gap-3">
                  {assistEnabled && (
                    <button
                      type="button"
                      onClick={() => lookup(lesson.grammar.correctExample)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline"
                    >
                      <Languages className="h-3.5 w-3.5" />
                      {meaningBadgeLabel}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      handleListen(lesson.grammar.correctExample, 'grammar-correct')
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 hover:underline"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    {playingWord === 'grammar-correct' ? t.lesson.playing : t.lesson.listen}
                  </button>
                </div>
              </div>
              <p dir="ltr" className="mt-2 text-sm font-medium text-slate-900">
                &ldquo;
                <ClickableEnglishText
                  text={lesson.grammar.correctExample}
                  enabled={assistEnabled}
                  onLookupWord={lookup}
                />
                &rdquo;
              </p>
              {translatedModelExample && (
                <p className="mt-1.5 text-xs text-emerald-900/90">
                  {t.lesson.translationPrefix} {translatedModelExample}
                </p>
              )}
            </div>

            <div className="rounded-lg border border-rose-200 bg-rose-50/50 p-4">
              <p className="text-xs font-semibold text-rose-800">
                {t.lesson.commonMistakeLabel}
              </p>
              <p dir="ltr" className="mt-2 text-sm text-slate-700 line-through decoration-rose-400">
                &ldquo;{lesson.grammar.commonMistake}&rdquo;
              </p>
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-semibold text-slate-900">{t.lesson.coachTipLabel}</p>
            <p className="mt-1 text-sm text-slate-700">
              {localizedGrammarTip}
            </p>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setActiveTab('vocabulary')}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
            >
              {t.lesson.nextToVocabulary}
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </section>
      )}

      {/* Stage 2: Vocabulary & Native Audio */}
      {activeTab === 'vocabulary' && (
        <section className="space-y-6 rounded-xl border border-slate-200 bg-white p-6">
          <div>
            <h2 className="font-display text-xl font-semibold text-slate-900">
              {t.lesson.vocabHeading}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {t.lesson.vocabSub}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {lesson.vocabulary.map((item, idx) => {
              const translatedWordMeaning = trOptional(
                `vocab.${idx}.wordMeaning`,
                item.meaning
              );
              const localMeaning = isBengali
                ? getLocalBengaliMeaning(item.word) ?? translatedWordMeaning
                : assistEnabled
                  ? translatedVocabMap[item.word] ??
                    translatedVocabMap[item.word.toLowerCase()] ??
                    translatedWordMeaning
                  : null;
              const partOfSpeechText = isBengali
                ? getPartOfSpeechBn(item.partOfSpeech)
                : tr(`vocab.${idx}.partOfSpeech`, item.partOfSpeech);
              const translatedExample = trOptional(`vocab.${idx}.example`, item.example);
              const wordMeaningLine = tr(`vocab.${idx}.wordMeaning`, item.meaning);
              const showDistinctLocalBadge =
                Boolean(localMeaning) &&
                localMeaning!.trim().toLowerCase() !== wordMeaningLine.trim().toLowerCase();

              return (
                <div
                  key={item.word}
                  data-testid={`vocab-card-${item.word.toLowerCase()}`}
                  className="flex flex-col justify-between rounded-lg border border-slate-200 p-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 dir="ltr" className="text-base font-semibold text-slate-900">
                          {item.word}
                        </h3>
                        <p className="mt-0.5 text-xs text-slate-500">
                          <span dir="ltr" className="font-mono">
                            {item.ipa}
                          </span>
                          <span aria-hidden="true"> · </span>
                          <span>{partOfSpeechText}</span>
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          handleListen(`${item.word}. ${item.example}`, item.word)
                        }
                        aria-label={`${t.lesson.listen}: ${item.word}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <Volume2 className="h-3.5 w-3.5 text-blue-700" />
                        {playingWord === item.word ? t.lesson.playing : t.lesson.listen}
                      </button>
                    </div>

                    {showDistinctLocalBadge ? (
                      <p className="mt-2.5 rounded-md border border-emerald-200 bg-emerald-50/70 px-3 py-1.5 text-sm font-semibold text-emerald-900">
                        {meaningBadgeLabel}: {localMeaning}
                      </p>
                    ) : null}

                    <p className="mt-2.5 text-sm text-slate-700">
                      {wordMeaningLine}
                    </p>
                  </div>
                  <div className="mt-3 space-y-1 border-t border-slate-100 pt-2.5">
                    <p dir="ltr" className="text-xs italic text-slate-600">
                      &ldquo;
                      <ClickableEnglishText
                        text={item.example}
                        enabled={assistEnabled}
                        onLookupWord={lookup}
                      />
                      &rdquo;
                    </p>
                    {translatedExample && (
                      <p className="text-xs text-slate-500">{translatedExample}</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setActiveTab('practice')}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
            >
              {t.lesson.nextToPractice}
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </section>
      )}

      {/* Stage 3: Dialogue & Guided Practice */}
      {activeTab === 'practice' && (
        <section className="space-y-6 rounded-xl border border-slate-200 bg-white p-6">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
              <div>
                <h2 className="font-display text-lg font-semibold text-slate-900">
                  {t.lesson.dialogueTitle}
                </h2>
                <p className="text-xs text-slate-500">
                  {t.lesson.dialogueSetting} {localizedDialogueContext}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  handleListen(
                    lesson.dialogue.lines.map((l) => l.text).join(' '),
                    'dialogue-all'
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
              >
                <Volume2 className="h-3.5 w-3.5 text-blue-700" />
                {playingWord === 'dialogue-all' ? t.lesson.playing : t.lesson.hearFullDialogue}
              </button>
            </div>
            <div className="space-y-3">
              {lesson.dialogue.lines.map((line, i) => {
                const translatedLine = trOptional(`dialogue.line.${i}`, line.text);
                return (
                  <div key={i} className="space-y-0.5 text-sm text-slate-800">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p dir="ltr">
                        <strong className="font-semibold text-slate-900">
                          {line.speaker}:
                        </strong>{' '}
                        <ClickableEnglishText
                          text={line.text}
                          enabled={assistEnabled}
                          onLookupWord={lookup}
                        />
                      </p>
                      {assistEnabled && (
                        <button
                          type="button"
                          onClick={() => lookup(line.text)}
                          className="text-xs font-medium text-blue-700 hover:underline shrink-0"
                        >
                          {meaningBadgeLabel}
                        </button>
                      )}
                    </div>
                    {translatedLine && (
                      <p className="text-xs text-slate-500">{translatedLine}</p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold text-slate-900">
                {t.lesson.understandingCheckTitle}
              </h3>
              <span className="font-mono text-xs tabular-nums text-slate-600">
                {t.lesson.accurateCount(exercisesCorrectCount, lesson.exercises.length)}
              </span>
            </div>

            {lesson.exercises.map((ex, idx) => {
              const selected = answers[ex.id];
              const checked = checkedExercises[ex.id];
              const isRight = selected === ex.correctAnswer;
              const promptLoc = tr(`ex.${idx}.prompt`, ex.prompt);
              const explanationLoc = tr(`ex.${idx}.explanation`, ex.explanation);

              return (
                <div
                  key={ex.id}
                  className="space-y-3 rounded-lg border border-slate-200 p-4"
                >
                  <p className="text-sm font-medium text-slate-900">
                    <span className="font-mono text-xs text-slate-500 mr-2">
                      0{idx + 1}.
                    </span>
                    {promptLoc}
                  </p>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {ex.options.map((opt) => {
                      const isPicked = selected === opt;
                      const showCorrect = checked && opt === ex.correctAnswer;
                      const showWrong = checked && isPicked && opt !== ex.correctAnswer;
                      return (
                        <button
                          key={opt}
                          type="button"
                          dir="ltr"
                          onClick={() => handleSelectOption(ex.id, opt)}
                          className={`flex min-h-[42px] items-center justify-between rounded-lg border px-3.5 py-2 text-left text-xs font-medium transition-colors ${
                            showCorrect
                              ? 'border-emerald-600 bg-emerald-50 text-emerald-900'
                              : showWrong
                                ? 'border-rose-600 bg-rose-50 text-rose-900'
                                : isPicked
                                  ? 'border-blue-700 bg-blue-50 text-blue-900'
                                  : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50'
                          }`}
                        >
                          <span>{opt}</span>
                          {showCorrect && (
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
                          )}
                          {showWrong && (
                            <XCircle className="h-4 w-4 shrink-0 text-rose-700" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                  {checked && (
                    <p
                      className={`text-xs leading-relaxed ${
                        isRight ? 'text-emerald-800' : 'text-slate-700'
                      }`}
                    >
                      <strong>
                        {isRight ? t.lesson.correctPrefix : t.lesson.explanationPrefix}
                      </strong>
                      {explanationLoc}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setActiveTab('speak')}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
            >
              {t.lesson.nextToSpeak}
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </section>
      )}

      {/* Stage 4: AI Pronunciation Studio */}
      {activeTab === 'speak' && (
        <section className="space-y-6 rounded-xl border border-slate-200 bg-white p-6">
          <div className="space-y-2">
            <h2 className="font-display text-xl font-semibold text-slate-900">
              {t.lesson.pronHeading}
            </h2>
            <p className="text-sm text-slate-600">
              {t.lesson.pronSub}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-500">
                {t.lesson.targetSentenceLabel} · {t.lesson.focusSoundsLabel}{' '}
                {lesson.speakingPrompt.focusSounds.join(', ')}
              </span>
              <div className="flex items-center gap-2">
                {assistEnabled && (
                  <button
                    type="button"
                    onClick={() => lookup(lesson.speakingPrompt.targetSentence)}
                    className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-50"
                  >
                    <Languages className="h-3.5 w-3.5" />
                    {meaningBadgeLabel}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() =>
                    handleListen(lesson.speakingPrompt.targetSentence, 'target-speak')
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                >
                  <Volume2 className="h-3.5 w-3.5 text-blue-700" />
                  {playingWord === 'target-speak' ? t.lesson.playing : t.lesson.hearModelAudio}
                </button>
              </div>
            </div>
            <p dir="ltr" className="font-display text-xl font-medium text-slate-900">
              &ldquo;
              <ClickableEnglishText
                text={lesson.speakingPrompt.targetSentence}
                enabled={assistEnabled}
                onLookupWord={lookup}
              />
              &rdquo;
            </p>
            {translatedTargetSentence && (
              <p className="text-xs font-medium text-slate-700">
                {t.lesson.translationPrefix} {translatedTargetSentence}
              </p>
            )}
            <p className="text-xs text-slate-600">{localizedSpeakContext}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {!isRecording ? (
              <button
                type="button"
                disabled={evaluating}
                onClick={startRecording}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
              >
                <Mic className="h-4 w-4" />
                {t.lesson.recordVoice}
              </button>
            ) : (
              <button
                type="button"
                onClick={stopRecording}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-rose-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-800"
              >
                <Square className="h-4 w-4" />
                {t.lesson.stopAnalyze}
              </button>
            )}

            {evaluating && (
              <span className="text-xs font-medium text-slate-600">
                {t.lesson.analyzingLabel}
              </span>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              submitPronunciationCheck({ spokenTranscript: spokenDraft });
            }}
            className="space-y-2 border-t border-slate-200 pt-4"
          >
            <label
              htmlFor="lesson-spoken-draft"
              className="block text-xs font-medium text-slate-600"
            >
              {t.lesson.typedFallbackLabel}
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                id="lesson-spoken-draft"
                type="text"
                value={spokenDraft}
                onChange={(e) => setSpokenDraft(e.target.value)}
                placeholder={t.lesson.typedFallbackPlaceholder}
                className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
              />
              <button
                type="submit"
                disabled={evaluating || !spokenDraft.trim()}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50"
              >
                {t.lesson.analyzeTextBtn}
              </button>
            </div>
          </form>

          {speechError && (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-rose-200 bg-rose-50 p-4 text-xs text-rose-900"
            >
              <span>{speechError}</span>
              {lastPronPayloadRef.current && (
                <button
                  type="button"
                  disabled={evaluating}
                  onClick={() => {
                    if (lastPronPayloadRef.current) {
                      void submitPronunciationCheck(lastPronPayloadRef.current);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-white px-3 py-1.5 text-xs font-semibold text-rose-800 hover:bg-rose-100 disabled:opacity-50 shrink-0"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  {t.errors.retryBtn}
                </button>
              )}
            </div>
          )}

          {feedback && (
            <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-5">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-lg border border-slate-200 bg-white p-3">
                  <p className="text-xs text-slate-500">{t.lesson.overall}</p>
                  <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-blue-700">
                    {feedback.overallScore}%
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 bg-white p-3">
                  <p className="text-xs text-slate-500">{t.lesson.accuracy}</p>
                  <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-slate-900">
                    {feedback.accuracyScore}%
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 bg-white p-3">
                  <p className="text-xs text-slate-500">{t.lesson.fluency}</p>
                  <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-slate-900">
                    {feedback.fluencyScore}%
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 bg-white p-3">
                  <p className="text-xs text-slate-500">{t.lesson.clarity}</p>
                  <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-slate-900">
                    {feedback.clarityScore}%
                  </p>
                </div>
              </div>

              <p className="text-xs text-slate-700">
                <strong>{t.lesson.heardLabel}</strong> &ldquo;{feedback.transcript}&rdquo;
              </p>

              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-slate-800">
                  {t.lesson.coachingTipsLabel}
                </p>
                <ul className="list-disc space-y-1 pl-4 text-xs text-slate-700">
                  {feedback.actionableTips.map((tip, idx) => (
                    <li key={idx}>{tip}</li>
                  ))}
                </ul>
              </div>

              <p className="text-xs font-medium text-emerald-800">
                {feedback.encouragingNote}
              </p>
            </div>
          )}
        </section>
      )}

      {/* Persistent Lesson Completion Bar */}
      <footer className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-5 py-4">
        <div className="text-xs text-slate-600">
          {isCompleted ? (
            <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700">
              <CheckCircle2 className="h-4 w-4" />
              {t.lesson.completedFooter}
            </span>
          ) : (
            <span>
              {t.lesson.incompleteFooterPrefix}{' '}
              <strong className="font-mono tabular-nums text-slate-900">
                +{lesson.xpReward} XP
              </strong>{' '}
              {t.lesson.incompleteFooterSuffix}
            </span>
          )}
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onCompleteLesson(lesson)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-emerald-700 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800"
          >
            <CheckCircle2 className="h-4 w-4" />
            {isCompleted
              ? t.lesson.relogReview
              : t.lesson.completeLessonBtn(lesson.xpReward)}
          </button>

          {hasNextLesson && (
            <button
              type="button"
              onClick={() => onGoToAdjacentLesson('next')}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-800"
            >
              {t.lesson.nextLessonBtn}
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </footer>
    </div>
  );
}
