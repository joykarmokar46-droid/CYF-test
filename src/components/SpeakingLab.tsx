import {
  Mic,
  PhoneCall,
  PhoneOff,
  RotateCcw,
  Send,
  Square,
  Volume2,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useUiStrings } from '../context/UiLanguageContext';
import { LEVEL_LIST } from '../data/levelsMeta';
import { isEnglishLanguageName } from '../data/worldLanguages';
import type { AppLanguage, LevelId, PronunciationFeedback } from '../types/learning';
import {
  base64Pcm24kToAudioBuffer,
  float32ToPcm16Base64,
  playPronunciationAudio,
} from '../utils/audioClient';
import {
  fetchTranslatedBatch,
  getFriendlyErrorMessage,
} from '../utils/contentTranslator';
import {
  evaluatePronunciationLocally,
  generateLocalDialogueReply,
  isStaticHostHttpResponse,
  isStaticLiveServerMode,
} from '../utils/localSpeechFallback';
import {
  BengaliDictionaryPanel,
  ClickableEnglishText,
  useBengaliWordLookup,
} from './BengaliWordLookup';

interface SpeakingLabProps {
  activeLevel: LevelId;
  language: AppLanguage;
  selectedCountry?: string;
  selectedLanguageName?: string;
  onLogSpeakingSession: (minutes?: number) => void;
}

interface TurnEntry {
  id: string;
  role: 'user' | 'tutor';
  text: string;
  grammarUpgrade?: string;
  vocabularyTip?: string;
}

const SCENARIOS: Record<LevelId, { title: string; opener: string; samplePrompt: string }[]> = {
  beginner: [
    {
      title: 'Morning Coffee & Self-Introduction',
      opener: 'Good morning! Welcome to the CYF speaking studio. What is your name and what do you enjoy studying?',
      samplePrompt: 'Good morning, my name is Alex and I am learning English to advance my career.',
    },
    {
      title: 'Ordering Lunch & Polite Requests',
      opener: 'Hello! I am taking orders at the cafe today. What would you like to eat or drink?',
      samplePrompt: 'Could I have a grilled sandwich and a cup of green tea, please?',
    },
  ],
  intermediate: [
    {
      title: 'Job Interview: Past Projects',
      opener: 'Thanks for joining today. Tell me about a project you completed recently and what you learned from it.',
      samplePrompt: 'Last quarter I led a small redesign project, and it taught me how to coordinate feedback clearly.',
    },
    {
      title: 'Rescheduling a Client Meeting',
      opener: 'Hi there—I heard Thursday might be tight for your team. How would you like to adjust our call?',
      samplePrompt: 'I apologize for the shift; could we move our call to Friday morning at ten instead?',
    },
  ],
  expert: [
    {
      title: 'Academic Critique & Balanced Debate',
      opener: 'Some educators argue that grammar rules slow down natural speaking. Where do you stand on that trade-off?',
      samplePrompt: 'While memorizing isolated rules can create hesitation, understanding syntax unlocks confident precision.',
    },
    {
      title: 'Analytical Root-Cause Discussion',
      opener: 'Had we launched the feedback feature earlier, what impact might it have had on learner retention?',
      samplePrompt: 'Had we launched earlier, daily streaks would likely have remained far higher across the cohort.',
    },
  ],
  advanced: [
    {
      title: 'Executive Boardroom Briefing',
      opener: 'We have five minutes before the board votes. Give me your headline recommendation and key risk safeguard.',
      samplePrompt: 'We recommend approving the Q4 rollout today; it cuts delivery lag by 35% while protecting SLA uptime.',
    },
    {
      title: 'Press Q&A Under Pressure',
      opener: "Critics say your platform's 70% exam threshold is too strict. How do you respond publicly?",
      samplePrompt: 'Learners deserve credentials employers trust; a 70% standard ensures every graduate speaks with real readiness.',
    },
  ],
};

