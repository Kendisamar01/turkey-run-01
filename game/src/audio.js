const VOICES = {
  start: [[392, 0, 0.09], [523, 0.09, 0.09], [784, 0.18, 0.14]],
  corn: [[880, 0, 0.07], [1174, 0.055, 0.07]],
  golden: [[784, 0, 0.08], [1046, 0.07, 0.08], [1568, 0.14, 0.12]],
  shield: [[660, 0, 0.11], [990, 0.08, 0.14]],
  cider: [[523, 0, 0.1], [784, 0.08, 0.13]],
  pepper: [[220, 0, 0.09], [330, 0.07, 0.09], [440, 0.14, 0.1]],
  near: [[1320, 0, 0.045]],
  smash: [[170, 0, 0.09], [120, 0.055, 0.1]],
  hit: [[190, 0, 0.18], [92, 0.08, 0.24]],
  hide: [[420, 0, 0.08], [280, 0.07, 0.12]],
  dash: [[600, 0, 0.07], [900, 0.05, 0.08]],
  lure: [[740, 0, 0.06], [560, 0.07, 0.09]],
  stage: [[392, 0, 0.12], [494, 0.1, 0.12], [659, 0.2, 0.18]],
  frenzy: [[330, 0, 0.1], [440, 0.08, 0.1], [660, 0.16, 0.16]],
  soar: [[520, 0, 0.1], [780, 0.09, 0.13], [1040, 0.18, 0.16]],
  cackle: [[760, 0, 0.06], [620, 0.06, 0.06], [880, 0.12, 0.08], [1120, 0.18, 0.1]],
  spin: [[390, 0, 0.09], [520, 0.09, 0.09], [390, 0.18, 0.09]],
  glide: [[480, 0, 0.11], [720, 0.09, 0.13]],
  fan: [[690, 0, 0.07], [920, 0.06, 0.07], [1220, 0.12, 0.11]],
  volley: [[840, 0, 0.06], [630, 0.06, 0.06], [1000, 0.12, 0.08]],
  feast: [[440, 0, 0.1], [660, 0.09, 0.1], [880, 0.18, 0.16]],
  rally: [[392, 0, 0.11], [523, 0.11, 0.11], [659, 0.22, 0.12], [784, 0.33, 0.16]],
  gust: [[300, 0, 0.13], [450, 0.1, 0.12], [600, 0.2, 0.11]],
  halo: [[560, 0, 0.16], [420, 0.14, 0.16], [280, 0.28, 0.22]],
  cascade: [[660, 0, 0.08], [880, 0.07, 0.08], [1100, 0.14, 0.08], [1320, 0.21, 0.14]],
  win: [[523, 0, 0.13], [659, 0.12, 0.13], [784, 0.24, 0.13], [1046, 0.36, 0.24]],
  lose: [[330, 0, 0.16], [247, 0.14, 0.18], [165, 0.28, 0.26]],
  beat: [[110, 0, 0.05]]
};

export function makeSoundscape() {
  let context = null;
  let master = null;
  let enabled = true;
  let beatClock = 0;

  function wake() {
    if (context) {
      if (context.state === 'suspended') context.resume().catch(() => {});
      return;
    }
    const AudioEngine = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AudioEngine) return;
    try {
      context = new AudioEngine();
      master = context.createGain();
      master.gain.value = 0.16;
      master.connect(context.destination);
      if (context.state === 'suspended') context.resume().catch(() => {});
    } catch {
      context = null;
      master = null;
    }
  }

  function tone(frequency, offset, length, strength, glide) {
    if (!context || !master || !enabled) return;
    const start = context.currentTime + offset;
    const osc = context.createOscillator();
    const gain = context.createGain();
    osc.type = glide ? 'triangle' : 'square';
    osc.frequency.setValueAtTime(frequency, start);
    if (glide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, frequency * glide), start + length);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.001, strength), start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    osc.connect(gain);
    gain.connect(master);
    osc.start(start);
    osc.stop(start + length + 0.03);
  }

  function cue(name, glide) {
    if (!enabled || !context) return;
    const notes = VOICES[name];
    if (!notes) return;
    for (const [frequency, offset, length] of notes) tone(frequency, offset, length, 0.22, glide);
  }

  function update(run, delta) {
    if (!context || !enabled || run.mode !== 'play') return;
    beatClock += delta;
    const tempo = run.distance > 600 ? 0.31 : 0.42;
    if (beatClock >= tempo) {
      beatClock = 0;
      cue('beat');
      if (run.meters.halo.active > 0) tone(720, 0, 0.07, 0.035, 0.8);
    }
  }

  return {
    wake,
    cue,
    update,
    toggle() {
      enabled = !enabled;
      if (master) master.gain.value = enabled ? 0.16 : 0;
      return enabled;
    },
    isOn() {
      return enabled;
    }
  };
}
