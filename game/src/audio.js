export function createAudio() {
  let context = null;
  let master = null;
  let musicTimer = 0;
  let musicStep = 0;
  let enabled = true;

  function unlock() {
    if (!context) {
      const Engine = window.AudioContext || window.webkitAudioContext;
      if (!Engine) return null;
      context = new Engine();
      master = context.createGain();
      master.gain.value = enabled ? 0.24 : 0;
      master.connect(context.destination);
    }
    if (context.state === 'suspended') context.resume();
    return context;
  }

  function tone(frequency, duration, type, gainValue, slideTo, delay = 0) {
    if (!enabled) return;
    const engine = unlock();
    if (!engine) return;
    const start = engine.currentTime + delay;
    const oscillator = engine.createOscillator();
    const envelope = engine.createGain();
    oscillator.type = type || 'triangle';
    oscillator.frequency.setValueAtTime(frequency, start);
    if (slideTo) oscillator.frequency.exponentialRampToValueAtTime(slideTo, start + duration);
    envelope.gain.setValueAtTime(0.0001, start);
    envelope.gain.exponentialRampToValueAtTime(gainValue, start + 0.012);
    envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(envelope);
    envelope.connect(master);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.02);
  }

  function hiss(duration, gainValue, cutoff, delay = 0) {
    if (!enabled) return;
    const engine = unlock();
    if (!engine) return;
    const samples = Math.max(1, Math.floor(engine.sampleRate * duration));
    const buffer = engine.createBuffer(1, samples, engine.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < samples; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / samples);
    const source = engine.createBufferSource();
    source.buffer = buffer;
    const filter = engine.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = cutoff;
    filter.Q.value = 0.8;
    const envelope = engine.createGain();
    const start = engine.currentTime + delay;
    envelope.gain.setValueAtTime(gainValue, start);
    envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    source.connect(filter);
    filter.connect(envelope);
    envelope.connect(master);
    source.start(start);
  }

  function play(name) {
    if (name === 'gobble') {
      tone(320, 0.11, 'sawtooth', 0.16, 230);
      tone(260, 0.13, 'sawtooth', 0.14, 180, 0.1);
      tone(210, 0.18, 'triangle', 0.12, 150, 0.22);
    } else if (name === 'button') {
      tone(540, 0.07, 'square', 0.1, 720);
    } else if (name === 'step') {
      hiss(0.06, 0.045, 900);
    } else if (name === 'spot') {
      tone(880, 0.12, 'square', 0.13);
      tone(660, 0.16, 'square', 0.13, null, 0.13);
    } else if (name === 'hit') {
      tone(190, 0.24, 'sawtooth', 0.2, 65);
      hiss(0.18, 0.16, 420);
    } else if (name === 'knife') {
      hiss(0.2, 0.11, 2600);
      tone(1200, 0.14, 'triangle', 0.06, 420);
    } else if (name === 'oven') {
      tone(90, 0.42, 'sawtooth', 0.13, 55);
      hiss(0.35, 0.09, 320);
    } else if (name === 'hide') {
      hiss(0.16, 0.09, 480);
      tone(160, 0.16, 'triangle', 0.1, 100);
    } else if (name === 'dash') {
      hiss(0.16, 0.08, 1900);
      tone(420, 0.14, 'triangle', 0.08, 820);
    } else if (name === 'collect') {
      tone(880, 0.09, 'sine', 0.14, 1180);
      tone(1320, 0.12, 'sine', 0.1, 1560, 0.07);
    } else if (name === 'near') {
      tone(700, 0.07, 'sine', 0.07, 980);
    } else if (name === 'stage') {
      tone(392, 0.16, 'triangle', 0.13);
      tone(523, 0.16, 'triangle', 0.13, null, 0.14);
      tone(659, 0.26, 'triangle', 0.13, null, 0.28);
    } else if (name === 'escape') {
      [523, 659, 784, 1047].forEach((note, index) => tone(note, 0.34, 'triangle', 0.15, null, index * 0.14));
      tone(1568, 0.5, 'sine', 0.11, null, 0.56);
    } else if (name === 'caught') {
      tone(330, 0.24, 'sawtooth', 0.16, 250);
      tone(247, 0.28, 'sawtooth', 0.16, 180, 0.2);
      tone(165, 0.48, 'triangle', 0.16, 90, 0.43);
    }
  }

  function scheduleMusic() {
    const melody = [523, 659, 784, 659, 587, 494, 440, 494, 523, 659, 880, 784, 659, 587, 523, 392];
    const bass = [131, 147, 165, 147];
    const note = melody[musicStep % melody.length];
    tone(note, 0.2, 'triangle', 0.055, note * 1.01);
    if (musicStep % 4 === 0) {
      tone(bass[(musicStep / 4) % bass.length], 0.38, 'sine', 0.07);
      hiss(0.06, 0.018, 5200);
    }
    if (musicStep % 2 === 1) hiss(0.035, 0.012, 7200);
    musicStep += 1;
  }

  function startMusic() {
    unlock();
    if (musicTimer) return;
    musicTimer = window.setInterval(scheduleMusic, 235);
  }

  function stopMusic() {
    if (!musicTimer) return;
    window.clearInterval(musicTimer);
    musicTimer = 0;
  }

  function toggle() {
    enabled = !enabled;
    if (master) master.gain.value = enabled ? 0.24 : 0;
    return enabled;
  }

  return {
    unlock,
    play,
    startMusic,
    stopMusic,
    toggle,
    isEnabled() { return enabled; }
  };
}
