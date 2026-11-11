import { useState, useEffect, useRef, useCallback } from 'react';
import { LanguageCode } from '../data/translations';

export interface UseAdviceAudioOptions {
  currentLang: LanguageCode;
  classId: string;
}

export interface UseAdviceAudioReturn {
  playingStepId: string | null;
  isLoading: boolean;
  playStep: (stepId: string, text: string) => Promise<void>;
  stopStep: () => void;
  toggleStep: (stepId: string, text: string) => Promise<void>;
  isPlaying: (stepId: string) => boolean;
  statusNotice: string | null;
}

export function useAdviceAudio({
  currentLang,
  classId
}: UseAdviceAudioOptions): UseAdviceAudioReturn {
  const [playingStepId, setPlayingStepId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const audioElementRef = useRef<HTMLAudioElement | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);

  // Stop any playing audio immediately
  const stopStep = useCallback(() => {
    // 1. Stop HTML5 audio element
    if (audioElementRef.current) {
      audioElementRef.current.pause();
      audioElementRef.current.currentTime = 0;
      audioElementRef.current = null;
    }

    // 2. Stop Web Speech synthesis
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    utteranceRef.current = null;

    setPlayingStepId(null);
    setIsLoading(false);
  }, []);

  // Cleanup on unmount or when crop class or language changes
  useEffect(() => {
    stopStep();
    setStatusNotice(null);
    return () => {
      stopStep();
    };
  }, [classId, currentLang, stopStep]);

  // Play a pleasant auditory tone via Web Audio API for feedback
  const playChime = useCallback((frequency = 440, duration = 0.25) => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioContextRef.current || audioContextRef.current.state === 'closed') {
        audioContextRef.current = new AudioCtx();
      }
      const ctx = audioContextRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(frequency, ctx.currentTime);
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch {
      // ignore web audio restrictions
    }
  }, []);

  // Play a specific step
  const playStep = useCallback(
    async (stepId: string, text: string) => {
      stopStep();
      setStatusNotice(null);
      setPlayingStepId(stepId);
      setIsLoading(true);

      const audioFilePath = `/audio/${currentLang}/${classId}/${stepId}.mp3`;

      // Helper to attempt playing local bundled audio file
      const tryPlayBundledAudio = (): Promise<boolean> => {
        return new Promise((resolve) => {
          const audio = new Audio();
          audio.src = audioFilePath;
          audio.preload = 'auto';

          audio.oncanplaythrough = () => {
            audioElementRef.current = audio;
            setIsLoading(false);
            audio
              .play()
              .then(() => {
                resolve(true);
              })
              .catch(() => {
                resolve(false);
              });
          };

          audio.onended = () => {
            setPlayingStepId(null);
            audioElementRef.current = null;
          };

          audio.onerror = () => {
            resolve(false);
          };

          // Timeout in case file does not exist or network stalls
          setTimeout(() => {
            if (audioElementRef.current !== audio) {
              resolve(false);
            }
          }, 1200);
        });
      };

      try {
        // Step 1: Try local bundled audio file first
        const playedBundled = await tryPlayBundledAudio();

        if (playedBundled) {
          setIsLoading(false);
          return;
        }

        // Step 2: Fallback strategy when local mp3 file is not yet bundled or recorded
        if (currentLang === 'en' || currentLang === 'sw') {
          // English & Swahili support on-device SpeechSynthesis
          if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
            const synth = window.speechSynthesis;
            const voices = synth.getVoices();
            const langPrefix = currentLang === 'en' ? 'en' : 'sw';
            const matchingVoice = voices.find((v) =>
              v.lang.toLowerCase().startsWith(langPrefix)
            );

            // If Swahili requested but no voice installed, notify user
            if (currentLang === 'sw' && !matchingVoice && voices.length > 0) {
              setIsLoading(false);
              setPlayingStepId(null);
              setStatusNotice(
                'Swahili voice pack not installed on this device — please follow the written text.'
              );
              playChime(320, 0.2);
              return;
            }

            const cleanText = text.replace(/[•\-\*]/g, '').trim();
            const utterance = new SpeechSynthesisUtterance(cleanText);
            utterance.lang = currentLang === 'en' ? 'en-GB' : 'sw-TZ';
            utterance.rate = 0.92;
            utterance.pitch = 1.0;
            if (matchingVoice) {
              utterance.voice = matchingVoice;
            }

            utterance.onstart = () => {
              setIsLoading(false);
            };

            utterance.onend = () => {
              setPlayingStepId(null);
              utteranceRef.current = null;
            };

            utterance.onerror = () => {
              setIsLoading(false);
              setPlayingStepId(null);
              utteranceRef.current = null;
            };

            utteranceRef.current = utterance;
            synth.speak(utterance);
            return;
          }
        }

        // For Kaonde and Luvale (draft languages awaiting field recording)
        if (currentLang === 'kqn' || currentLang === 'lue') {
          setIsLoading(false);
          playChime(520, 0.3);
          const langName = currentLang === 'kqn' ? 'Kaonde' : 'Luvale';
          setStatusNotice(
            `Audio clip for this step is currently being recorded by local extension officers in ${langName} (Draft).`
          );
          // Auto clear notice and playing indicator after 4 seconds
          setTimeout(() => {
            setPlayingStepId((current) => (current === stepId ? null : current));
          }, 3500);
          return;
        }

        setIsLoading(false);
        setPlayingStepId(null);
      } catch (err) {
        console.warn('Audio playback error:', err);
        setIsLoading(false);
        setPlayingStepId(null);
      }
    },
    [classId, currentLang, stopStep, playChime]
  );

  const toggleStep = useCallback(
    async (stepId: string, text: string) => {
      if (playingStepId === stepId) {
        stopStep();
      } else {
        await playStep(stepId, text);
      }
    },
    [playingStepId, playStep, stopStep]
  );

  const isPlaying = useCallback(
    (stepId: string) => {
      return playingStepId === stepId;
    },
    [playingStepId]
  );

  return {
    playingStepId,
    isLoading,
    playStep,
    stopStep,
    toggleStep,
    isPlaying,
    statusNotice
  };
}
