const SONGS = Object.freeze([
  Object.freeze({
    lead: [523, 659, 784, 659, 587, 494, 440, 494, 523, 659, 880, 784, 659, 587, 523, 392],
    bass: [131, 147, 165, 147],
    tick: 235
  }),
  Object.freeze({
    lead: [440, 523, 587, 523, 392, 440, 494, 440, 587, 659, 784, 659, 523, 494, 440, 392],
    bass: [110, 131, 147, 131],
    tick: 215
  }),
  Object.freeze({
    lead: [392, 466, 523, 466, 349, 392, 440, 392, 523, 587, 698, 587, 466, 440, 392, 311],
    bass: [98, 110, 131, 110],
    tick: 195
  })
]);

export function createAudio() {
  let context = null;
  let master = null;
  let musicTimer = 0;
  let musicStep = 0;
  let mood = 0;
  let tempo = SONGS[0].tick;
  let enabled = true;

  function unlock() {
    if (!context) {
      const Engine = window.AudioContext || window.webkitAudioContext;
      if (!Engine) return null;
      try {
        context = new Engine();
        master = context.createGain();
        master.gain.value = enabled ? 0.2 : 0;
        master.connect(context.destination);
      } catch {
        context = null;
        return null;
      }
    }
    if (context.state === 'suspended') context.resume();
    return context;
  }

  function tone(frequency, duration, type, gainValue, slideTo, delay) {
    if (!enabled) return;
    const engine = unlock();
    if (!engine || !master) return;
    const start = engine.currentTime + (delay || 0);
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

  function noise(duration, gainValue, cutoff, delay) {
    if (!enabled) return;
    const engine = unlock();
    if (!engine || !master) return;
    const samples = Math.max(1, Math.floor(engine.sampleRate * duration));
    const buffer = engine.createBuffer(1, samples, engine.sampleRate);
    const data = buffer.getChannelData(0);
    for (let index = 0; index < samples; index += 1) {
      data[index] = (Math.random() * 2 - 1) * (1 - index / samples);
    }
    const source = engine.createBufferSource();
    source.buffer = buffer;
    const filter = engine.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = cutoff;
    filter.Q.value = 0.8;
    const envelope = engine.createGain();
    const start = engine.currentTime + (delay || 0);
    envelope.gain.setValueAtTime(gainValue, start);
    envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    source.connect(filter);
    filter.connect(envelope);
    envelope.connect(master);
    source.start(start);
  }

  function chord(notes, duration, type, gainValue, gap) {
    notes.forEach((note, index) => tone(note, duration, type, gainValue, null, index * (gap || 0.07)));
  }

  function play(name) {
    if (!enabled) return;
    if (name === 'start') {
      chord([392, 523, 659], 0.18, 'triangle', 0.1, 0.09);
    } else if (name === 'button') {
      tone(540, 0.07, 'square', 0.08, 720);
    } else if (name === 'hide') {
      noise(0.16, 0.08, 480);
      tone(160, 0.16, 'triangle', 0.09, 100);
    } else if (name === 'dash') {
      noise(0.15, 0.07, 1900);
      tone(420, 0.14, 'triangle', 0.08, 820);
    } else if (name === 'decoy') {
      tone(720, 0.09, 'square', 0.08, 460);
      tone(480, 0.13, 'triangle', 0.08, 260, 0.08);
      noise(0.12, 0.05, 1300, 0.05);
    } else if (name === 'decoySeen') {
      tone(330, 0.13, 'sawtooth', 0.08, 440);
      tone(392, 0.15, 'sawtooth', 0.07, 330, 0.12);
    } else if (name === 'shield') {
      chord([523, 784, 1047], 0.2, 'sine', 0.09, 0.06);
      tone(131, 0.32, 'triangle', 0.07, 196);
    } else if (name === 'shieldBreak') {
      noise(0.24, 0.13, 1500);
      tone(880, 0.2, 'triangle', 0.1, 220);
      tone(220, 0.3, 'sawtooth', 0.09, 90, 0.04);
    } else if (name === 'collect') {
      tone(880, 0.09, 'sine', 0.12, 1180);
      tone(1320, 0.12, 'sine', 0.08, 1560, 0.07);
    } else if (name === 'golden') {
      chord([784, 988, 1175, 1568], 0.22, 'sine', 0.1, 0.07);
    } else if (name === 'near') {
      tone(700, 0.07, 'sine', 0.06, 980);
    } else if (name === 'chainUp') {
      tone(659, 0.08, 'triangle', 0.07, 880);
      tone(988, 0.12, 'sine', 0.08, 1319, 0.06);
    } else if (name === 'chainBreak') {
      tone(330, 0.18, 'triangle', 0.08, 165);
      noise(0.12, 0.05, 600);
    } else if (name === 'spot') {
      tone(880, 0.12, 'square', 0.11);
      tone(660, 0.16, 'square', 0.11, null, 0.13);
    } else if (name === 'corner') {
      tone(300, 0.16, 'sawtooth', 0.09, 460);
      tone(240, 0.2, 'sawtooth', 0.08, 180, 0.12);
    } else if (name === 'heartbeat') {
      tone(72, 0.11, 'sine', 0.11, 48);
      tone(64, 0.09, 'sine', 0.07, 44, 0.16);
    } else if (name === 'hit') {
      tone(190, 0.24, 'sawtooth', 0.16, 65);
      noise(0.18, 0.14, 420);
    } else if (name === 'knife') {
      noise(0.2, 0.1, 2600);
      tone(1200, 0.14, 'triangle', 0.05, 420);
    } else if (name === 'pan') {
      tone(1450, 0.2, 'triangle', 0.09, 760);
      tone(740, 0.14, 'square', 0.05, 520, 0.03);
    } else if (name === 'roller') {
      tone(110, 0.28, 'sawtooth', 0.09, 70);
      noise(0.22, 0.08, 700);
    } else if (name === 'oven') {
      tone(90, 0.42, 'sawtooth', 0.11, 55);
      noise(0.35, 0.08, 320);
    } else if (name === 'steam') {
      noise(0.5, 0.09, 3000);
      tone(180, 0.4, 'sine', 0.06, 90);
    } else if (name === 'stage') {
      chord([392, 523, 659], 0.22, 'triangle', 0.11, 0.14);
    } else if (name === 'escape') {
      chord([523, 659, 784, 1047], 0.34, 'triangle', 0.12, 0.14);
      tone(1568, 0.5, 'sine', 0.09, null, 0.56);
    } else if (name === 'caught') {
      tone(330, 0.24, 'sawtooth', 0.14, 250);
      tone(247, 0.28, 'sawtooth', 0.14, 180, 0.2);
      tone(165, 0.48, 'triangle', 0.14, 90, 0.43);
    }
  }

  function scheduleMusic() {
    if (!context || !enabled) return;
    const song = SONGS[mood];
    const note = song.lead[musicStep % song.lead.length];
    tone(note, 0.2, 'triangle', 0.048, note * 1.01);
    if (musicStep % 4 === 0) {
      const bass = song.bass[Math.floor(musicStep / 4) % song.bass.length];
      tone(bass, 0.38, 'sine', 0.065);
      noise(0.06, 0.016, 5200);
    }
    if (musicStep % 2 === 1) noise(0.035, 0.01, 7200);
    musicStep += 1;
  }

  function setMood(stageIndex, danger) {
    const nextMood = Math.max(0, Math.min(SONGS.length - 1, stageIndex));
    const rush = danger > 0.62 ? 34 : 0;
    const nextTempo = SONGS[nextMood].tick - rush;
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
    if (!context || musicTimer) return;
    musicTimer = window.setInterval(scheduleMusic, tempo);
  }

  function stopMusic() {
    if (!musicTimer) return;
    window.clearInterval(musicTimer);
    musicTimer = 0;
  }

  function toggle() {
    enabled = !enabled;
    if (master) master.gain.value = enabled ? 0.2 : 0;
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
