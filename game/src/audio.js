const MELODY = [392, 494, 587, 494, 440, 523, 659, 523];
const BASS_NOTES = [98, 98, 110, 87];

export function createSoundscape() {
  let audio = null;
  let master = null;
  let noiseBank = null;
  let enabled = true;
  let pulse = 0;
  let nextPulse = 0;

  const clock = () => (audio ? audio.currentTime : 0);

  const boot = () => {
    if (audio) return audio;
    try {
      const Engine = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (!Engine) return null;
      audio = new Engine();
      master = audio.createGain();
      master.gain.value = enabled ? 0.17 : 0;
      master.connect(audio.destination);
      noiseBank = audio.createBuffer(1, audio.sampleRate, audio.sampleRate);
      const samples = noiseBank.getChannelData(0);
      for (let index = 0; index < samples.length; index += 1) samples[index] = Math.random() * 2 - 1;
    } catch {
      audio = null;
      master = null;
    }
    return audio;
  };

  const tone = (frequency, length, wave, volume, delay = 0, slide = 0) => {
    if (!audio || !master || volume <= 0) return;
    const start = clock() + delay;
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.type = wave;
    oscillator.frequency.setValueAtTime(Math.max(30, frequency), start);
    if (slide) oscillator.frequency.exponentialRampToValueAtTime(Math.max(30, frequency + slide), start + length);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    oscillator.connect(gain);
    gain.connect(master);
    oscillator.start(start);
    oscillator.stop(start + length + 0.04);
  };

  const hiss = (length, volume, delay = 0, cutoff = 1800) => {
    if (!audio || !master || !noiseBank || volume <= 0) return;
    const start = clock() + delay;
    const source = audio.createBufferSource();
    const filter = audio.createBiquadFilter();
    const gain = audio.createGain();
    source.buffer = noiseBank;
    filter.type = 'bandpass';
    filter.frequency.value = cutoff;
    filter.Q.value = 0.8;
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    source.start(start);
    source.stop(start + length + 0.03);
  };

  const arpeggio = (notes, length, volume, wave, gap) => {
    notes.forEach((frequency, index) => tone(frequency, length, wave, volume, index * gap));
  };

  const cues = {
    menu: () => tone(440, 0.12, 'triangle', 0.06, 0, 80),
    start: () => arpeggio([392, 523, 659], 0.18, 0.075, 'triangle', 0.07),
    hide: () => hiss(0.22, 0.07, 0, 700),
    sneak: () => arpeggio([660, 880], 0.11, 0.04, 'sine', 0.05),
    dash: () => tone(620, 0.16, 'sawtooth', 0.07, 0, 420),
    lure: () => arpeggio([330, 247], 0.14, 0.07, 'square', 0.08),
    corn: () => tone(880, 0.1, 'sine', 0.055, 0, 180),
    golden: () => arpeggio([784, 988, 1318], 0.12, 0.06, 'sine', 0.045),
    shield: () => arpeggio([392, 588], 0.22, 0.06, 'triangle', 0.06),
    flask: () => arpeggio([523, 659, 784], 0.12, 0.05, 'sine', 0.035),
    pepper: () => arpeggio([220, 330, 440], 0.13, 0.075, 'sawtooth', 0.035),
    smash: () => {
      hiss(0.16, 0.1, 0, 2600);
      tone(180, 0.12, 'square', 0.05, 0, -60);
    },
    near: () => tone(1046, 0.08, 'sine', 0.04, 0, 120),
    frenzy: () => arpeggio([523, 659, 784, 1046], 0.22, 0.085, 'square', 0.045),
    soar: () => arpeggio([440, 660, 880, 1174], 0.24, 0.07, 'sine', 0.05),
    cackle: () => arpeggio([700, 620, 760, 580, 840], 0.11, 0.07, 'square', 0.038),
    husk: () => arpeggio([294, 392, 494, 588], 0.2, 0.08, 'triangle', 0.05),
    huskEnd: () => arpeggio([880, 784, 659], 0.16, 0.06, 'triangle', 0.05),
    gravy: () => arpeggio([247, 311, 392, 494], 0.24, 0.075, 'triangle', 0.05),
    gravyEnd: () => arpeggio([784, 659, 523], 0.16, 0.055, 'triangle', 0.06),
    fan: () => arpeggio([659, 784, 988, 1318], 0.18, 0.075, 'sine', 0.04),
    fanHit: () => tone(1320, 0.09, 'sine', 0.055, 0, 220),
    fanEnd: () => arpeggio([988, 784], 0.17, 0.05, 'sine', 0.07),
    volley: () => arpeggio([262, 330, 392, 523], 0.2, 0.09, 'sawtooth', 0.04),
    volleyShot: () => tone(720, 0.09, 'triangle', 0.045, 0, -240),
    volleyHit: () => {
      hiss(0.14, 0.09, 0, 3200);
      tone(990, 0.1, 'sine', 0.05, 0, 260);
    },
    volleyEnd: () => arpeggio([784, 659, 523, 392], 0.16, 0.06, 'triangle', 0.055),
    feast: () => {
      arpeggio([330, 440, 554, 659, 880], 0.26, 0.09, 'triangle', 0.055);
      hiss(0.3, 0.05, 0.08, 900);
    },
    feastPick: () => arpeggio([880, 1109], 0.09, 0.055, 'sine', 0.035),
    feastEnd: () => arpeggio([880, 659, 523], 0.22, 0.065, 'triangle', 0.07),
    rally: () => {
      arpeggio([392, 523, 659, 784, 1046], 0.24, 0.09, 'triangle', 0.055);
      hiss(0.34, 0.045, 0.1, 2600);
    },
    rallyHit: () => {
      tone(1174, 0.09, 'sine', 0.06, 0, 180);
      hiss(0.1, 0.055, 0, 3600);
    },
    rallyEnd: () => arpeggio([1046, 880, 784, 659], 0.2, 0.07, 'triangle', 0.06),
    spot: () => tone(330, 0.18, 'square', 0.06, 0, 90),
    corner: () => arpeggio([220, 196], 0.2, 0.075, 'square', 0.08),
    heartbeat: () => tone(110, 0.12, 'sine', 0.06, 0, -20),
    guard: () => arpeggio([880, 1174], 0.16, 0.07, 'triangle', 0.04),
    hit: () => {
      hiss(0.3, 0.13, 0, 900);
      tone(160, 0.24, 'sawtooth', 0.08, 0, -80);
    },
    stage: () => arpeggio([392, 494, 587], 0.24, 0.07, 'triangle', 0.08),
    escape: () => arpeggio([523, 659, 784, 1046, 1318], 0.3, 0.09, 'triangle', 0.09),
    caught: () => arpeggio([392, 294, 220], 0.26, 0.08, 'sawtooth', 0.1),
    meter: () => arpeggio([1046, 1318], 0.1, 0.045, 'sine', 0.03)
  };

  return {
    wake() {
      boot();
      if (audio && audio.state === 'suspended') audio.resume().catch(() => {});
    },
    cue(name) {
      if (!enabled || !cues[name]) return;
      boot();
      if (audio) cues[name]();
    },
    update(run) {
      if (!enabled || !audio || run.screen !== 'play') {
        nextPulse = 0;
        return;
      }
      const wall = performance.now() / 1000;
      if (!nextPulse) nextPulse = wall;
      const interval = Math.max(0.14, 0.235 - run.sceneIndex * 0.016 - Math.min(1, run.spotted) * 0.032);
      let safety = 0;
      while (wall >= nextPulse && safety < 4) {
        const melody = MELODY[(pulse * 3 + run.sceneIndex) % MELODY.length];
        tone(melody, 0.13, run.sceneIndex === 2 ? 'square' : 'triangle', 0.026);
        if (pulse % 4 === 0) tone(BASS_NOTES[Math.floor(pulse / 4) % BASS_NOTES.length], 0.3, 'sine', 0.035);
        if (pulse % 2 === 0) hiss(0.045, 0.018, 0, 5200);
        const celebratory = run.frenzy.active > 0 || run.cackle.active > 0 || run.glide.active > 0 ||
          run.fan.active > 0 || run.volley.active > 0 || run.feast.active > 0 || run.rally.active > 0;
        if (celebratory) tone(melody * 2, 0.08, 'square', 0.014, 0.06);
        pulse += 1;
        nextPulse += interval;
        safety += 1;
      }
    },
    toggle() {
      enabled = !enabled;
      boot();
      if (master) master.gain.value = enabled ? 0.17 : 0;
      return enabled;
    },
    isOn() {
      return enabled;
    }
  };
}
