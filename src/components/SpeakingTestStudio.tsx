import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Mic,
  MicOff,
  RotateCcw,
  Search,
  Send,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useUiLanguageMeta, useUiStrings } from '../context/UiLanguageContext';
import { LEVEL_LIST } from '../data/levelsMeta';
import {
  getSpeakingTestsForLevel,
  SPEAKING_TESTS_PER_LEVEL,
  SPEAKING_TEST_WORD_TARGET,
  STORY_GENRES,
  TOTAL_SPEAKING_TESTS,
  type SpeakingTestItem,
  type StoryGenre,
} from '../data/speakingTests';
import { getBcp47Locale } from '../data/worldLanguages';
import type { LevelId, SavedExamResultCard, UserProgress } from '../types/learning';
import { playPronunciationAudio } from '../utils/audioClient';
import { isStaticHostHttpResponse } from '../utils/localSpeechFallback';
import { PASS_THRESHOLD } from '../utils/progression';
import {
  describeMicrophoneError,
  evaluateSpeakingTestResult,
  extractIncrementalSpokenDelta,
  matchSpokenTranscriptToScript,
  normalizeAudioMimeType,
  shouldFallbackToAudioRecorder,
  tokenizeScriptWords,
  tokenizeSpokenTranscript,
  type SpeakingTestEvaluation,
} from '../utils/speakingTestMatcher';
import { OfficialResultCard } from './OfficialResultCard';

interface SpeakingTestStudioProps {
  initialLevel: LevelId;
  progress: UserProgress;
  onRecordSpeakingTestResult: (
    testId: string,
    accuracyPercent: number,
    details: {
      matchedWords: number;
      totalWords: number;
      title: string;
      attemptedAt: string;
      durationMinutes?: number;
    }
  ) => void;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionInstanceLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

function getSpeechRecognitionConstructor():
  | (new () => SpeechRecognitionInstanceLike)
  | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionInstanceLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionInstanceLike;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

function pickSupportedAudioMimeType(): string {
  if (
    typeof MediaRecorder === 'undefined' ||
    typeof MediaRecorder.isTypeSupported !== 'function'
  ) {
    return '';
  }
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    'audio/ogg;codecs=opus',
  ];
  for (const mime of candidates) {
    if (MediaRecorder.isTypeSupported(mime)) {
      return mime;
    }
  }
  return '';
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const raw = String(reader.result ?? '');
      const commaIdx = raw.indexOf(',');
      resolve(commaIdx >= 0 ? raw.slice(commaIdx + 1) : '');
    };
    reader.onerror = () => reject(new Error('Failed to read recorded audio.'));
    reader.readAsDataURL(blob);
  });
}

