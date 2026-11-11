import { LanguageCode } from '../data/translations';

export interface AudioPlaybackState {
  isPlaying: boolean;
  language: LanguageCode;
  voiceUnavailable: boolean;
  isPendingRecording: boolean;
  audioPackDownloaded: boolean;
}

class AudioPlayerService {
  private currentUtterance: SpeechSynthesisUtterance | null = null;
  private currentAudioElement: HTMLAudioElement | null = null;
  private downloadedPacks: Set<LanguageCode> = new Set();

  constructor() {
    // Check localStorage for previously downloaded offline audio packs
    try {
      const stored = localStorage.getItem('seedling_audio_packs');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          this.downloadedPacks = new Set(parsed as LanguageCode[]);
        }
      }
    } catch {
      // ignore storage error
    }
  }

  public isPackDownloaded(lang: LanguageCode): boolean {
    return this.downloadedPacks.has(lang);
  }

  public async downloadAudioPack(lang: LanguageCode): Promise<boolean> {
    // Simulate caching the dedicated audio pack (~1.8 - 1.9 MB)
    await new Promise((resolve) => setTimeout(resolve, 800));
    this.downloadedPacks.add(lang);
    try {
      localStorage.setItem('seedling_audio_packs', JSON.stringify(Array.from(this.downloadedPacks)));
    } catch {
      // ignore storage error
    }
    return true;
  }

  public stopAll(): void {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    if (this.currentAudioElement) {
      this.currentAudioElement.pause();
      this.currentAudioElement.currentTime = 0;
      this.currentAudioElement = null;
    }
  }

  public playAdvice(
    text: string,
    lang: LanguageCode,
    classId: string,
    callbacks: {
      onStart: () => void;
      onEnd: () => void;
      onError: (err: string) => void;
      onVoiceUnavailable: () => void;
      onPendingRecording: () => void;
    }
  ): void {
    this.stopAll();

    // 1. English and Swahili use on-device Web Speech API
    if (lang === 'en' || lang === 'sw') {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        callbacks.onVoiceUnavailable();
        return;
      }

      const synth = window.speechSynthesis;
      const voices = synth.getVoices();

      // Check if matching language voice is available
      const langPrefix = lang === 'en' ? 'en' : 'sw';
      const matchingVoice = voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix));

      // For Swahili, some budget Android devices lack the Swahili voice pack
      if (lang === 'sw' && !matchingVoice && voices.length > 0) {
        // No Swahili voice installed on this device
        callbacks.onVoiceUnavailable();
        return;
      }

      try {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = lang === 'en' ? 'en-GB' : 'sw-TZ';
        utterance.rate = 0.9; // Slightly slower, clear cadence for outdoor listening
        utterance.pitch = 1.0;

        if (matchingVoice) {
          utterance.voice = matchingVoice;
        }

        utterance.onstart = () => {
          callbacks.onStart();
        };

        utterance.onend = () => {
          callbacks.onEnd();
          this.currentUtterance = null;
        };

        utterance.onerror = (e) => {
          console.warn('Speech synthesis error:', e);
          callbacks.onVoiceUnavailable();
          this.currentUtterance = null;
        };

        this.currentUtterance = utterance;
        synth.speak(utterance);
      } catch (err) {
        console.error('Speech synthesis initiation failed:', err);
        callbacks.onVoiceUnavailable();
      }
      return;
    }

    // 2. Kaonde (kqn) and Luvale (lue) use bundled / downloaded audio pack clips
    if (lang === 'kqn' || lang === 'lue') {
      // In this field version, pre-recorded audio files are pending local extension team voice recording
      // Inform farmer with friendly notice and read visual steps
      callbacks.onPendingRecording();
    }
  }
}

export const audioPlayer = new AudioPlayerService();
