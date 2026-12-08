/**
 * Synthesizes a pleasant melodic bell / chime alarm using the standard Web Audio API.
 * Works 100% offline with zero external audio assets, network requests, or latency.
 */
export function playPomodoroAlarm(type: 'study_done' | 'break_done' = 'study_done'): void {
  try {
    if (typeof window === 'undefined') return;
    if (
      typeof navigator !== 'undefined' &&
      'userActivation' in navigator &&
      navigator.userActivation &&
      !navigator.userActivation.hasBeenActive
    ) {
      return;
    }
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;

    const ctx = new AudioContextClass();
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    // Melodic chime frequencies:
    // study_done: Uplifting celebration bell (C5 -> E5 -> G5 -> C6)
    // break_done: Refreshing resumption chime (G5 -> E5 -> C5 -> G5)
    const notes =
      type === 'study_done'
        ? [523.25, 659.25, 783.99, 1046.50, 1046.50]
        : [783.99, 659.25, 523.25, 659.25];

    const noteDuration = 0.18;
    notes.forEach((freq, idx) => {
      const startTime = ctx.currentTime + idx * noteDuration;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime);

      // Bell envelope: instant soft attack, resonant decay
      gain.gain.setValueAtTime(0, startTime);
      gain.gain.linearRampToValueAtTime(0.3, startTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.55);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(startTime);
      osc.stop(startTime + 0.6);
    });

    // Gentle haptic feedback on supported mobile devices
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate?.([200, 100, 200, 100, 300]);
    }
  } catch {
    // Gracefully handle browser autoplay policies
  }
}