function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = String(Math.floor(safe / 60)).padStart(2, '0');
  const secs = String(safe % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

export function SpeakingTestStudio({
  initialLevel,
  progress,
  onRecordSpeakingTestResult,
}: SpeakingTestStudioProps) {
  const t = useUiStrings();
  const { selectedLanguageName } = useUiLanguageMeta();
  const [selectedLevel, setSelectedLevel] = useState<LevelId>(initialLevel);
  const [selectedGenre, setSelectedGenre] = useState<StoryGenre | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTest, setActiveTest] = useState<SpeakingTestItem | null>(null);

  // Runner state
  const [matchedIndices, setMatchedIndices] = useState<Set<number>>(new Set());
  const [cursorIndex, setCursorIndex] = useState(0);
  const [isListening, setIsListening] = useState(false);
  const [isStartingMic, setIsStartingMic] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [micEngine, setMicEngine] = useState<'idle' | 'live' | 'recorder'>('idle');
  const [micLevel, setMicLevel] = useState(0);
  const [isPlayingModel, setIsPlayingModel] = useState(false);
  const [liveHeardText, setLiveHeardText] = useState('');
  const [micWarning, setMicWarning] = useState<string | null>(null);
  const [practiceTranscript, setPracticeTranscript] = useState('');
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [timerStarted, setTimerStarted] = useState(false);
  const [evaluation, setEvaluation] = useState<SpeakingTestEvaluation | null>(null);

  const recognitionRef = useRef<SpeechRecognitionInstanceLike | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserTimerRef = useRef<number | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recorderSegmentTimerRef = useRef<number | null>(null);
  const transcribeChainRef = useRef<Promise<void>>(Promise.resolve());
  const micEngineRef = useRef<'idle' | 'live' | 'recorder'>('idle');
  const speechRecFatalRef = useRef(false);
  const speechRestartTimerRef = useRef<number | null>(null);
  const keepListeningRef = useRef(false);
  const processedFinalIndexRef = useRef(0);
  const appliedWordsByResultRef = useRef<Map<number, string[]>>(new Map());
  const matchedRef = useRef<Set<number>>(new Set());
  const cursorRef = useRef(0);
  const autoCompletedRef = useRef(false);

  useEffect(() => {
    matchedRef.current = matchedIndices;
  }, [matchedIndices]);

  useEffect(() => {
    cursorRef.current = cursorIndex;
  }, [cursorIndex]);

  const testsForLevel = useMemo(
    () => getSpeakingTestsForLevel(selectedLevel),
    [selectedLevel]
  );

  const filteredTests = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return testsForLevel.filter((item) => {
      if (selectedGenre !== 'all' && item.genre !== selectedGenre) {
        return false;
      }
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.genre.toLowerCase().includes(q) ||
        item.focusArea.toLowerCase().includes(q) ||
        item.moduleTitle.toLowerCase().includes(q) ||
        String(item.testNumber) === q ||
        `#${item.testNumber}` === q ||
        String(item.globalNumber) === q
      );
    });
  }, [testsForLevel, selectedGenre, searchQuery]);

  const passedCountByLevel = useMemo(() => {
    const counts: Record<LevelId, number> = {
      beginner: 0,
      intermediate: 0,
      expert: 0,
      advanced: 0,
    };
    for (const [id, score] of Object.entries(progress.speakingTestScores ?? {})) {
      if (typeof score !== 'number' || score < PASS_THRESHOLD) continue;
      for (const lvl of ['beginner', 'intermediate', 'expert', 'advanced'] as const) {
        if (id.startsWith(`${lvl}-speaking-`)) {
          counts[lvl] += 1;
          break;
        }
      }
    }
    return counts;
  }, [progress.speakingTestScores]);

  const totalPassed =
    passedCountByLevel.beginner +
    passedCountByLevel.intermediate +
    passedCountByLevel.expert +
    passedCountByLevel.advanced;

  const scriptTokens = useMemo(
    () => (activeTest ? tokenizeScriptWords(activeTest.script) : []),
    [activeTest]
  );

  const paragraphs = useMemo(() => {
    const grouped: (typeof scriptTokens)[] = [];
    for (const tok of scriptTokens) {
      if (!grouped[tok.paragraphIndex]) {
        grouped[tok.paragraphIndex] = [];
      }
      grouped[tok.paragraphIndex].push(tok);
    }
    return grouped;
  }, [scriptTokens]);

  // Timer tick while speaking test is active
  useEffect(() => {
    if (!activeTest || evaluation || !timerStarted) return;
    const id = window.setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [activeTest, evaluation, timerStarted]);

  const stopAudioMeter = () => {
    if (analyserTimerRef.current !== null) {
      window.clearInterval(analyserTimerRef.current);
      analyserTimerRef.current = null;
    }
    if (audioContextRef.current) {
      void audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }
    setMicLevel(0);
  };

  const releaseMicStream = () => {
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch {
          // ignore
        }
      });
      micStreamRef.current = null;
    }
  };

  const stopMicrophone = (flushRecorder = true) => {
    keepListeningRef.current = false;
    speechRecFatalRef.current = true;
    micEngineRef.current = 'idle';
    setMicEngine('idle');
    setIsListening(false);
    setIsStartingMic(false);

    if (speechRestartTimerRef.current !== null) {
      window.clearTimeout(speechRestartTimerRef.current);
      speechRestartTimerRef.current = null;
    }

    if (recorderSegmentTimerRef.current !== null) {
      window.clearTimeout(recorderSegmentTimerRef.current);
      recorderSegmentTimerRef.current = null;
    }

    appliedWordsByResultRef.current.clear();

    try {
      recognitionRef.current?.stop();
    } catch {
      // ignore
    }
    recognitionRef.current = null;

    const activeRecorder = mediaRecorderRef.current;
    mediaRecorderRef.current = null;
    if (activeRecorder) {
      if (!flushRecorder) {
        activeRecorder.onstop = null;
        activeRecorder.ondataavailable = null;
      }
      if (activeRecorder.state !== 'inactive') {
        try {
          activeRecorder.stop();
        } catch {
          // ignore
        }
      }
    }

    stopAudioMeter();
    if (!activeRecorder || !flushRecorder) {
      releaseMicStream();
    } else {
      // Allow MediaRecorder.onstop to read final blob cleanly, then release tracks
      window.setTimeout(() => {
        if (!keepListeningRef.current) {
          releaseMicStream();
        }
      }, 250);
    }
  };

  const stopAudioPlayback = () => {
    setIsPlayingModel(false);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
  };

  useEffect(() => {
    return () => {
      stopMicrophone(false);
      stopAudioPlayback();
    };
  }, []);

  const openSpeakingTest = (item: SpeakingTestItem) => {
    stopMicrophone(false);
    stopAudioPlayback();
    setActiveTest(item);
    const empty = new Set<number>();
    matchedRef.current = empty;
    cursorRef.current = 0;
    autoCompletedRef.current = false;
    processedFinalIndexRef.current = 0;
    appliedWordsByResultRef.current.clear();
    setMatchedIndices(empty);
    setCursorIndex(0);
    setLiveHeardText('');
    setMicWarning(null);
    setIsTranscribing(false);
    setPracticeTranscript('');
    setElapsedSeconds(0);
    setTimerStarted(false);
    setEvaluation(null);
  };

  const resetActiveTest = () => {
    if (!activeTest) return;
    openSpeakingTest(activeTest);
  };

  const finalizeTest = (overrideMatched?: Set<number>) => {
    if (!activeTest) return;
    stopMicrophone(false);
    stopAudioPlayback();
    const tokens = tokenizeScriptWords(activeTest.script);
    const finalSet = overrideMatched ?? matchedRef.current;
    const result = evaluateSpeakingTestResult(
      {
        testId: activeTest.id,
        levelId: activeTest.levelId,
        testNumber: activeTest.testNumber,
        globalNumber: activeTest.globalNumber,
        title: `#${activeTest.testNumber} · ${activeTest.title}`,
      },
      tokens,
      finalSet,
      Math.max(1, elapsedSeconds)
    );
    setEvaluation(result);
    onRecordSpeakingTestResult(activeTest.id, result.accuracyPercent, {
      matchedWords: result.matchedWords,
      totalWords: result.totalWords,
      title: `#${activeTest.testNumber} · ${activeTest.title}`,
      attemptedAt: result.attemptedAt,
      durationMinutes: Math.max(1, Math.round(result.durationSeconds / 60)),
    });
  };

  const applySpokenText = (text: string) => {
    if (!activeTest || evaluation) return;
    const clean = text.trim();
    if (!clean) return;
    if (!timerStarted) setTimerStarted(true);

    const res = matchSpokenTranscriptToScript(
      scriptTokens,
      clean,
      matchedRef.current,
      cursorRef.current
    );

    matchedRef.current = res.matchedIndices;
    cursorRef.current = res.cursorIndex;
    setMatchedIndices(res.matchedIndices);
    setCursorIndex(res.cursorIndex);
    setLiveHeardText(clean);

    // Auto-show result once all 200 words turn green
    if (
      scriptTokens.length > 0 &&
      res.matchedIndices.size >= scriptTokens.length &&
      !autoCompletedRef.current
    ) {
      autoCompletedRef.current = true;
      window.setTimeout(() => {
        finalizeTest(res.matchedIndices);
      }, 450);
    }
  };

  const startAudioMeter = (stream: MediaStream) => {
    stopAudioMeter();
    if (typeof window === 'undefined') return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    try {
      const ctx = new AudioCtx();
      if (ctx.state === 'suspended') {
        void ctx.resume().catch(() => {});
      }
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      const buffer = new Uint8Array(analyser.fftSize);
      audioContextRef.current = ctx;

      analyserTimerRef.current = window.setInterval(() => {
        analyser.getByteTimeDomainData(buffer);
        let sumSquares = 0;
        for (let i = 0; i < buffer.length; i += 1) {
          const centered = (buffer[i] - 128) / 128;
          sumSquares += centered * centered;
        }
        const rms = Math.sqrt(sumSquares / buffer.length);
        const scaled = Math.min(100, Math.round(rms * 380));
        setMicLevel(scaled);
      }, 90);
    } catch {
      // Audio meter is visual polish only; ignore if blocked
    }
  };

  const enqueueAudioTranscription = (blob: Blob) => {
    if (blob.size < 450 || autoCompletedRef.current) return;

    transcribeChainRef.current = transcribeChainRef.current
      .then(async () => {
        if (autoCompletedRef.current) return;
        setIsTranscribing(true);
        try {
          const audioBase64 = await blobToBase64(blob);
          if (!audioBase64) return;
          const mimeType = normalizeAudioMimeType(blob.type);

          const resp = await fetch('/api/speech-transcribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ audioBase64, mimeType }),
          });

          if (isStaticHostHttpResponse(resp)) {
            setMicWarning(
              'Microphone hardware is active, and offline static preview does not include server speech transcription. Speak in Chrome/Edge or use the spoken text box below.'
            );
            return;
          }

          const data = (await resp.json().catch(() => null)) as {
            transcript?: string;
            error?: string;
          } | null;

          if (!resp.ok) {
            setMicWarning(
              data?.error ||
                'Microphone audio captured, but speech transcription is temporarily busy. Please try again or use the spoken text box below.'
            );
            return;
          }

          const transcript = (data?.transcript ?? '').trim();
          if (transcript) {
            setMicWarning(null);
            applySpokenText(transcript);
          }
        } catch {
          setMicWarning(
            'Could not reach speech transcription server. Check your connection or type spoken words below.'
          );
        } finally {
          setIsTranscribing(false);
        }
      })
      .catch(() => {
        setIsTranscribing(false);
      });
  };

  const startSegmentedMediaRecorder = (stream: MediaStream) => {
    if (!keepListeningRef.current || autoCompletedRef.current) return;
    if (typeof MediaRecorder === 'undefined') {
      setMicWarning(describeMicrophoneError('unsupported'));
      stopMicrophone(false);
      return;
    }

    try {
      recognitionRef.current?.stop();
    } catch {
      // ignore
    }
    recognitionRef.current = null;

    micEngineRef.current = 'recorder';
    setMicEngine('recorder');
    setIsListening(true);

    const preferredMime = pickSupportedAudioMimeType();

    const spawnSegment = () => {
      if (
        !keepListeningRef.current ||
        micEngineRef.current !== 'recorder' ||
        autoCompletedRef.current
      ) {
        return;
      }

      const chunks: Blob[] = [];
      let recorder: MediaRecorder;
      try {
        recorder = preferredMime
          ? new MediaRecorder(stream, { mimeType: preferredMime })
          : new MediaRecorder(stream);
      } catch {
        recorder = new MediaRecorder(stream);
      }

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          chunks.push(ev.data);
        }
      };

      recorder.onstop = () => {
        if (recorderSegmentTimerRef.current !== null) {
          window.clearTimeout(recorderSegmentTimerRef.current);
          recorderSegmentTimerRef.current = null;
        }
        const segmentBlob = new Blob(chunks, {
          type: recorder.mimeType || preferredMime || 'audio/webm',
        });
        enqueueAudioTranscription(segmentBlob);

        if (
          keepListeningRef.current &&
          micEngineRef.current === 'recorder' &&
          !autoCompletedRef.current
        ) {
          spawnSegment();
        }
      };

      mediaRecorderRef.current = recorder;
      try {
        recorder.start();
      } catch {
        setMicWarning(describeMicrophoneError('unsupported'));
        stopMicrophone(false);
        return;
      }

      // Rotate standalone valid audio segments every 4.2s so words turn green while reading
      recorderSegmentTimerRef.current = window.setTimeout(() => {
        if (recorder.state === 'recording') {
          try {
            recorder.stop();
          } catch {
            // ignore
          }
        }
      }, 4200);
    };

    spawnSegment();
  };

  const acquireMicStream = async (): Promise<{
    stream: MediaStream | null;
    errorName: string;
  }> => {
    if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function') {
      return { stream: null, errorName: 'unsupported' };
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      return { stream, errorName: '' };
    } catch (firstErr) {
      const errName = firstErr instanceof Error ? firstErr.name : '';
      if (errName === 'OverconstrainedError' || errName === 'ConstraintNotSatisfiedError') {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          return { stream, errorName: '' };
        } catch (retryErr) {
          return {
            stream: null,
            errorName: retryErr instanceof Error ? retryErr.name : '',
          };
        }
      }
      return { stream: null, errorName: errName };
    }
  };

  const startMicrophone = async () => {
    if (!activeTest || evaluation || isStartingMic) return;

    setMicWarning(null);
    setIsStartingMic(true);
    keepListeningRef.current = true;
    speechRecFatalRef.current = false;
    processedFinalIndexRef.current = 0;
    appliedWordsByResultRef.current.clear();

    const SpeechRec = getSpeechRecognitionConstructor();

    // 1. Trigger/verify microphone permission cleanly first on desktop & mobile
    let checkStream: MediaStream | null = null;
    if (navigator.mediaDevices && typeof navigator.mediaDevices.getUserMedia === 'function') {
      const acquired = await acquireMicStream();
      if (!acquired.stream) {
        setMicWarning(describeMicrophoneError(acquired.errorName));
        keepListeningRef.current = false;
        setIsStartingMic(false);
        setIsListening(false);
        return;
      }
      checkStream = acquired.stream;
    } else if (!SpeechRec) {
      setMicWarning(describeMicrophoneError('unsupported'));
      keepListeningRef.current = false;
      setIsStartingMic(false);
      return;
    }

    // Check if user cancelled or left test while permission dialog was open
    if (!keepListeningRef.current) {
      checkStream?.getTracks().forEach((tr) => tr.stop());
      setIsStartingMic(false);
      return;
    }

    setIsStartingMic(false);
    setTimerStarted(true);

    if (!SpeechRec) {
      if (checkStream) {
        micStreamRef.current = checkStream;
        startAudioMeter(checkStream);
        startSegmentedMediaRecorder(checkStream);
      } else {
        setMicWarning(describeMicrophoneError('unsupported'));
      }
      return;
    }

    // IMPORTANT FOR MOBILE (Android Chrome / Samsung / iOS):
    // Release the permission-check MediaStream tracks BEFORE starting SpeechRecognition
    // so the hardware microphone is not locked in exclusive contention.
    if (checkStream) {
      checkStream.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch {
          // ignore
        }
      });
      checkStream = null;
    }

    micEngineRef.current = 'live';
    setMicEngine('live');
    setIsListening(true);

    let switchingToRecorder = false;
    const fallbackToRecorder = async () => {
      if (switchingToRecorder || !keepListeningRef.current || autoCompletedRef.current) return;
      switchingToRecorder = true;
      speechRecFatalRef.current = true;
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
      recognitionRef.current = null;

      const acquired = await acquireMicStream();
      if (!keepListeningRef.current || autoCompletedRef.current) {
        acquired.stream?.getTracks().forEach((tr) => tr.stop());
        return;
      }
      if (acquired.stream) {
        micStreamRef.current = acquired.stream;
        startAudioMeter(acquired.stream);
        startSegmentedMediaRecorder(acquired.stream);
      } else {
        setMicWarning(describeMicrophoneError(acquired.errorName || 'unsupported'));
        stopMicrophone(false);
      }
    };

    const launchSpeechRec = () => {
      if (
        !keepListeningRef.current ||
        micEngineRef.current !== 'live' ||
        speechRecFatalRef.current ||
        autoCompletedRef.current
      ) {
        return;
      }

      appliedWordsByResultRef.current.clear();
      processedFinalIndexRef.current = 0;

      const rec = new SpeechRec();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = 'en-US';

      rec.onresult = (event: SpeechRecognitionEventLike) => {
        const deltaWords: string[] = [];

        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const result = event.results[i];
          const rawText = result[0]?.transcript ?? '';
          const nextWords = tokenizeSpokenTranscript(rawText);
          const prevWords = appliedWordsByResultRef.current.get(i) ?? [];
          const added = extractIncrementalSpokenDelta(prevWords, nextWords);

          if (added.length > 0) {
            deltaWords.push(...added);
            appliedWordsByResultRef.current.set(i, nextWords);
          } else if (result.isFinal) {
            appliedWordsByResultRef.current.set(i, nextWords);
          }

          if (result.isFinal && i >= processedFinalIndexRef.current) {
            processedFinalIndexRef.current = i + 1;
          }
        }

        if (deltaWords.length > 0) {
          applySpokenText(deltaWords.join(' '));
        }
      };

      rec.onerror = (event) => {
        const errCode = (event.error ?? '').toLowerCase();

        if (shouldFallbackToAudioRecorder(errCode) || errCode === 'not-allowed') {
          void fallbackToRecorder();
          return;
        }
      };

      rec.onend = () => {
        if (
          keepListeningRef.current &&
          micEngineRef.current === 'live' &&
          !speechRecFatalRef.current &&
          !autoCompletedRef.current
        ) {
          speechRestartTimerRef.current = window.setTimeout(() => {
            try {
              launchSpeechRec();
            } catch {
              void fallbackToRecorder();
            }
          }, 180);
        } else if (!keepListeningRef.current) {
          setIsListening(false);
        }
      };

      try {
        recognitionRef.current = rec;
        rec.start();
      } catch {
        void fallbackToRecorder();
      }
    };

    launchSpeechRec();
  };

  const togglePlayScript = () => {
    if (!activeTest) return;
    if (isPlayingModel) {
      stopAudioPlayback();
      return;
    }

    setIsPlayingModel(true);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(activeTest.script);
        utter.lang = 'en-US';
        utter.rate = 0.94;
        utter.onend = () => setIsPlayingModel(false);
        utter.onerror = () => setIsPlayingModel(false);
        window.speechSynthesis.speak(utter);
        return;
      } catch {
        // Fallback below
      }
    }

    void playPronunciationAudio(activeTest.script.slice(0, 240)).finally(() => {
      setIsPlayingModel(false);
    });
  };

  // Active Speaking Test Runner & Result View
  if (activeTest) {
    const locLevel = t.levels[activeTest.levelId];

    if (evaluation) {
      const attemptNum = progress.speakingTestAttempts?.[activeTest.id] ?? 1;
      const resultCard: SavedExamResultCard = {
        id: `${activeTest.id}-a${attemptNum}-${evaluation.attemptedAt}`,
        kind: 'speaking',
        levelId: activeTest.levelId,
        examId: activeTest.id,
        title: `#${activeTest.testNumber} · ${activeTest.title}`,
        attemptNumber: attemptNum,
        scorePercent: evaluation.accuracyPercent,
        correctCount: evaluation.matchedWords,
        totalCount: evaluation.totalWords,
        passed: evaluation.passed,
        attemptedAt: evaluation.attemptedAt,
      };

      const localeCode = getBcp47Locale(selectedLanguageName);
      let formattedDate = evaluation.attemptedAt.slice(0, 10);
      try {
        formattedDate = new Date(evaluation.attemptedAt).toLocaleDateString(
          localeCode,
          { year: 'numeric', month: 'short', day: 'numeric' }
        );
      } catch {
        // keep ISO date
      }

      const nextTest =
        testsForLevel.find((item) => item.testNumber === activeTest.testNumber + 1) ?? null;

      return (
        <div className="space-y-6">
          <button
            type="button"
            onClick={() => {
              setActiveTest(null);
              setEvaluation(null);
            }}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All {TOTAL_SPEAKING_TESTS} Speaking Tests
          </button>

          <OfficialResultCard
            card={resultCard}
            examTitle={`Speaking Test #${activeTest.testNumber} · ${activeTest.title}`}
            statusHeadline={
              evaluation.passed
                ? `Speaking Fluency Verified — ${evaluation.matchedWords} of ${evaluation.totalWords} words spoken (${evaluation.wpm} WPM)`
                : `Keep Practicing — Speak at least ${PASS_THRESHOLD}% of the 200 words aloud (${evaluation.matchedWords}/${evaluation.totalWords} matched)`
            }
            levelLabel={locLevel.shortLabel}
            kindLabel={t.nav.speaking}
            attemptLabel={t.exams.attemptBadge(attemptNum)}
            learnerName={progress.learnerName}
            formattedDate={formattedDate}
            accuracySummary={`${evaluation.matchedWords} / ${evaluation.totalWords} words · ${evaluation.wpm} WPM · ${formatDuration(evaluation.durationSeconds)}`}
            passedLabel={t.exams.passedTag}
            needsPassLabel={t.exams.needsPassTag(PASS_THRESHOLD)}
            downloadLabel={t.settings.downloadCardBtn}
            passMarkLabel={t.exams.passMark(PASS_THRESHOLD)}
            testId="speaking-test-result-card"
            scoreTestId="speaking-result-score-percent"
            downloadBtnTestId="download-speaking-result-png-btn"
            extraActions={
              <>
                <button
                  type="button"
                  data-testid="retake-speaking-test-btn"
                  onClick={resetActiveTest}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Retake Test
                </button>
                {nextTest && (
                  <button
                    type="button"
                    onClick={() => openSpeakingTest(nextTest)}
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                  >
                    Next Speaking Test (#{nextTest.testNumber})
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </>
            }
          />

          {/* 200-Word Performance Transcript Review */}
          <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
              <div>
                <h2 className="font-display text-lg font-semibold text-slate-900">
                  200-Word Speaking Review
                </h2>
                <p className="text-xs text-slate-600">
                  Green words were matched from your speech; highlighted amber words were missed or skipped.
                </p>
              </div>
              <div className="flex items-center gap-4 text-xs font-medium">
                <span className="text-emerald-700 font-mono tabular-nums">
                  Spoken: {evaluation.matchedWords}
                </span>
                <span className="text-amber-700 font-mono tabular-nums">
                  Missed: {evaluation.missedWords}
                </span>
              </div>
            </div>

            <div className="space-y-4 text-[15px] leading-[1.95]">
              {[0, 1, 2].map((pIdx) => {
                const wordsInPara = evaluation.wordReviews.filter(
                  (w) => w.paragraphIndex === pIdx
                );
                if (wordsInPara.length === 0) return null;
                return (
                  <p key={pIdx} dir="ltr" className="flex flex-wrap gap-x-1.5 gap-y-1">
                    {wordsInPara.map((w) => (
                      <span
                        key={w.index}
                        className={
                          w.spoken
                            ? 'rounded bg-emerald-100 px-1 text-emerald-900 font-medium'
                            : 'rounded bg-amber-50 px-1 text-amber-800'
                        }
                      >
                        {w.raw}
                      </span>
                    ))}
                  </p>
                );
              })}
            </div>
          </section>
        </div>
      );
    }

    const matchedCount = matchedIndices.size;
    const totalCount = scriptTokens.length || SPEAKING_TEST_WORD_TARGET;
    const progressPct = Math.round((matchedCount / totalCount) * 100);
    const liveWpm =
      matchedCount > 0 && elapsedSeconds >= 3
        ? Math.round((matchedCount / elapsedSeconds) * 60)
        : 0;

    return (
      <div className="space-y-6">
        {/* Top Runner Header */}
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5">
          <div className="space-y-1.5">
            <button
              type="button"
              onClick={() => {
                stopMicrophone(false);
                stopAudioPlayback();
                setActiveTest(null);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-800"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              All {TOTAL_SPEAKING_TESTS} Speaking Tests
            </button>
            <p className="font-mono text-xs font-semibold text-blue-700">
              {locLevel.shortLabel} · Speaking Test #{activeTest.testNumber} ({activeTest.globalNumber}/
              {TOTAL_SPEAKING_TESTS}) · {activeTest.genre} · {totalCount} Words
            </p>
            <h2 className="font-display text-2xl font-semibold text-slate-900">
              {activeTest.title}
            </h2>
          </div>

          <div className="grid w-full sm:w-auto grid-cols-3 divide-x divide-slate-200 rounded-xl border border-slate-200 bg-white">
            <div className="px-2.5 py-2.5 sm:px-4 text-center">
              <p className="text-[11px] font-medium text-slate-500 whitespace-nowrap">Words Spoken</p>
              <p
                data-testid="speaking-words-matched-count"
                className="mt-0.5 font-mono text-sm sm:text-lg font-semibold tabular-nums text-emerald-700 whitespace-nowrap"
              >
                {matchedCount}/{totalCount}
              </p>
            </div>
            <div className="px-2.5 py-2.5 sm:px-4 text-center">
              <p className="text-[11px] font-medium text-slate-500 whitespace-nowrap">Accuracy</p>
              <p className="mt-0.5 font-mono text-sm sm:text-lg font-semibold tabular-nums text-slate-900 whitespace-nowrap">
                {progressPct}%
              </p>
            </div>
            <div className="px-2.5 py-2.5 sm:px-4 text-center">
              <p className="text-[11px] font-medium text-slate-500 whitespace-nowrap">Timer · WPM</p>
              <p className="mt-0.5 font-mono text-sm sm:text-lg font-semibold tabular-nums text-blue-700 whitespace-nowrap">
                {formatDuration(elapsedSeconds)} · {liveWpm}
              </p>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <svg
          className="block h-2 w-full"
          viewBox="0 0 1000 8"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <rect x="0" y="0" width="1000" height="8" rx="4" fill="#E2E8F0" />
          {progressPct > 0 && (
            <rect
              x="0"
              y="0"
              width={Math.max(12, progressPct * 10)}
              height="8"
              rx="4"
              fill={progressPct >= PASS_THRESHOLD ? '#059669' : '#1D4ED8'}
            />
          )}
        </svg>

        {/* Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex flex-wrap items-center gap-2.5">
            {!isListening ? (
              <button
                type="button"
                data-testid="speaking-mic-toggle-btn"
                disabled={isStartingMic}
                onClick={() => void startMicrophone()}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
              >
                <Mic className="h-4 w-4" />
                {isStartingMic ? 'Enabling Microphone...' : 'Start Microphone & Speak'}
              </button>
            ) : (
              <button
                type="button"
                data-testid="speaking-mic-toggle-btn"
                onClick={() => stopMicrophone(true)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-rose-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-800"
              >
                <MicOff className="h-4 w-4" />
                {micEngine === 'recorder' ? 'Stop & Match Words' : 'Stop Microphone'}
              </button>
            )}

            {isListening && (
              <div
                data-testid="speaking-mic-status"
                className="inline-flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-900"
              >
                {micEngine === 'recorder' ? (
                  <svg
                    className="h-4 w-7"
                    viewBox="0 0 28 16"
                    aria-hidden="true"
                  >
                    {[0, 1, 2, 3, 4].map((barIdx) => {
                      const threshold = barIdx * 18;
                      const active = micLevel > threshold;
                      const barHeight = active
                        ? Math.max(4, Math.min(16, Math.round((micLevel / 100) * 14) + (barIdx % 2 === 0 ? 2 : 0)))
                        : 4;
                      return (
                        <rect
                          key={barIdx}
                          x={barIdx * 6}
                          y={16 - barHeight}
                          width="4"
                          height={barHeight}
                          rx="1.5"
                          fill={active ? '#059669' : '#A7F3D0'}
                        />
                      );
                    })}
                  </svg>
                ) : (
                  <span
                    aria-hidden="true"
                    className="h-2.5 w-2.5 rounded-full bg-emerald-600 animate-pulse"
                  />
                )}
                <span>
                  {isTranscribing
                    ? 'Matching spoken words...'
                    : micEngine === 'recorder'
                      ? 'Listening · AI Voice Match'
                      : 'Listening Live'}
                </span>
              </div>
            )}

            <button
              type="button"
              onClick={togglePlayScript}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
            >
              {isPlayingModel ? (
                <>
                  <VolumeX className="h-4 w-4 text-slate-600" />
                  Stop Model Audio
                </>
              ) : (
                <>
                  <Volume2 className="h-4 w-4 text-blue-700" />
                  Hear Model Reading
                </>
              )}
            </button>

            <button
              type="button"
              onClick={resetActiveTest}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>

          <button
            type="button"
            data-testid="finish-speaking-test-btn"
            onClick={() => finalizeTest()}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            <CheckCircle2 className="h-4 w-4" />
            Finish & Show Result
          </button>
        </div>

        {micWarning && (
          <div
            role="status"
            data-testid="speaking-mic-warning"
            className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-900"
          >
            {micWarning}
          </div>
        )}

        {/* 200-Word Interactive Green-Highlight Script */}
        <section
          data-testid="speaking-test-script"
          className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 text-xs text-slate-500">
            <span>
              Read every word of this 200-word story aloud. Each word and number turns{' '}
              <strong className="text-emerald-700">green</strong> as you say it.
            </span>
            <span className="font-mono tabular-nums text-slate-700">
              {totalCount} words · {PASS_THRESHOLD}%+ Pass
            </span>
          </div>

          <div className="space-y-5 text-[17px] leading-[2.1]">
            {paragraphs.map((paraTokens, pIdx) => (
              <p key={pIdx} dir="ltr" className="flex flex-wrap items-baseline gap-x-1.5 gap-y-1.5">
                {paraTokens.map((tok) => {
                  const isSpoken = matchedIndices.has(tok.index);
                  const isCurrent = !isSpoken && tok.index === cursorIndex;
                  return (
                    <span
                      key={tok.index}
                      data-word-index={tok.index}
                      data-spoken={isSpoken ? 'true' : 'false'}
                      className={
                        isSpoken
                          ? 'rounded-md border border-emerald-300 bg-emerald-100 px-1.5 py-0.5 font-medium text-emerald-900 transition-colors'
                          : isCurrent
                            ? 'rounded-md bg-blue-50 px-1.5 py-0.5 font-medium text-blue-950 underline decoration-blue-600 decoration-2 underline-offset-4'
                            : 'px-0.5 text-slate-800'
                      }
                    >
                      {tok.raw}
                    </span>
                  );
                })}
              </p>
            ))}
          </div>

          {liveHeardText && (
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs text-slate-700">
              <strong className="text-slate-900">Heard:</strong> {liveHeardText}
            </div>
          )}

          {/* Voice / Spoken Text Practice Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!practiceTranscript.trim()) return;
              applySpokenText(practiceTranscript);
              setPracticeTranscript('');
            }}
            className="border-t border-slate-100 pt-4 space-y-2"
          >
            <label
              htmlFor="speaking-transcript-input"
              className="block text-xs font-medium text-slate-600"
            >
              Or enter spoken words / paste read-aloud transcript to check word-by-word green tracking:
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                id="speaking-transcript-input"
                data-testid="speaking-transcript-input"
                type="text"
                dir="ltr"
                value={practiceTranscript}
                onChange={(e) => setPracticeTranscript(e.target.value)}
                placeholder="Speak via mic above, or type/dictate phrases from the script..."
                className="flex-1 rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
              />
              <button
                type="submit"
                data-testid="speaking-apply-transcript-btn"
                disabled={!practiceTranscript.trim()}
                className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-45 whitespace-nowrap"
              >
                <Send className="h-3.5 w-3.5" />
                Check Spoken Words
              </button>
            </div>
          </form>
        </section>
      </div>
    );
  }

  // Hub Directory View: 200 Speaking Tests (50 per level)
  return (
    <div className="space-y-6" data-testid="speaking-tests-hub">
      {/* Level Tabs + Total Passed */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="grid w-full grid-cols-2 gap-2.5 sm:grid-cols-4 lg:w-auto lg:flex lg:flex-wrap">
          {LEVEL_LIST.map((lvl) => {
            const loc = t.levels[lvl.id];
            const isSelected = selectedLevel === lvl.id;
            const passedInLvl = passedCountByLevel[lvl.id];
            return (
              <button
                key={lvl.id}
                type="button"
                data-testid={`speaking-level-tab-${lvl.id}`}
                onClick={() => {
                  setSelectedLevel(lvl.id);
                  setSearchQuery('');
                }}
                className={`flex flex-col items-start rounded-xl border px-4 py-2.5 text-left transition-colors ${
                  isSelected
                    ? 'border-blue-700 bg-blue-50 text-blue-950'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span className="text-xs font-semibold">
                  {loc.shortLabel} · {SPEAKING_TESTS_PER_LEVEL}
                </span>
                <span className="mt-0.5 font-mono text-[11px] text-slate-500">
                  {passedInLvl}/{SPEAKING_TESTS_PER_LEVEL} {t.exams.passedTag}
                </span>
              </button>
            );
          })}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 font-mono tabular-nums">
          {totalPassed} / {TOTAL_SPEAKING_TESTS} {t.exams.passedTag}
        </div>
      </div>

      {/* Search & Story Genre Filter */}
      <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              data-testid="speaking-test-search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search all ${SPEAKING_TESTS_PER_LEVEL} ${t.levels[selectedLevel].shortLabel} story speaking tests (200 words each)...`}
              className="w-full rounded-lg border border-slate-300 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
            />
          </div>
          <p className="text-xs font-medium text-slate-600 whitespace-nowrap">
            {filteredTests.length}/{SPEAKING_TESTS_PER_LEVEL} · {STORY_GENRES.length} Story Kinds ·{' '}
            {SPEAKING_TEST_WORD_TARGET} Words Each
          </p>
        </div>

        <div
          data-testid="speaking-genre-filter"
          className="flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-3"
        >
          <button
            type="button"
            data-testid="speaking-genre-all"
            onClick={() => setSelectedGenre('all')}
            className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
              selectedGenre === 'all'
                ? 'border-blue-700 bg-blue-50 text-blue-900'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            All Kinds
          </button>
          {STORY_GENRES.map((genre) => {
            const active = selectedGenre === genre;
            const slug = genre.toLowerCase().replace(/[^a-z0-9]+/g, '-');
            return (
              <button
                key={genre}
                type="button"
                data-testid={`speaking-genre-${slug}`}
                onClick={() => setSelectedGenre(genre)}
                className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'border-blue-700 bg-blue-50 text-blue-900'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                {genre}
              </button>
            );
          })}
        </div>
      </div>

      {/* 50 Tests Grid */}
      {filteredTests.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center space-y-3">
          <p className="text-sm text-slate-600">
            {t.curriculum.noMatches(searchQuery || selectedGenre)}
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedGenre('all');
            }}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
          >
            {t.curriculum.resetFilters}
          </button>
        </div>
      ) : (
        <div
          data-testid="speaking-tests-grid"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {filteredTests.map((item) => {
            const bestScore = progress.speakingTestScores?.[item.id];
            const isPassed = typeof bestScore === 'number' && bestScore >= PASS_THRESHOLD;
            const hasAttempt = typeof bestScore === 'number' && bestScore < PASS_THRESHOLD;

            return (
              <article
                key={item.id}
                data-testid={`speaking-test-card-${item.id}`}
                className={`flex flex-col justify-between rounded-xl border bg-white p-5 transition-colors ${
                  isPassed
                    ? 'border-emerald-200'
                    : hasAttempt
                      ? 'border-amber-200'
                      : 'border-slate-200 hover:border-blue-300'
                }`}
              >
                <div className="space-y-2">
                  <p className="font-mono text-[11px] font-semibold text-blue-700">
                    Test #{item.testNumber} · {item.genre} · {item.wordCount} Words
                  </p>
                  <h3 className="font-display text-base font-semibold leading-snug text-slate-900">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Global #{item.globalNumber}/{TOTAL_SPEAKING_TESTS} ·{' '}
                    {t.curriculum.moduleOption(item.moduleIndex, item.moduleTitle)}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                  <span
                    className={`text-xs font-semibold ${
                      isPassed
                        ? 'text-emerald-700'
                        : hasAttempt
                          ? 'text-amber-700'
                          : 'text-slate-500'
                    }`}
                  >
                    {isPassed
                      ? `${t.exams.passedTag} · ${bestScore}%`
                      : hasAttempt
                        ? `Best ${bestScore}%`
                        : `${PASS_THRESHOLD}%+`}
                  </span>

                  <button
                    type="button"
                    data-testid={`start-speaking-test-${item.id}`}
                    onClick={() => openSpeakingTest(item)}
                    className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                      isPassed
                        ? 'border border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                        : 'bg-blue-700 text-white hover:bg-blue-800'
                    }`}
                  >
                    {typeof bestScore === 'number' ? 'Retake Test' : 'Start Speaking Test'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
