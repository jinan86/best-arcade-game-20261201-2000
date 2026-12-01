// NOVA HARVEST — sound effects from WebAudio oscillators. No audio
// files, no network: every blip is synthesised when it is needed.
// The context is created lazily on the first player gesture, so the
// game never complains about autoplay in a headless screenshot run.

export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (ctx) return ctx;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      ctx = new AudioContext();
    } catch {
      ctx = null;
    }
    return ctx;
  }

  function unlock() {
    const audio = ensure();
    if (audio && audio.state === 'suspended') audio.resume().catch(() => {});
  }

  function tone(freq, dur, type, vol, slideTo) {
    if (muted) return;
    const audio = ensure();
    if (!audio) return;
    try {
      const now = audio.currentTime;
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(1, slideTo), now + dur);
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain);
      gain.connect(audio.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    } catch {
      // Sound is garnish; a failed blip never breaks the game.
    }
  }

  return {
    unlock,
    toggleMute() {
      muted = !muted;
      return muted;
    },
    catchShard(combo) {
      const step = Math.min(combo, 24);
      tone(520 + step * 22, 0.12, 'sine', 0.16, 760 + step * 22);
    },
    goldShard() {
      tone(880, 0.1, 'triangle', 0.2, 1320);
      setTimeout(() => tone(1174, 0.16, 'triangle', 0.18, 1760), 70);
    },
    hitMine() {
      tone(220, 0.3, 'sawtooth', 0.22, 55);
    },
    shieldBreak() {
      tone(660, 0.18, 'square', 0.12, 330);
    },
    powerUp() {
      tone(392, 0.1, 'sine', 0.16, 587);
      setTimeout(() => tone(587, 0.14, 'sine', 0.16, 784), 80);
    },
    waveUp() {
      tone(523, 0.12, 'triangle', 0.18, 523);
      setTimeout(() => tone(659, 0.12, 'triangle', 0.18, 659), 110);
      setTimeout(() => tone(784, 0.2, 'triangle', 0.18, 784), 220);
    },
    gameOver() {
      tone(392, 0.25, 'triangle', 0.2, 311);
      setTimeout(() => tone(311, 0.25, 'triangle', 0.2, 233), 220);
      setTimeout(() => tone(233, 0.45, 'triangle', 0.2, 155), 440);
    },
    start() {
      tone(262, 0.1, 'triangle', 0.16, 392);
      setTimeout(() => tone(392, 0.14, 'triangle', 0.16, 523), 90);
    },
  };
}
