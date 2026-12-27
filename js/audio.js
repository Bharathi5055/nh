/* ==========================================================================
   COMPASS ABACUS — Web Audio API Nautical Sound & Ambience Engine
   ========================================================================== */

window.AudioEngine = (function () {
  let ctx = null;
  let muted = false;
  let volume = 0.7;
  let ambienceEnabled = true;
  let ambienceNode = null;
  let ambienceGain = null;

  function ensureContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        ctx = new AudioCtx();
      }
    }
    if (ctx && ctx.state === "suspended") {
      ctx.resume().catch(function () {});
    }
    return ctx;
  }

  function applySettings(settings) {
    muted = Boolean(settings.muted);
    volume = typeof settings.volume === "number" ? Math.max(0, Math.min(1, settings.volume)) : 0.7;
    ambienceEnabled = settings.ambience !== false;
    updateAmbienceState();
  }

  function updateAmbienceState() {
    if (!ambienceGain || !ctx) return;
    const target = muted || !ambienceEnabled ? 0 : volume * 0.08;
    ambienceGain.gain.setTargetAtTime(target, ctx.currentTime, 0.18);
  }

  function startAmbience() {
    const audioCtx = ensureContext();
    if (!audioCtx || ambienceNode) {
      updateAmbienceState();
      return;
    }

    // Generate soft filtered noise resembling ocean waves
    const bufferSize = audioCtx.sampleRate * 3;
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = data[i];
      data[i] *= 2.4;
    }

    const noise = audioCtx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = audioCtx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 320;

    const lfo = audioCtx.createOscillator();
    const lfoGain = audioCtx.createGain();
    lfo.frequency.value = 0.14;
    lfoGain.gain.value = 140;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    ambienceGain = audioCtx.createGain();
    ambienceGain.gain.value = muted || !ambienceEnabled ? 0 : volume * 0.08;

    noise.connect(filter);
    filter.connect(ambienceGain);
    ambienceGain.connect(audioCtx.destination);

    noise.start();
    lfo.start();
    ambienceNode = noise;
  }

  function playTone(freq, duration, type, gainScale, startDelay) {
    if (muted || volume <= 0) return;
    const audioCtx = ensureContext();
    if (!audioCtx) return;

    const now = audioCtx.currentTime + (startDelay || 0);
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.001, volume * (gainScale || 0.18)), now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playBeadClack(pitchOffset) {
    const base = 360 + (pitchOffset || 0) * 35;
    playTone(base, 0.065, "triangle", 0.16, 0);
    playTone(base * 1.65, 0.04, "sine", 0.06, 0.008);
  }

  function playClick() {
    playTone(520, 0.055, "sine", 0.1, 0);
  }

  function playCorrect() {
    playTone(523.25, 0.18, "triangle", 0.2, 0);
    playTone(659.25, 0.2, "triangle", 0.2, 0.1);
    playTone(783.99, 0.32, "sine", 0.22, 0.2);
  }

  function playWrong() {
    playTone(170, 0.22, "sawtooth", 0.14, 0);
    playTone(135, 0.28, "sawtooth", 0.12, 0.12);
  }

  function playVictory() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach(function (n, idx) {
      playTone(n, 0.34, "triangle", 0.22, idx * 0.11);
    });
  }

  function playAlarm() {
    playTone(290, 0.18, "square", 0.08, 0);
    playTone(240, 0.22, "square", 0.08, 0.18);
  }

  return {
    applySettings,
    startAmbience,
    playBeadClack,
    playClick,
    playCorrect,
    playWrong,
    playVictory,
    playAlarm
  };
})();
