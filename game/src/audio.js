const MELODY = [261.6, 293.7, 329.6, 392, 440, 523.3, 587.3, 659.3];
const BASS = [130.8, 146.8, 164.8, 196];

export function createSoundscape() {
  let engine = null;
  let master = null;
  let noiseBuffer = null;
  let enabled = true;
  let nextBeat = 0;
  let beat = 0;

  function prepare() {
    if (engine || !enabled) return;
    const AudioEngine = window.AudioContext || window.webkitAudioContext;
    if (!AudioEngine) return;
    engine = new AudioEngine();
    master = engine.createGain();
    master.gain.value = 0.17;
    master.connect(engine.destination);
    const length = Math.floor(engine.sampleRate * 0.6);
    noiseBuffer = engine.createBuffer(1, length, engine.sampleRate);
    const samples = noiseBuffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) samples[i] = (Math.random() * 2 - 1) * (1 - i / length);
    nextBeat = engine.currentTime + 0.08;
  }

  function tone(frequency, duration, wave, volume, delay, slide) {
    if (!engine || !enabled) return;
    const when = engine.currentTime + (delay || 0);
    const oscillator = engine.createOscillator();
    const envelope = engine.createGain();
    oscillator.type = wave || 'sine';
    oscillator.frequency.setValueAtTime(frequency, when);
    if (slide) oscillator.frequency.exponentialRampToValueAtTime(Math.max(40, frequency + slide), when + duration);
    envelope.gain.setValueAtTime(0.0001, when);
    envelope.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume), when + 0.012);
    envelope.gain.exponentialRampToValueAtTime(0.0001, when + duration);
    oscillator.connect(envelope);
    envelope.connect(master);
    oscillator.start(when);
    oscillator.stop(when + duration + 0.02);
  }

  function noise(duration, volume, delay, cutoff) {
    if (!engine || !enabled || !noiseBuffer) return;
    const when = engine.currentTime + (delay || 0);
    const source = engine.createBufferSource();
    const filter = engine.createBiquadFilter();
    const envelope = engine.createGain();
    source.buffer = noiseBuffer;
    filter.type = 'bandpass';
    filter.frequency.value = cutoff || 1100;
    filter.Q.value = 0.8;
    envelope.gain.setValueAtTime(Math.max(0.0002, volume), when);
    envelope.gain.exponentialRampToValueAtTime(0.0001, when + duration);
    source.connect(filter);
    filter.connect(envelope);
    envelope.connect(master);
    source.start(when);
    source.stop(when + duration + 0.02);
  }

  function run(notes, duration, volume, wave, gap) {
    notes.forEach((frequency, index) => tone(frequency, duration, wave || 'triangle', volume, index * (gap || 0.035)));
  }

  const cues = {
    menu: () => tone(392, 0.11, 'triangle', 0.1, 0, 90),
    start: () => run([392, 523, 659], 0.3, 0.08),
    hide: () => { noise(0.22, 0.07, 0, 620); tone(196, 0.18, 'sine', 0.05, 0, -40); },
    dash: () => { noise(0.18, 0.11, 0, 2100); tone(330, 0.16, 'sawtooth', 0.06, 0, 260); },
    lure: () => { tone(523, 0.13, 'square', 0.06); tone(659, 0.13, 'square', 0.05, 0.09); },
    corn: () => { tone(659, 0.09, 'triangle', 0.08); tone(880, 0.1, 'triangle', 0.06, 0.06); },
    golden: () => run([523, 659, 880, 1047], 0.34, 0.06),
    shield: () => run([330, 440, 523], 0.34, 0.07, 'sine'),
    flask: () => { tone(494, 0.16, 'sine', 0.07, 0, 180); noise(0.2, 0.04, 0.04, 1600); },
    pepper: () => { tone(220, 0.24, 'sawtooth', 0.09, 0, 320); noise(0.3, 0.09, 0, 2400); },
    smash: () => { noise(0.2, 0.14, 0, 900); tone(146, 0.19, 'square', 0.08, 0, -50); },
    near: () => tone(740, 0.09, 'sine', 0.045, 0, 120),
    frenzy: () => run([329, 415, 523, 659], 0.42, 0.08, 'square'),
    soar: () => { run([440, 554, 659], 0.5, 0.07); noise(0.42, 0.05, 0.02, 3000); },
    cackle: () => {
      [784, 659, 880, 587, 988].forEach((frequency, index) => tone(frequency, 0.16, 'square', 0.07, index * 0.055));
      noise(0.45, 0.08, 0.04, 1800);
    },
    husk: () => {
      run([392, 523, 659, 880], 0.46, 0.085, 'square');
      tone(196, 0.5, 'sawtooth', 0.06, 0, 140);
      noise(0.36, 0.09, 0.02, 1700);
    },
    huskEnd: () => {
      run([523, 659, 784, 1047], 0.42, 0.07);
      noise(0.24, 0.06, 0, 2600);
    },
    gravy: () => {
      run([349, 440, 523, 659, 784], 0.44, 0.075);
      tone(175, 0.5, 'sine', 0.06, 0, 90);
      noise(0.38, 0.07, 0.03, 1300);
    },
    gravyEnd: () => {
      tone(784, 0.12, 'sine', 0.05);
      tone(659, 0.16, 'sine', 0.045, 0.09);
    },
    fan: () => {
      run([392, 494, 587, 740, 880, 1047], 0.36, 0.075, 'triangle', 0.032);
      tone(196, 0.46, 'sawtooth', 0.07, 0, 150);
      noise(0.4, 0.09, 0.02, 1900);
    },
    fanHit: () => { noise(0.14, 0.12, 0, 2700); tone(988, 0.1, 'triangle', 0.06, 0, 180); },
    fanEnd: () => run([880, 740, 587], 0.2, 0.05),
    spot: () => { tone(196, 0.2, 'square', 0.07); tone(185, 0.22, 'square', 0.06, 0.12); },
    corner: () => tone(147, 0.3, 'sawtooth', 0.07, 0, -30),
    heartbeat: () => { tone(98, 0.14, 'sine', 0.1); tone(92, 0.16, 'sine', 0.08, 0.16); },
    guard: () => { run([262, 349, 466], 0.26, 0.08); noise(0.16, 0.1, 0, 1200); },
    hit: () => { tone(180, 0.32, 'sawtooth', 0.12, 0, -110); noise(0.28, 0.12, 0, 700); },
    stage: () => run([262, 330, 392, 523], 0.5, 0.07),
    escape: () => run([392, 523, 659, 784, 1047], 0.62, 0.09),
    caught: () => run([220, 185, 147], 0.5, 0.09, 'sawtooth'),
    meter: () => tone(1047, 0.12, 'sine', 0.05, 0, 80)
  };

  return {
    wake() {
      prepare();
      if (engine && engine.state === 'suspended') engine.resume().catch(() => {});
    },
    cue(name) {
      if (!enabled || !cues[name]) return;
      prepare();
      cues[name]();
    },
    update(run) {
      if (!enabled || !engine || run.screen !== 'play') return;
      const tension = Math.min(1, run.spotted || 0);
      const interval = 0.235 - run.sceneIndex * 0.016 - tension * 0.032;
      if (engine.currentTime < nextBeat) return;
      nextBeat = engine.currentTime + interval;
      const pitch = MELODY[(beat * 3 + run.sceneIndex) % MELODY.length];
      tone(pitch, interval * 0.7, run.sceneIndex === 2 ? 'square' : 'triangle', 0.028);
      if (beat % 4 === 0) tone(BASS[(beat / 4) % BASS.length], interval * 1.8, 'sine', 0.05);
      if (beat % 2 === 0) noise(0.035, 0.012, 0, 5200);
      if (run.frenzy.active > 0 || run.cackle.active > 0 || (run.glide && run.glide.active > 0) || (run.fan && run.fan.active > 0)) {
        tone(pitch * 2, 0.07, 'square', 0.018, 0.06);
      }
      beat += 1;
    },
    toggle() {
      enabled = !enabled;
      if (enabled) prepare();
      if (master && engine) master.gain.value = enabled ? 0.17 : 0;
      return enabled;
    },
    isOn() {
      return enabled;
    }
  };
}