export function SpeakingLab({
  activeLevel,
  language,
  selectedCountry = 'Bangladesh',
  selectedLanguageName = language === 'en' ? 'English' : 'Bengali',
  onLogSpeakingSession,
}: SpeakingLabProps) {
  const [level, setLevel] = useState<LevelId>(activeLevel);
  const [mode, setMode] = useState<'conversation' | 'pronunciation'>('conversation');
  const [scenarioIdx, setScenarioIdx] = useState(0);

  const t = useUiStrings();
  const assistEnabled = !isEnglishLanguageName(selectedLanguageName);
  const { lookupResult, loading: lookupLoading, lookupError, lookup, clearLookup } =
    useBengaliWordLookup(selectedLanguageName, selectedCountry);
  const scenariosForLevel = SCENARIOS[level];
  const currentScenario = scenariosForLevel[scenarioIdx] ?? scenariosForLevel[0];
  const localizedScenarioTitle =
    t.scenarioTitles[level]?.[scenarioIdx] ?? currentScenario.title;

  const [liveStatus, setLiveStatus] = useState<'idle' | 'connecting' | 'live'>('idle');
  const [liveError, setLiveError] = useState<string | null>(null);
  const [liveTranscripts, setLiveTranscripts] = useState<
    { speaker: 'You' | 'Coach'; text: string }[]
  >([]);

  const wsRef = useRef<WebSocket | null>(null);
  const inputCtxRef = useRef<AudioContext | null>(null);
  const outputCtxRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const nextPlayTimeRef = useRef(0);
  const activeSourcesRef = useRef<AudioBufferSourceNode[]>([]);

  const [turns, setTurns] = useState<TurnEntry[]>([
    {
      id: 'init-0',
      role: 'tutor',
      text: currentScenario.opener,
    },
  ]);
  const [tutorTranslations, setTutorTranslations] = useState<Record<string, string>>({});
  const [draftReply, setDraftReply] = useState('');
  const [sendingTurn, setSendingTurn] = useState(false);
  const [turnError, setTurnError] = useState<string | null>(null);
  const lastTurnMessageRef = useRef<string | null>(null);

  const [targetPhrase, setTargetPhrase] = useState(currentScenario.samplePrompt);
  const [spokenInput, setSpokenInput] = useState('');
  const [isRecordingPron, setIsRecordingPron] = useState(false);
  const [analyzingPron, setAnalyzingPron] = useState(false);
  const [pronFeedback, setPronFeedback] = useState<PronunciationFeedback | null>(null);
  const [pronError, setPronError] = useState<string | null>(null);
  const lastPronPayloadRef = useRef<{
    audioBase64?: string;
    mimeType?: string;
    spokenTranscript?: string;
  } | null>(null);
  const pronRecorderRef = useRef<MediaRecorder | null>(null);
  const pronChunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    const nextScenario = SCENARIOS[level][0];
    setScenarioIdx(0);
    setTurns([{ id: `init-${level}`, role: 'tutor', text: nextScenario.opener }]);
    setTargetPhrase(nextScenario.samplePrompt);
    setPronFeedback(null);
    setTurnError(null);
    setPronError(null);
  }, [level]);

  // Translate Coach Claire's English dialogue turns into the active mother language cleanly
  useEffect(() => {
    if (!assistEnabled) {
      setTutorTranslations({});
      return;
    }

    const langKeyPrefix = `${selectedLanguageName.trim().toLowerCase()}::`;
    const missing: Record<string, string> = {};
    for (const turn of turns) {
      if (turn.role === 'tutor') {
        const key = `${langKeyPrefix}${turn.id}`;
        if (!tutorTranslations[key]) {
          missing[key] = turn.text;
        }
      }
    }

    if (Object.keys(missing).length === 0) return;

    let cancelled = false;
    const controller = new AbortController();

    void fetchTranslatedBatch({
      items: missing,
      targetLanguageName: selectedLanguageName,
      countryName: selectedCountry,
      signal: controller.signal,
    })
      .then((respMap) => {
        if (!cancelled && Object.keys(respMap).length > 0) {
          setTutorTranslations((prev) => ({ ...prev, ...respMap }));
        }
      })
      .catch(() => {
        // graceful fallback: user can still click any word for instant meaning
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [assistEnabled, turns, selectedCountry, selectedLanguageName]);

  const selectScenario = (idx: number) => {
    const chosen = SCENARIOS[level][idx];
    if (!chosen) return;
    setScenarioIdx(idx);
    setTurns([{ id: `init-${level}-${idx}`, role: 'tutor', text: chosen.opener }]);
    setTargetPhrase(chosen.samplePrompt);
    setPronFeedback(null);
    setTurnError(null);
  };

  const stopLiveCall = () => {
    try {
      processorRef.current?.disconnect();
    } catch {
      // ignore
    }
    streamRef.current?.getTracks().forEach((tr) => tr.stop());
    inputCtxRef.current?.close().catch(() => {});
    outputCtxRef.current?.close().catch(() => {});
    activeSourcesRef.current.forEach((src) => {
      try {
        src.stop();
      } catch {
        // ignore
      }
    });
    activeSourcesRef.current = [];
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.close();
    }
    wsRef.current = null;
    setLiveStatus('idle');
  };

  useEffect(() => {
    return () => {
      stopLiveCall();
    };
  }, []);

  const startLiveCall = async () => {
    setLiveError(null);
    setLiveStatus('connecting');
    setLiveTranscripts([]);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const inputCtx = new AudioContext({ sampleRate: 16000 });
      const outputCtx = new AudioContext({ sampleRate: 24000 });
      inputCtxRef.current = inputCtx;
      outputCtxRef.current = outputCtx;
      nextPlayTimeRef.current = outputCtx.currentTime;

      const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${wsProtocol}//${window.location.host}/live?level=${encodeURIComponent(level)}&scenario=${encodeURIComponent(currentScenario.title)}&language=${encodeURIComponent(language)}&targetLanguageName=${encodeURIComponent(selectedLanguageName)}&countryName=${encodeURIComponent(selectedCountry)}`;
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        const source = inputCtx.createMediaStreamSource(stream);
        const processor = inputCtx.createScriptProcessor(4096, 1, 1);
        processorRef.current = processor;

        processor.onaudioprocess = (e) => {
          if (ws.readyState !== WebSocket.OPEN) return;
          const base64 = float32ToPcm16Base64(e.inputBuffer.getChannelData(0));
          ws.send(JSON.stringify({ audio: base64 }));
        };

        source.connect(processor);
        processor.connect(inputCtx.destination);
      };

      ws.onmessage = (event) => {
        const msg = JSON.parse(event.data) as {
          ready?: boolean;
          audio?: string;
          inputTranscript?: string;
          outputTranscript?: string;
          interrupted?: boolean;
          error?: string;
        };

        if (msg.ready) {
          setLiveStatus('live');
          onLogSpeakingSession(5);
        }

        if (msg.error) {
          setLiveError(
            getFriendlyErrorMessage(msg, t.speaking.liveInterrupted, t)
          );
          stopLiveCall();
          return;
        }

        if (msg.inputTranscript) {
          setLiveTranscripts((prev) => [
            ...prev,
            { speaker: 'You', text: msg.inputTranscript! },
          ]);
        }

        if (msg.outputTranscript) {
          setLiveTranscripts((prev) => [
            ...prev,
            { speaker: 'Coach', text: msg.outputTranscript! },
          ]);
        }

        if (msg.interrupted) {
          activeSourcesRef.current.forEach((src) => {
            try {
              src.stop();
            } catch {
              // ignore
            }
          });
          activeSourcesRef.current = [];
          if (outputCtxRef.current) {
            nextPlayTimeRef.current = outputCtxRef.current.currentTime;
          }
        }

        if (msg.audio && outputCtxRef.current) {
          const ctx = outputCtxRef.current;
          const buffer = base64Pcm24kToAudioBuffer(ctx, msg.audio);
          const source = ctx.createBufferSource();
          source.buffer = buffer;
          source.connect(ctx.destination);
          const startAt = Math.max(ctx.currentTime, nextPlayTimeRef.current);
          source.start(startAt);
          nextPlayTimeRef.current = startAt + buffer.duration;
          activeSourcesRef.current.push(source);
        }
      };

      ws.onerror = () => {
        setLiveError(t.speaking.liveInterrupted);
        stopLiveCall();
      };
    } catch {
      setLiveError(t.speaking.liveMicUnavailable);
      stopLiveCall();
    }
  };

  const submitTurnText = async (message: string, historyToSend: TurnEntry[]) => {
    lastTurnMessageRef.current = message;
    setTurnError(null);
    if (isStaticLiveServerMode()) {
      const local = generateLocalDialogueReply({
        level,
        scenario: currentScenario.title,
        userMessage: message,
      });
      setTurns((prev) => [
        ...prev,
        {
          id: `tutor-${Date.now()}`,
          role: 'tutor',
          text: `${local.tutorReply} ${local.followUpPrompt}`,
          grammarUpgrade: local.grammarUpgrade,
          vocabularyTip: local.vocabularyTip,
        },
      ]);
      onLogSpeakingSession(4);
      return;
    }
    setSendingTurn(true);
    try {
      const resp = await fetch('/api/speaking/respond', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          level,
          scenario: currentScenario.title,
          history: historyToSend.map((turn) => ({ role: turn.role, text: turn.text })),
          userMessage: message,
          language,
          targetLanguageName: selectedLanguageName,
          countryName: selectedCountry,
        }),
      });
      if (isStaticHostHttpResponse(resp)) {
        const local = generateLocalDialogueReply({
          level,
          scenario: currentScenario.title,
          userMessage: message,
        });
        const tutorTurn: TurnEntry = {
          id: `tutor-${Date.now()}`,
          role: 'tutor',
          text: `${local.tutorReply} ${local.followUpPrompt}`,
          grammarUpgrade: local.grammarUpgrade,
          vocabularyTip: local.vocabularyTip,
        };
        setTurns((prev) => [...prev, tutorTurn]);
        onLogSpeakingSession(4);
        return;
      }
      const data = await resp.json().catch(() => null);
      if (!resp.ok) {
        setTurnError(getFriendlyErrorMessage(data, t.errors.speakingFailed, t));
      } else {
        const tutorTurn: TurnEntry = {
          id: `tutor-${Date.now()}`,
          role: 'tutor',
          text: `${data.tutorReply} ${data.followUpPrompt}`,
          grammarUpgrade: data.grammarUpgrade,
          vocabularyTip: data.vocabularyTip,
        };
        setTurns((prev) => [...prev, tutorTurn]);
        onLogSpeakingSession(4);
      }
    } catch {
      const local = generateLocalDialogueReply({
        level,
        scenario: currentScenario.title,
        userMessage: message,
      });
      const tutorTurn: TurnEntry = {
        id: `tutor-${Date.now()}`,
        role: 'tutor',
        text: `${local.tutorReply} ${local.followUpPrompt}`,
        grammarUpgrade: local.grammarUpgrade,
        vocabularyTip: local.vocabularyTip,
      };
      setTurns((prev) => [...prev, tutorTurn]);
      onLogSpeakingSession(4);
    } finally {
      setSendingTurn(false);
    }
  };

  const sendTurnMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    const message = draftReply.trim();
    if (!message || sendingTurn) return;

    const userTurn: TurnEntry = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: message,
    };
    const nextHistory = [...turns, userTurn];
    setTurns(nextHistory);
    setDraftReply('');

    await submitTurnText(message, nextHistory);
  };

  const startPronunciationRecording = async () => {
    setPronError(null);
    setPronFeedback(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      pronChunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) pronChunksRef.current.push(e.data);
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((tr) => tr.stop());
        const blob = new Blob(pronChunksRef.current, {
          type: recorder.mimeType || 'audio/webm',
        });
        const reader = new FileReader();
        reader.onloadend = async () => {
          const result = String(reader.result || '');
          const base64 = result.split(',')[1] || '';
          await runPronunciationEvaluation({
            audioBase64: base64,
            mimeType: blob.type || 'audio/webm',
          });
        };
        reader.readAsDataURL(blob);
      };
      pronRecorderRef.current = recorder;
      recorder.start();
      setIsRecordingPron(true);
    } catch {
      setPronError(t.speaking.micUnavailablePron);
    }
  };

  const stopPronunciationRecording = () => {
    if (pronRecorderRef.current && isRecordingPron) {
      pronRecorderRef.current.stop();
      setIsRecordingPron(false);
    }
  };

  const runPronunciationEvaluation = async (payload: {
    audioBase64?: string;
    mimeType?: string;
    spokenTranscript?: string;
  }) => {
    lastPronPayloadRef.current = payload;
    if (isStaticLiveServerMode()) {
      setPronFeedback(
        evaluatePronunciationLocally({
          targetText: targetPhrase,
          spokenTranscript: payload.spokenTranscript,
          hasAudio: Boolean(payload.audioBase64),
        })
      );
      onLogSpeakingSession(3);
      return;
    }
    setAnalyzingPron(true);
    setPronError(null);
    try {
      const resp = await fetch('/api/pronunciation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...payload,
          targetText: targetPhrase,
          level,
          language,
          targetLanguageName: selectedLanguageName,
          countryName: selectedCountry,
        }),
      });
      if (isStaticHostHttpResponse(resp)) {
        setPronFeedback(
          evaluatePronunciationLocally({
            targetText: targetPhrase,
            spokenTranscript: payload.spokenTranscript,
            hasAudio: Boolean(payload.audioBase64),
          })
        );
        onLogSpeakingSession(3);
        return;
      }
      const data = await resp.json().catch(() => null);
      if (!resp.ok) {
        setPronError(getFriendlyErrorMessage(data, t.errors.pronunciationFailed, t));
      } else {
        setPronFeedback(data as PronunciationFeedback);
        onLogSpeakingSession(3);
      }
    } catch {
      setPronFeedback(
        evaluatePronunciationLocally({
          targetText: targetPhrase,
          spokenTranscript: payload.spokenTranscript,
          hasAudio: Boolean(payload.audioBase64),
        })
      );
      onLogSpeakingSession(3);
    } finally {
      setAnalyzingPron(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1200px] space-y-8 px-4 py-8 sm:px-6">
      {/* Header & Mode Switcher */}
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-xs font-medium text-slate-500">
            {t.speaking.eyebrow}
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-slate-900">
            {t.speaking.title}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <label htmlFor="speaking-level" className="text-xs font-medium text-slate-600">
              {t.speaking.levelLabel}
            </label>
            <select
              id="speaking-level"
              value={level}
              onChange={(e) => setLevel(e.target.value as LevelId)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800"
            >
              {LEVEL_LIST.map((lvl) => (
                <option key={lvl.id} value={lvl.id}>
                  {t.levels[lvl.id].shortLabel} ({lvl.cefrBand})
                </option>
              ))}
            </select>
          </div>

          <div
            role="tablist"
            aria-label="Speaking lab mode"
            className="flex items-center gap-1 rounded-lg bg-slate-100 p-1"
          >
            <button
              role="tab"
              type="button"
              aria-selected={mode === 'conversation'}
              onClick={() => setMode('conversation')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap ${
                mode === 'conversation'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.speaking.modeConversation}
            </button>
            <button
              role="tab"
              type="button"
              aria-selected={mode === 'pronunciation'}
              onClick={() => setMode('pronunciation')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap ${
                mode === 'pronunciation'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.speaking.modePronunciation}
            </button>
          </div>
        </div>
      </div>

      {/* Instant Mother-Language Dictionary Bar for non-English learners */}
      {assistEnabled && (
        <BengaliDictionaryPanel
          targetLanguageName={selectedLanguageName}
          lookupResult={lookupResult}
          loading={lookupLoading}
          lookupError={lookupError}
          onSearch={(q) => lookup(q, localizedScenarioTitle)}
          onClear={clearLookup}
        />
      )}

      {/* Split Workspace: Coach & Controls Left, Interactive Stage Right */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <aside className="space-y-5 lg:col-span-4">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="flex items-center gap-4 border-b border-slate-100 p-4">
              <img
                src="./src/assets/images/tutor_studio_portrait_1796665178412.jpg"
                alt={t.speaking.coachName}
                referrerPolicy="no-referrer"
                className="h-16 w-16 rounded-lg object-cover"
              />
              <div>
                <h2 className="font-display text-base font-semibold text-slate-900">
                  {t.speaking.coachName}
                </h2>
                <p className="text-xs text-slate-600">
                  {t.speaking.mentorSuffix(t.levels[level].shortLabel)}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  {t.speaking.coachTagline}
                </p>
              </div>
            </div>

            <div className="space-y-3 p-4">
              <p className="text-xs font-semibold text-slate-800">
                {t.speaking.selectScenario}
              </p>
              <div className="space-y-2">
                {scenariosForLevel.map((sc, idx) => (
                  <button
                    key={sc.title}
                    type="button"
                    onClick={() => selectScenario(idx)}
                    className={`w-full rounded-lg border px-3 py-2.5 text-left text-xs transition-colors ${
                      scenarioIdx === idx
                        ? 'border-blue-700 bg-blue-50 font-semibold text-blue-900'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {t.scenarioTitles[level]?.[idx] ?? sc.title}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Live Real-Time Voice Call Control */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
            <h3 className="text-sm font-semibold text-slate-900">
              {t.speaking.liveCallTitle}
            </h3>
            <p className="text-xs leading-relaxed text-slate-600">
              {t.speaking.liveCallDesc(t.levels[level].shortLabel)}
            </p>

            {liveStatus === 'idle' ? (
              <button
                type="button"
                onClick={startLiveCall}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-800"
              >
                <PhoneCall className="h-4 w-4" />
                {t.speaking.startLiveBtn}
              </button>
            ) : (
              <button
                type="button"
                onClick={stopLiveCall}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-rose-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-rose-800"
              >
                <PhoneOff className="h-4 w-4" />
                {liveStatus === 'connecting'
                  ? t.speaking.connectingBtn
                  : t.speaking.endLiveBtn}
              </button>
            )}

            {liveError && (
              <p role="alert" className="text-xs text-rose-700">
                {liveError}
              </p>
            )}

            {liveTranscripts.length > 0 && (
              <div className="max-h-44 space-y-2 overflow-y-auto rounded-lg bg-slate-50 p-3 text-xs">
                {liveTranscripts.map((item, idx) => (
                  <p key={idx} className="text-slate-700">
                    <strong className="text-slate-900">
                      {item.speaker === 'You' ? t.speaking.youLabel : t.speaking.coachLabel}:
                    </strong>{' '}
                    {item.text}
                  </p>
                ))}
              </div>
            )}
          </div>
        </aside>

        {/* Main Interactive Stage */}
        <section className="lg:col-span-8">
          {mode === 'conversation' ? (
            <div className="flex h-full flex-col justify-between rounded-xl border border-slate-200 bg-white">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-4">
                <div>
                  <p className="text-xs text-slate-500">
                    {t.speaking.interactiveRoleplay(t.levels[level].shortLabel)}
                  </p>
                  <h2 className="font-display text-lg font-semibold text-slate-900">
                    {localizedScenarioTitle}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    playPronunciationAudio(turns[turns.length - 1]?.text || '')
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                >
                  <Volume2 className="h-3.5 w-3.5 text-blue-700" />
                  {t.speaking.hearLastReply}
                </button>
              </div>

              <div className="flex-1 space-y-4 p-5 max-h-[440px] overflow-y-auto">
                {turns.map((turn) => {
                  const translatedTutorText =
                    assistEnabled && turn.role === 'tutor'
                      ? tutorTranslations[
                          `${selectedLanguageName.trim().toLowerCase()}::${turn.id}`
                        ]
                      : null;
                  return (
                    <div
                      key={turn.id}
                      className={`rounded-xl p-4 text-sm ${
                        turn.role === 'user'
                          ? 'ml-auto max-w-[85%] bg-blue-700 text-white'
                          : 'max-w-[90%] border border-slate-200 bg-slate-50 text-slate-800'
                      }`}
                    >
                      <p className="text-xs font-semibold opacity-75">
                        {turn.role === 'user' ? t.speaking.youLabel : t.speaking.coachLabel}
                      </p>
                      <p className="mt-1 leading-relaxed">
                        <ClickableEnglishText
                          text={turn.text}
                          enabled={assistEnabled && turn.role === 'tutor'}
                          onLookupWord={lookup}
                        />
                      </p>
                      {translatedTutorText && (
                        <p className="mt-2 rounded-md border border-blue-200/80 bg-blue-50/60 px-2.5 py-1.5 text-xs text-slate-700">
                          {t.lesson.translationPrefix} {translatedTutorText}
                        </p>
                      )}
                      {turn.grammarUpgrade && (
                        <div className="mt-3 space-y-1 border-t border-slate-200 pt-2.5 text-xs text-slate-700">
                          <p>
                            <strong>{t.speaking.phrasingUpgrade}</strong>{' '}
                            {turn.grammarUpgrade}
                          </p>
                          {turn.vocabularyTip && (
                            <p>
                              <strong>{t.speaking.vocabularyBoost}</strong>{' '}
                              {turn.vocabularyTip}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {turnError && (
                <div
                  role="alert"
                  className="mx-5 mb-2 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs text-rose-900"
                >
                  <span>{turnError}</span>
                  {lastTurnMessageRef.current && (
                    <button
                      type="button"
                      disabled={sendingTurn}
                      onClick={() => {
                        if (lastTurnMessageRef.current) {
                          void submitTurnText(lastTurnMessageRef.current, turns);
                        }
                      }}
                      className="inline-flex items-center gap-1 rounded-md border border-rose-300 bg-white px-2.5 py-1 text-xs font-semibold text-rose-800 hover:bg-rose-100 disabled:opacity-50"
                    >
                      <RotateCcw className="h-3 w-3" />
                      {t.errors.retryBtn}
                    </button>
                  )}
                </div>
              )}

              <form
                onSubmit={sendTurnMessage}
                className="flex flex-col gap-2 border-t border-slate-200 p-4 sm:flex-row"
              >
                <label htmlFor="speaking-turn-input" className="sr-only">
                  {t.speaking.sendTurn}
                </label>
                <input
                  id="speaking-turn-input"
                  type="text"
                  value={draftReply}
                  onChange={(e) => setDraftReply(e.target.value)}
                  placeholder={t.speaking.replyPlaceholder(
                    t.levels[level].shortLabel,
                    currentScenario.samplePrompt
                  )}
                  className="flex-1 rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={sendingTurn || !draftReply.trim()}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-50 whitespace-nowrap"
                >
                  <Send className="h-3.5 w-3.5" />
                  {sendingTurn ? t.speaking.coachingLoading : t.speaking.sendTurn}
                </button>
              </form>
            </div>
          ) : (
            <div className="space-y-6 rounded-xl border border-slate-200 bg-white p-6">
              <div>
                <h2 className="font-display text-xl font-semibold text-slate-900">
                  {t.speaking.pronScorerTitle}
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  {t.speaking.pronScorerDesc}
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="target-phrase-input"
                    className="text-xs font-semibold text-slate-700"
                  >
                    {t.speaking.targetPracticeLabel}
                  </label>
                  <button
                    type="button"
                    onClick={() => playPronunciationAudio(targetPhrase)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:underline"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    {t.speaking.hearNativeModel}
                  </button>
                </div>
                <textarea
                  id="target-phrase-input"
                  rows={2}
                  value={targetPhrase}
                  onChange={(e) => setTargetPhrase(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 p-3 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {!isRecordingPron ? (
                  <button
                    type="button"
                    disabled={analyzingPron || !targetPhrase.trim()}
                    onClick={startPronunciationRecording}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
                  >
                    <Mic className="h-4 w-4" />
                    {t.speaking.recordPronBtn}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={stopPronunciationRecording}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-rose-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-800"
                  >
                    <Square className="h-4 w-4" />
                    {t.speaking.stopScoreBtn}
                  </button>
                )}

                {analyzingPron && (
                  <span className="text-xs font-medium text-slate-600">
                    {t.speaking.evaluatingSpeech}
                  </span>
                )}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  runPronunciationEvaluation({ spokenTranscript: spokenInput });
                }}
                className="space-y-2 border-t border-slate-100 pt-4"
              >
                <label
                  htmlFor="pron-spoken-text"
                  className="block text-xs font-medium text-slate-600"
                >
                  {t.speaking.typedPronLabel}
                </label>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <input
                    id="pron-spoken-text"
                    type="text"
                    value={spokenInput}
                    onChange={(e) => setSpokenInput(e.target.value)}
                    placeholder={t.speaking.typedPronPlaceholder}
                    className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={analyzingPron || !spokenInput.trim()}
                    className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50"
                  >
                    {t.speaking.evaluateDeliveryBtn}
                  </button>
                </div>
              </form>

              {pronError && (
                <div
                  role="alert"
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-900"
                >
                  <span>{pronError}</span>
                  {lastPronPayloadRef.current && (
                    <button
                      type="button"
                      disabled={analyzingPron}
                      onClick={() => {
                        if (lastPronPayloadRef.current) {
                          void runPronunciationEvaluation(lastPronPayloadRef.current);
                        }
                      }}
                      className="inline-flex items-center gap-1 rounded-md border border-rose-300 bg-white px-2.5 py-1 text-xs font-semibold text-rose-800 hover:bg-rose-100 disabled:opacity-50"
                    >
                      <RotateCcw className="h-3 w-3" />
                      {t.errors.retryBtn}
                    </button>
                  )}
                </div>
              )}

              {pronFeedback && (
                <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-5">
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <div className="rounded-lg border border-slate-200 bg-white p-3">
                      <p className="text-xs text-slate-500">{t.lesson.overall}</p>
                      <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-blue-700">
                        {pronFeedback.overallScore}%
                      </p>
                    </div>
                    <div className="rounded-lg border border-slate-200 bg-white p-3">
                      <p className="text-xs text-slate-500">{t.lesson.accuracy}</p>
                      <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900">
                        {pronFeedback.accuracyScore}%
                      </p>
                    </div>
                    <div className="rounded-lg border border-slate-200 bg-white p-3">
                      <p className="text-xs text-slate-500">{t.lesson.fluency}</p>
                      <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900">
                        {pronFeedback.fluencyScore}%
                      </p>
                    </div>
                    <div className="rounded-lg border border-slate-200 bg-white p-3">
                      <p className="text-xs text-slate-500">{t.lesson.clarity}</p>
                      <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900">
                        {pronFeedback.clarityScore}%
                      </p>
                    </div>
                  </div>

                  {pronFeedback.wordAnalysis?.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-xs font-semibold text-slate-800">
                        {t.speaking.wordBreakdownLabel}
                      </p>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {pronFeedback.wordAnalysis.map((w, i) => (
                          <div
                            key={`${w.word}-${i}`}
                            className="rounded-lg border border-slate-200 bg-white p-2.5 text-xs"
                          >
                            <div className="flex items-center justify-between font-semibold">
                              <span className="text-slate-900">{w.word}</span>
                              <span
                                className={
                                  w.status === 'clear'
                                    ? 'text-emerald-700'
                                    : w.status === 'needs-focus'
                                      ? 'text-amber-700'
                                      : 'text-rose-700'
                                }
                              >
                                {w.status === 'clear'
                                  ? t.speaking.statusClear
                                  : w.status === 'needs-focus'
                                    ? t.speaking.statusRefine
                                    : t.speaking.statusMissed}
                              </span>
                            </div>
                            <p className="mt-1 text-slate-600">{w.note}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-slate-800">
                      {t.speaking.actionableTipsLabel}
                    </p>
                    <ul className="list-disc space-y-1 pl-4 text-xs text-slate-700">
                      {pronFeedback.actionableTips.map((tip, idx) => (
                        <li key={idx}>{tip}</li>
                      ))}
                    </ul>
                  </div>

                  <p className="text-xs font-medium text-emerald-800">
                    {pronFeedback.encouragingNote}
                  </p>
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
