const TUNES = Object.freeze([
  Object.freeze({ lead: [523, 659, 784, 659, 587, 494, 440, 494, 523, 659, 880, 784, 659, 587, 523, 392], bass: [131, 147, 165, 147], beat: 235 }),
  Object.freeze({ lead: [440, 523, 587, 523, 392, 440, 494, 440, 587, 659, 784, 659, 523, 494, 440, 392], bass: [110, 131, 147, 131], beat: 215 }),
  Object.freeze({ lead: [392, 466, 523, 466, 349, 392, 440, 392, 523, 587, 698, 587, 466, 440, 392, 311], bass: [98, 110, 131, 110], beat: 195 })
]);

export function createSoundscape() {
  let context = null;
  let bus = null;
  let timer = 0;
  let step = 0;
  let mood = 0;
  let beat = TUNES[0].beat;
  let live = true;

  function wake() {
    if (!context) {
      const Engine = window.AudioContext || window.webkitAudioContext;
      if (!Engine) return null;
      try {
        context = new Engine();
        bus = context.createGain();
        bus.gain.value = live ? 0.2 : 0;
        bus.connect(context.destination);
      } catch {
        context = null;
        return null;
      }
    }
    if (context.state === 'suspended') context.resume();
    return context;
  }

  function voice(frequency, duration, shape, volume, glide, delay) {
    if (!live) return;
    const engine = wake();
    if (!engine || !bus) return;
    const at = engine.currentTime + (delay || 0);
    const oscillator = engine.createOscillator();
    const envelope = engine.createGain();
    oscillator.type = shape || 'triangle';
    oscillator.frequency.setValueAtTime(frequency, at);
    if (glide) oscillator.frequency.exponentialRampToValueAtTime(glide, at + duration);
    envelope.gain.setValueAtTime(0.0001, at);
    envelope.gain.exponentialRampToValueAtTime(volume, at + 0.012);
    envelope.gain.exponentialRampToValueAtTime(0.0001, at + duration);
    oscillator.connect(envelope);
    envelope.connect(bus);
    oscillator.start(at);
    oscillator.stop(at + duration + 0.02);
  }

  function hiss(duration, volume, cutoff, delay) {
    if (!live) return;
    const engine = wake();
    if (!engine || !bus) return;
    const frames = Math.max(1, Math.floor(engine.sampleRate * duration));
    const buffer = engine.createBuffer(1, frames, engine.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let index = 0; index < frames; index += 1) {
      samples[index] = (Math.random() * 2 - 1) * (1 - index / frames);
    }
    const source = engine.createBufferSource();
    source.buffer = buffer;
    const filter = engine.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = cutoff;
    filter.Q.value = 0.8;
    const envelope = engine.createGain();
    const at = engine.currentTime + (delay || 0);
    envelope.gain.setValueAtTime(volume, at);
    envelope.gain.exponentialRampToValueAtTime(0.0001, at + duration);
    source.connect(filter);
    filter.connect(envelope);
    envelope.connect(bus);
    source.start(at);
  }

  function arpeggio(notes, duration, shape, volume, gap) {
    notes.forEach((note, index) => voice(note, duration, shape, volume, null, index * (gap || 0.07)));
  }

  const CUES = Object.freeze({
    start: () => arpeggio([392, 523, 659], 0.18, 'triangle', 0.1, 0.09),
    button: () => voice(540, 0.07, 'square', 0.08, 720),
    veil: () => { hiss(0.16, 0.08, 480); voice(160, 0.16, 'triangle', 0.09, 100); },
    burst: () => { hiss(0.15, 0.07, 1900); voice(420, 0.14, 'triangle', 0.08, 820); },
    lure: () => { voice(720, 0.09, 'square', 0.08, 460); voice(480, 0.13, 'triangle', 0.08, 260, 0.08); hiss(0.12, 0.05, 1300, 0.05); },
    lureSeen: () => { voice(330, 0.13, 'sawtooth', 0.08, 440); voice(392, 0.15, 'sawtooth', 0.07, 330, 0.12); },
    guard: () => { arpeggio([523, 784, 1047], 0.2, 'sine', 0.09, 0.06); voice(131, 0.32, 'triangle', 0.07, 196); },
    guardBreak: () => { hiss(0.24, 0.13, 1500); voice(880, 0.2, 'triangle', 0.1, 220); voice(220, 0.3, 'sawtooth', 0.09, 90, 0.04); },
    collect: () => { voice(880, 0.09, 'sine', 0.12, 1180); voice(1320, 0.12, 'sine', 0.08, 1560, 0.07); },
    golden: () => arpeggio([784, 988, 1175, 1568], 0.22, 'sine', 0.1, 0.07),
    near: () => voice(700, 0.07, 'sine', 0.06, 980),
    chainUp: () => { voice(659, 0.08, 'triangle', 0.07, 880); voice(988, 0.12, 'sine', 0.08, 1319, 0.06); },
    chainBreak: () => { voice(330, 0.18, 'triangle', 0.08, 165); hiss(0.12, 0.05, 600); },
    meter: () => arpeggio([659, 880, 1175], 0.14, 'sine', 0.09, 0.05),
    frenzy: () => { arpeggio([392, 523, 659, 784, 1047], 0.26, 'sawtooth', 0.08, 0.05); hiss(0.42, 0.09, 2400); },
    spot: () => { voice(880, 0.12, 'square', 0.11); voice(660, 0.16, 'square', 0.11, null, 0.13); },
    corner: () => { voice(300, 0.16, 'sawtooth', 0.09, 460); voice(240, 0.2, 'sawtooth', 0.08, 180, 0.12); },
    heartbeat: () => { voice(72, 0.11, 'sine', 0.11, 48); voice(64, 0.09, 'sine', 0.07, 44, 0.16); },
    hit: () => { voice(190, 0.24, 'sawtooth', 0.16, 65); hiss(0.18, 0.14, 420); },
    knife: () => { hiss(0.2, 0.1, 2600); voice(1200, 0.14, 'triangle', 0.05, 420); },
    pan: () => { voice(1450, 0.2, 'triangle', 0.09, 760); voice(740, 0.14, 'square', 0.05, 520, 0.03); },
    roller: () => { voice(110, 0.28, 'sawtooth', 0.09, 70); hiss(0.22, 0.08, 700); },
    oven: () => { voice(90, 0.42, 'sawtooth', 0.11, 55); hiss(0.35, 0.08, 320); },
    steam: () => { hiss(0.5, 0.09, 3000); voice(180, 0.4, 'sine', 0.06, 90); },
    stage: () => arpeggio([392, 523, 659], 0.22, 'triangle', 0.11, 0.14),
    escape: () => { arpeggio([523, 659, 784, 1047], 0.34, 'triangle', 0.12, 0.14); voice(1568, 0.5, 'sine', 0.09, null, 0.56); },
    caught: () => { voice(330, 0.24, 'sawtooth', 0.14, 250); voice(247, 0.28, 'sawtooth', 0.14, 180, 0.2); voice(165, 0.48, 'triangle', 0.14, 90, 0.43); }
  });

  function cue(name) {
    if (!live) return;
    const act = CUES[name];
    if (act) act();
  }

  function musicStep() {
    if (!context || !live) return;
    const tune = TUNES[mood];
    const note = tune.lead[step % tune.lead.length];
    voice(note, 0.2, 'triangle', 0.048, note * 1.01);
    if (step % 4 === 0) {
      voice(tune.bass[Math.floor(step / 4) % tune.bass.length], 0.38, 'sine', 0.065);
      hiss(0.06, 0.016, 5200);
    }
    if (step % 2 === 1) hiss(0.035, 0.01, 7200);
    step += 1;
  }

  function setMood(stageIndex, danger) {
    const next = Math.max(0, Math.min(TUNES.length - 1, stageIndex));
    const pace = TUNES[next].beat - (danger > 0.62 ? 34 : 0);
    if (next === mood && pace === beat) return;
    mood = next;
    beat = pace;
    if (timer) {
      window.clearInterval(timer);
      timer = window.setInterval(musicStep, beat);
    }
  }

  function begin() {
    wake();
    if (!context || timer) return;
    timer = window.setInterval(musicStep, beat);
  }

  function stop() {
    if (!timer) return;
    window.clearInterval(timer);
    timer = 0;
  }

  function toggle() {
    live = !live;
    if (bus) bus.gain.value = live ? 0.2 : 0;
    return live;
  }

  return { wake, cue, begin, stop, setMood, toggle, isOn: () => live };
}
