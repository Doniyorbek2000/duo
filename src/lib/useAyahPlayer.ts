import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ayahAudioUrl, getReciter } from '@/data/reciters';
import { useAppStore } from '@/store/useAppStore';

let audioModeConfigured = false;

function configureAudioMode(): void {
  if (audioModeConfigured) return;
  audioModeConfigured = true;
  setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: true, interruptionMode: 'doNotMix' }).catch(
    (error: unknown) => {
      audioModeConfigured = false;
      console.warn('[duo] could not configure audio mode', error);
    },
  );
}

export interface AyahPlayerState {
  currentAyah: number | null;
  isPlaying: boolean;
  isBuffering: boolean;
  error: string | null;
  playAyah: (ayah: number) => void;
  toggle: () => void;
  next: () => void;
  previous: () => void;
  stop: () => void;
}

/** Streams per-ayah recitation and auto-advances through the surah. */
export function useAyahPlayer(surah: number, ayahCount: number): AyahPlayerState {
  const player = useAudioPlayer(null, { updateInterval: 250 });
  const status = useAudioPlayerStatus(player);
  const reciterId = useAppStore((state) => state.settings.reciterId);
  const autoPlayNext = useAppStore((state) => state.settings.autoPlayNext);
  const recordAyahListened = useAppStore((state) => state.recordAyahListened);
  const [currentAyah, setCurrentAyah] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const finishedRef = useRef<number | null>(null);

  const load = useCallback(
    (ayah: number) => {
      configureAudioMode();
      try {
        finishedRef.current = null;
        setError(null);
        player.replace({ uri: ayahAudioUrl(getReciter(reciterId), surah, ayah) });
        player.play();
        setCurrentAyah(ayah);
      } catch (cause) {
        const message = cause instanceof Error ? cause.message : String(cause);
        setError(message);
        console.warn('[duo] audio playback failed', cause);
      }
    },
    [player, reciterId, surah],
  );

  const stop = useCallback(() => {
    player.pause();
    setCurrentAyah(null);
  }, [player]);

  useEffect(() => {
    if (!status.didJustFinish || currentAyah === null || finishedRef.current === currentAyah) return;
    finishedRef.current = currentAyah;
    recordAyahListened();
    if (autoPlayNext && currentAyah < ayahCount) {
      load(currentAyah + 1);
    } else {
      setCurrentAyah(null);
    }
  }, [status.didJustFinish, currentAyah, autoPlayNext, ayahCount, load, recordAyahListened]);

  useEffect(() => {
    if (status.error) setError(status.error);
  }, [status.error]);

  // Reciter changed mid-playback → restart the current ayah with the new voice.
  const reciterRef = useRef(reciterId);
  useEffect(() => {
    if (reciterRef.current !== reciterId) {
      reciterRef.current = reciterId;
      if (currentAyah !== null) load(currentAyah);
    }
  }, [reciterId, currentAyah, load]);

  const toggle = useCallback(() => {
    if (currentAyah === null) {
      load(1);
    } else if (status.playing) {
      player.pause();
    } else {
      player.play();
    }
  }, [currentAyah, load, player, status.playing]);

  const next = useCallback(() => {
    if (currentAyah !== null && currentAyah < ayahCount) load(currentAyah + 1);
  }, [currentAyah, ayahCount, load]);

  const previous = useCallback(() => {
    if (currentAyah !== null && currentAyah > 1) load(currentAyah - 1);
  }, [currentAyah, load]);

  return {
    currentAyah,
    isPlaying: status.playing,
    isBuffering: status.isBuffering ?? false,
    error,
    playAyah: load,
    toggle,
    next,
    previous,
    stop,
  };
}
