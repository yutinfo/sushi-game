(() => {
  'use strict';

  let context;
  let unlocked = false;
  const now = () => context.currentTime;

  function getContext() {
    if (!context) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      context = new AudioContext();
    }
    if (context.state === 'suspended') context.resume().catch(() => {});
    return context;
  }

  function tone(frequency, start, duration, volume, shape = 'sine', endFrequency = frequency) {
    const c = getContext();
    if (!c) return;
    const oscillator = c.createOscillator();
    const gain = c.createGain();
    oscillator.type = shape;
    oscillator.frequency.setValueAtTime(frequency, start);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(1, endFrequency), start + duration);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + Math.min(0.012, duration / 3));
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain);
    gain.connect(c.destination);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.015);
  }

  function play(kind) {
    // The first effect is itself the user-gesture unlock; there is no startup sound.
    const c = getContext();
    if (!c) return;
    unlocked = true;
    const t = now() + 0.005;
    switch (kind) {
      case 'tap':
        tone(210, t, 0.045, 0.035, 'triangle', 145);
        break;
      case 'serve':
        tone(740, t, 0.16, 0.045, 'sine', 980);
        tone(1110, t + 0.075, 0.19, 0.026, 'sine', 880);
        break;
      case 'wrong':
        tone(260, t, 0.14, 0.035, 'triangle', 190);
        tone(195, t + 0.105, 0.18, 0.028, 'triangle', 150);
        break;
      case 'end':
        tone(520, t, 0.22, 0.035, 'sine', 390);
        tone(390, t + 0.19, 0.3, 0.03, 'sine', 260);
        break;
    }
  }

  window.sfx = play;
})();
