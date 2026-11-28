const SCALE = [220, 261.63, 293.66, 329.63, 392, 440, 523.25, 587.33, 659.25];

export function makeSoundscape() {
  let audio = null;
  let output = null;
  let audible = true;
  let lastBeat = -1;

  function wake() {
    if (audio || typeof window === 'undefined') return Boolean(audio);
    const Engine = window.AudioContext || window.webkitAudioContext;
    if (!Engine) return false;
    try {
      audio = new Engine();
      output = audio.createGain();
      output.gain.value = audible ? 0.21 : 0;
      output.connect(audio.destination);
      if (audio.state === 'suspended') audio.resume().catch(() => {});
    } catch {
      audio = null;
      output = null;
    }
    return Boolean(audio);
  }

  function note(frequency, span, wave, level, finish) {
    if (!audio || !output || !audible) return;
    const now = audio.currentTime;
    const oscillator = audio.createOscillator();
    const envelope = audio.createGain();
    oscillator.type = wave || 'triangle';
    oscillator.frequency.setValueAtTime(frequency, now);
    if (finish) oscillator.frequency.exponentialRampToValueAtTime(Math.max(45, finish), now + span);
    envelope.gain.setValueAtTime(0.0001, now);
    envelope.gain.exponentialRampToValueAtTime(Math.max(0.001, level), now + 0.014);
    envelope.gain.exponentialRampToValueAtTime(0.0001, now + span);
    oscillator.connect(envelope);
    envelope.connect(output);
    oscillator.start(now);
    oscillator.stop(now + span + 0.02);
  }

  function hiss(span, level, cutoff) {
    if (!audio || !output || !audible) return;
    const now = audio.currentTime;
    const frames = Math.max(1, Math.floor(audio.sampleRate * span));
    const buffer = audio.createBuffer(1, frames, audio.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < frames; i += 1) samples[i] = (Math.random() * 2 - 1) * (1 - i / frames);
    const source = audio.createBufferSource();
    const filter = audio.createBiquadFilter();
    const envelope = audio.createGain();
    filter.type = 'lowpass';
    filter.frequency.value = cutoff || 2100;
    envelope.gain.setValueAtTime(Math.max(0.001, level), now);
    envelope.gain.exponentialRampToValueAtTime(0.0001, now + span);
    source.buffer = buffer;
    source.connect(filter);
    filter.connect(envelope);
    envelope.connect(output);
    source.start(now);
    source.stop(now + span);
  }

  function chord(notes, gap, span, wave, level, slide) {
    notes.forEach((frequency, index) => {
      window.setTimeout(() => note(frequency, span, wave, level, slide ? frequency * slide : 0), index * gap);
    });
  }

  const basic = {
    start() { chord([330, 494, 659], 80, 0.22, 'triangle', 0.17, 1.2); },
    corn() { note(720, 0.09, 'sine', 0.17, 1040); },
    golden() { chord([784, 1175], 70, 0.19, 'triangle', 0.19, 1.3); },
    shield() { note(392, 0.2, 'sine', 0.2, 610); },
    cider() { note(494, 0.16, 'sine', 0.18, 760); },
    pepper() { hiss(0.16, 0.16, 2700); note(230, 0.2, 'sawtooth', 0.12, 360); },
    hide() { note(210, 0.18, 'sine', 0.16, 150); },
    dash() { hiss(0.12, 0.14, 3400); note(620, 0.1, 'triangle', 0.12, 910); },
    lure() { chord([540, 400], 75, 0.13, 'square', 0.1, 0.72); },
    hit() { hiss(0.3, 0.3, 950); note(180, 0.28, 'sawtooth', 0.17, 72); },
    smash() { hiss(0.17, 0.2, 2800); note(340, 0.12, 'square', 0.11, 170); },
    near() { note(900, 0.08, 'sine', 0.1, 1220); },
    stage() { chord([294, 440, 587], 95, 0.25, 'triangle', 0.15, 1.25); },
    win() { chord([392, 494, 587, 784, 988], 125, 0.32, 'triangle', 0.18, 1.15); },
    lose() { chord([392, 330, 262, 196], 145, 0.28, 'sawtooth', 0.12, 0.72); },
    halo() { chord([880, 660, 494, 330], 115, 0.42, 'sine', 0.19, 0.55); hiss(0.38, 0.09, 1400); }
  };

  const powerNotes = {
    frenzy: [330, 440, 554, 659],
    soar: [392, 523, 659, 880],
    cackle: [660, 494, 784, 523],
    spin: [294, 392, 494, 587],
    glide: [349, 466, 587, 698],
    fan: [440, 554, 659, 880],
    volley: [587, 494, 659, 784],
    feast: [262, 330, 392, 523],
    rally: [220, 330, 440, 660],
    gust: [392, 587, 784, 988]
  };

  for (const name of Object.keys(powerNotes)) {
    basic[name] = () => {
      chord(powerNotes[name], 68, 0.19, 'triangle', 0.15, 1.22);
      if (name === 'gust' || name === 'cackle' || name === 'spin') hiss(0.22, 0.1, 3100);
    };
  }

  return {
    wake,
    cue(name) {
      if (!audible) return;
      wake();
      const play = basic[name];
      if (play) play();
    },
    toggle() {
      audible = !audible;
      if (output) output.gain.value = audible ? 0.21 : 0;
      return audible;
    },
    isOn() {
      return audible;
    },
    update(run) {
      if (!audio || !audible || run.mode !== 'play') return;
      const beat = Math.floor(run.elapsed * 2.15);
      if (beat === lastBeat) return;
      lastBeat = beat;
      const noteValue = SCALE[(beat * 3 + run.actIndex) % SCALE.length];
      note(noteValue, 0.17, 'triangle', 0.042, noteValue);
      if (beat % 4 === 0) note(noteValue / 2, 0.34, 'sine', 0.038, noteValue / 2);
    }
  };
}
