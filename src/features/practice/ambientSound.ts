import { requireOptionalNativeModule } from 'expo';
import { useEffect, useState } from 'react';

import { storage } from '@/lib/storage';

type ExpoAudio = typeof import('expo-audio');
type Player = ReturnType<ExpoAudio['createAudioPlayer']>;

// O expo-audio quebra já ao ser importado sem o módulo nativo (antes do rebuild); aí o som fica desligado.
const audio: ExpoAudio | null =
  requireOptionalNativeModule('ExpoAudio') != null
    ? // eslint-disable-next-line @typescript-eslint/no-require-imports
      (require('expo-audio') as ExpoAudio)
    : null;

const STORAGE_KEY = 'practice.ambientSound';
const VOLUME = 0.55;
const FADE_MS = 2500;
const FADE_STEPS = 25;

/** Som ambiente gerado para o Well Bell: um acorde que cresce e diminui a cada 8 s, como a aura. */
const source = require('../../../assets/sounds/visualization-ambient.m4a') as number;

function fade(player: Player, from: number, to: number, onEnd?: () => void) {
  let step = 0;
  const timer = setInterval(() => {
    step += 1;
    player.volume = from + ((to - from) * step) / FADE_STEPS;
    if (step >= FADE_STEPS) {
      clearInterval(timer);
      onEnd?.();
    }
  }, FADE_MS / FADE_STEPS);
  return timer;
}

/**
 * Toca o som ambiente em loop enquanto `playing` for verdadeiro, com fade na entrada e na saída.
 * A pessoa pode desligar; a escolha fica guardada no aparelho.
 */
export function useAmbientSound(playing: boolean) {
  const available = audio != null;
  const [enabled, setEnabledState] = useState(() => storage.getBoolean(STORAGE_KEY) ?? true);

  const setEnabled = (value: boolean) => {
    storage.set(STORAGE_KEY, value);
    setEnabledState(value);
  };

  useEffect(() => {
    if (!audio || !playing || !enabled) return;
    audio
      .setAudioModeAsync({ playsInSilentMode: true, interruptionMode: 'duckOthers' })
      .catch(() => undefined);
    const player = audio.createAudioPlayer(source);
    player.loop = true;
    player.volume = 0;
    player.play();
    let timer = fade(player, 0, VOLUME);
    return () => {
      clearInterval(timer);
      const start = player.volume;
      timer = fade(player, start, 0, () => {
        player.pause();
        player.remove();
      });
    };
  }, [playing, enabled]);

  return { available, enabled, setEnabled };
}
