import { useCallback, useRef } from 'react';

type SoundType = 'success' | 'error' | 'click' | 'chime' | 'delete';

export function useSounds() {
  const audioCtxRef = useRef<AudioContext | null>(null);
  const enabledRef = useRef<boolean>(true);

  const getAudioCtx = (): AudioContext | null => {
    if (typeof window === 'undefined') return null;
    if (!audioCtxRef.current) {
      try {
        audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      } catch {
        return null;
      }
    }
    return audioCtxRef.current;
  };

  const playTone = useCallback((
    frequency: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume: number = 0.1,
    attack: number = 0.01,
    decay: number = 0.1
  ) => {
    if (!enabledRef.current) return;
    const ctx = getAudioCtx();
    if (!ctx) return;

    try {
      const oscillator = ctx.createOscillator();
      const gainNode = ctx.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);

      oscillator.frequency.setValueAtTime(frequency, ctx.currentTime);
      oscillator.type = type;

      gainNode.gain.setValueAtTime(0, ctx.currentTime);
      gainNode.gain.linearRampToValueAtTime(volume, ctx.currentTime + attack);
      gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration - decay);

      oscillator.start(ctx.currentTime);
      oscillator.stop(ctx.currentTime + duration);
    } catch {
      // Audio not available
    }
  }, []);

  const playChord = useCallback((frequencies: number[], duration: number, volume: number = 0.06) => {
    frequencies.forEach((freq, i) => {
      setTimeout(() => {
        playTone(freq, duration, 'sine', volume);
      }, i * 30);
    });
  }, [playTone]);

  const play = useCallback((type: SoundType) => {
    switch (type) {
      case 'chime':
        // Soft chime - transaction added
        playTone(440, 0.3, 'sine', 0.08);
        setTimeout(() => playTone(554, 0.2, 'sine', 0.06), 100);
        break;

      case 'success':
        // Ascending chord
        playChord([523, 659, 784], 0.4, 0.07);
        break;

      case 'error':
        // Low buzz
        playTone(200, 0.2, 'square', 0.06);
        setTimeout(() => playTone(150, 0.15, 'square', 0.04), 100);
        break;

      case 'click':
        // Navigation click
        playTone(1000, 0.05, 'sine', 0.04, 0.005, 0.03);
        break;

      case 'delete':
        // Descending tone
        const ctx = getAudioCtx();
        if (!ctx || !enabledRef.current) break;
        try {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.frequency.setValueAtTime(400, ctx.currentTime);
          osc.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 0.3);
          gain.gain.setValueAtTime(0.07, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
          osc.start(ctx.currentTime);
          osc.stop(ctx.currentTime + 0.3);
        } catch {}
        break;
    }
  }, [playTone, playChord]);

  const setEnabled = useCallback((enabled: boolean) => {
    enabledRef.current = enabled;
  }, []);

  return { play, setEnabled };
}
