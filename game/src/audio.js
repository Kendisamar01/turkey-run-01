export function createAudio() {
  let context = null;
  let master = null;
  let musicTimer = 0;
  let musicStep = 0;
  let tempo = 235;
  let mood = 0;
  let enabled = true;
  const scores = [
    {
      melody: [523, 659, 784, 659, 587, 494, 440, 494, 523, 659, 880, 784, 659, 587, 523, 392],
      bass: [131, 147, 165, 147]
    },
    {
      melody: [440, 523, 587, 523, 392, 440, 494, 440, 587, 659, 784, 659, 523, 494, 440, 392],
      bass: [110, 131, 147, 131]
    },
    {
      melody: [392, 466, 523, 466, 349, 392, 440, 392, 523, 587, 698, 587, 466, 440, 392, 311],
      bass: [98, 110, 131, 110]
    }
  ];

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
    } else if (name === 'decoy') {
      tone(720, 0.09, 'square', 0.1, 460);
      tone(480, 0.13, 'triangle', 0.1, 260, 0.08);
      hiss(0.12, 0.05, 1300, 0.05);
    } else if (name === 'decoySeen') {
      tone(330, 0.13, 'sawtooth', 0.1, 440);
      tone(392, 0.15, 'sawtooth', 0.09, 330, 0.12);
    } else if (name === 'golden') {
      [784, 988, 1175, 1568].forEach((note, index) => tone(note, 0.22, 'sine', 0.12, null, index * 0.07));
    } else if (name === 'pan') {
      tone(1450, 0.2, 'triangle', 0.1, 760);
      tone(740, 0.14, 'square', 0.06, 520, 0.03);
    } else if (name === 'steam') {
      hiss(0.5, 0.1, 3000);
      tone(180, 0.4, 'sine', 0.07, 90);
    } else if (name === 'heartbeat') {
      tone(72, 0.11, 'sine', 0.12, 48);
      tone(64, 0.09, 'sine', 0.08, 44, 0.16);
    }
  }

  function scheduleMusic() {
    const score = scores[mood];
    const note = score.melody[musicStep % score.melody.length];
    tone(note, 0.2, 'triangle', 0.055, note * 1.01);
    if (musicStep % 4 === 0) {
      tone(score.bass[Math.floor(musicStep / 4) % score.bass.length], 0.38, 'sine', 0.07);
      hiss(0.06, 0.018, 5200);
    }
    if (musicStep % 2 === 1) hiss(0.035, 0.012, 7200);
    musicStep += 1;
  }

  function setMood(stageIndex, danger) {
    const nextMood = Math.max(0, Math.min(scores.length - 1, stageIndex));
    const nextTempo = danger > 0.62 ? 168 : nextMood === 2 ? 212 : 235;
    if (nextMood === mood && nextTempo === tempo) return;
    mood = nextMood;
    tempo = nextTempo;
    if (musicTimer) {
      window.clearInterval(musicTimer);
      musicTimer = window.setInterval(scheduleMusic, tempo);
    }
  }

  function startMusic() {
    unlock();
    if (musicTimer) return;
    musicTimer = window.setInterval(scheduleMusic, tempo);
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
    setMood,
    toggle,
    isEnabled() { return enabled; }
  };
}
