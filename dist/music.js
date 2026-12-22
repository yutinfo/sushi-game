/* Optional cozy procedural soundtrack. Call window.music(index) from a user gesture.
   index: 0 menu, 1–6 shops, -1 stop. Set window.NEKO_TRACKS = [URL, ...] to use files. */
(() => {
  'use strict';
  let ctx = null;
  let timer = 0;
  let current = -1;
  let media = null;
  let step = 0;
  let epoch = 0;
  const voices = new Set();

  const scales = [
    [62, 66, 69, 76, 74, 69, 66, 69],
    [64, 67, 71, 76, 74, 71, 67, 71],
    [57, 60, 64, 69, 67, 64, 60, 64],
    [60, 64, 67, 72, 71, 67, 64, 67],
    [65, 69, 72, 77, 76, 72, 69, 72],
    [62, 66, 69, 74, 73, 69, 66, 69],
    [67, 71, 74, 79, 78, 74, 71, 74]
  ];

  function stop() {
    current = -1;
    epoch++;
    clearTimeout(timer);
    timer = 0;
    for (const voice of voices) {
      try { voice.stop(); } catch (_) {}
    }
    voices.clear();
    if (media) {
      media.pause();
      media.currentTime = 0;
      media = null;
    }
  }

  function note(midi, at, length, volume, type) {
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = 440 * Math.pow(2, (midi - 69) / 12);
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(volume, at + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(at);
    voices.add(osc);
    osc.onended = () => voices.delete(osc);
    osc.stop(at + length + 0.02);
  }

  function tick(id) {
    if (id !== epoch || current < 0 || !ctx) return;
    const bpm = current === 0 ? 76 : 78 + current * 2;
    const beat = 60 / bpm;
    const phrase = scales[current];
    const at = ctx.currentTime + 0.035;
    const i = step % 8;
    // A small bell motif over soft alternating bass; no percussion or loud peaks.
    note(phrase[i], at, beat * 0.72, 0.022, 'sine');
    if (i % 2 === 0) note(phrase[i] - 24, at, beat * 1.65, 0.012, 'triangle');
    step++;
    timer = setTimeout(() => tick(id), beat * 1000);
  }

  function music(index) {
    index = Number(index);
    if (index === -1) { stop(); return; }
    if (!Number.isInteger(index) || index < 0 || index > 6 || index === current) return;
    stop();
    current = index;
    step = 0;
    const tracks = Array.isArray(window.NEKO_TRACKS) ? window.NEKO_TRACKS : [];
    if (tracks[index]) {
      try {
        media = new Audio(tracks[index]);
        media.loop = true;
        media.volume = 0.28;
        const started = media.play();
        if (started && started.catch) started.catch(() => stop());
      } catch (_) { stop(); }
      return;
    }
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) { stop(); return; }
    try {
      if (!ctx) ctx = new AudioContext();
      const id = epoch;
      const started = ctx.state === 'suspended' ? ctx.resume() : null;
      if (started && started.catch) started.catch(() => {});
      tick(id);
    } catch (_) { stop(); }
  }

  window.music = music;
})();
