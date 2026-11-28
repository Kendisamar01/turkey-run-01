const SCALE = [261.6, 293.7, 329.6, 392, 440, 523.3, 587.3, 659.3];
const BASS = [130.8, 146.8, 164.8, 196];

export function createSoundscape() {
  let context = null;
  let master = null;
  let noiseBuffer = null;
  let on = true;
  let nextBeat = 0;
  let step = 0;

  function ensure() {
    if (context || !on) return;
    const Engine = window.AudioContext || window.webkitAudioContext;
    if (!Engine) return;
    context = new Engine();
    master = context.createGain();
    master.gain.value = 0.17;
    master.connect(context.destination);
    const length = Math.floor(context.sampleRate * 0.6);
    noiseBuffer = context.createBuffer(1, length, context.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    nextBeat = context.currentTime + 0.08;
  }

  function wake() {
    ensure();
    if (context && context.state === 'suspended') context.resume().catch(() => {});
  }

  function tone(frequency, duration, shape, gain, delay, glide) {
    if (!context || !on) return;
    const time = context.currentTime + (delay || 0);
    const oscillator = context.createOscillator();
    const envelope = context.createGain();
    oscillator.type = shape || 'sine';
    oscillator.frequency.setValueAtTime(frequency, time);
    if (glide) oscillator.frequency.exponentialRampToValueAtTime(Math.max(40, frequency + glide), time + duration);
    envelope.gain.setValueAtTime(0.0001, time);
    envelope.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), time + 0.012);
    envelope.gain.exponentialRampToValueAtTime(0.0001, time + duration);
    oscillator.connect(envelope);
    envelope.connect(master);
    oscillator.start(time);
    oscillator.stop(time + duration + 0.02);
  }

  function hiss(duration, gain, delay, cutoff) {
    if (!context || !on || !noiseBuffer) return;
    const time = context.currentTime + (delay || 0);
    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const envelope = context.createGain();
    source.buffer = noiseBuffer;
    filter.type = 'bandpass';
    filter.frequency.value = cutoff || 1100;
    filter.Q.value = 0.8;
    envelope.gain.setValueAtTime(Math.max(0.0002, gain), time);
    envelope.gain.exponentialRampToValueAtTime(0.0001, time + duration);
    source.connect(filter);
    filter.connect(envelope);
    envelope.connect(master);
    source.start(time);
    source.stop(time + duration + 0.02);
  }

  function chord(frequencies, duration, gain, shape) {
    frequencies.forEach((frequency, index) => tone(frequency, duration, shape || 'triangle', gain, index * 0.035));
  }

  const cues = {
    menu: () => tone(392, 0.11, 'triangle', 0.1, 0, 90),
    start: () => chord([392, 523, 659], 0.3, 0.08),
    hide: () => { hiss(0.22, 0.07, 0, 620); tone(196, 0.18, 'sine', 0.05, 0, -40); },
    dash: () => { hiss(0.18, 0.11, 0, 2100); tone(330, 0.16, 'sawtooth', 0.06, 0, 260); },
    lure: () => { tone(523, 0.13, 'square', 0.06); tone(659, 0.13, 'square', 0.05, 0.09); },
    corn: () => { tone(659, 0.09, 'triangle', 0.08); tone(880, 0.1, 'triangle', 0.06, 0.06); },
    golden: () => chord([523, 659, 880, 1047], 0.34, 0.06),
    shield: () => chord([330, 440, 523], 0.34, 0.07, 'sine'),
    flask: () => { tone(494, 0.16, 'sine', 0.07, 0, 180); hiss(0.2, 0.04, 0.04, 1600); },
    pepper: () => { tone(220, 0.24, 'sawtooth', 0.09, 0, 320); hiss(0.3, 0.09, 0, 2400); },
    smash: () => { hiss(0.2, 0.14, 0, 900); tone(146, 0.19, 'square', 0.08, 0, -50); },
    near: () => tone(740, 0.09, 'sine', 0.045, 0, 120),
    frenzy: () => chord([329, 415, 523, 659], 0.42, 0.08, 'square'),
    soar: () => { chord([440, 554, 659], 0.5, 0.07); hiss(0.42, 0.05, 0.02, 3000); },
    cackle: () => {
      [784, 659, 880, 587, 988].forEach((frequency, index) => tone(frequency, 0.16, 'square', 0.07, index * 0.055));
      hiss(0.45, 0.08, 0.04, 1800);
    },
    husk: () => {
      chord([392, 523, 659, 880], 0.46, 0.085, 'square');
      tone(196, 0.5, 'sawtooth', 0.06, 0, 140);
      hiss(0.36, 0.09, 0.02, 1700);
    },
    huskEnd: () => {
      chord([523, 659, 784, 1047], 0.42, 0.07, 'triangle');
      hiss(0.24, 0.06, 0, 2600);
    },
    spot: () => { tone(196, 0.2, 'square', 0.07); tone(185, 0.22, 'square', 0.06, 0.12); },
    corner: () => tone(147, 0.3, 'sawtooth', 0.07, 0, -30),
    heartbeat: () => { tone(98, 0.14, 'sine', 0.1); tone(92, 0.16, 'sine', 0.08, 0.16); },
    guard: () => { chord([262, 349, 466], 0.26, 0.08, 'triangle'); hiss(0.16, 0.1, 0, 1200); },
    hit: () => { tone(180, 0.32, 'sawtooth', 0.12, 0, -110); hiss(0.28, 0.12, 0, 700); },
    stage: () => chord([262, 330, 392, 523], 0.5, 0.07),
    escape: () => chord([392, 523, 659, 784, 1047], 0.62, 0.09),
    caught: () => chord([220, 185, 147], 0.5, 0.09, 'sawtooth'),
    meter: () => tone(1047, 0.12, 'sine', 0.05, 0, 80)
  };

  return {
    cue(name) {
      if (!on || !cues[name]) return;
      wake();
      cues[name]();
    },
    update(run) {
      if (!on || !context || run.screen !== 'play') return;
      const danger = Math.min(1, run.spotted || 0);
      const beat = 0.23 - run.sceneIndex * 0.018 - danger * 0.035;
      if (context.currentTime < nextBeat) return;
      nextBeat = context.currentTime + beat;
      const note = SCALE[(step * 3 + run.sceneIndex) % SCALE.length];
      tone(note, beat * 0.7, run.sceneIndex === 2 ? 'square' : 'triangle', 0.028);
      if (step % 4 === 0) tone(BASS[(step / 4) % BASS.length], beat * 1.8, 'sine', 0.05);
      if (step % 2 === 0) hiss(0.035, 0.012, 0, 5200);
      if (run.frenzy.active > 0 || run.cackle.active > 0) tone(note * 2, 0.07, 'square', 0.018, 0.06);
      step += 1;
    },
    toggle() {
      on = !on;
      if (on) wake();
      if (master && context) master.gain.value = on ? 0.17 : 0;
      return on;
    },
    isOn() {
      return on;
    },
    wake
  };
}
