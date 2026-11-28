const SCORES = Object.freeze([
  Object.freeze({ lead: [523, 659, 784, 659, 587, 494, 440, 494, 523, 659, 880, 784, 659, 587, 523, 392], bass: [131, 147, 165, 147], beat: 232 }),
  Object.freeze({ lead: [440, 523, 587, 523, 392, 440, 494, 440, 587, 659, 784, 659, 523, 494, 440, 392], bass: [110, 131, 147, 131], beat: 212 }),
  Object.freeze({ lead: [392, 466, 523, 466, 349, 392, 440, 392, 523, 587, 698, 587, 466, 440, 392, 311], bass: [98, 110, 131, 110], beat: 192 })
]);

export function createSoundscape() {
  let engine = null;
  let bus = null;
  let timer = 0;
  let step = 0;
  let mood = 0;
  let beat = SCORES[0].beat;
  let enabled = true;

  function wake() {
    if (!engine) {
      const Engine = window.AudioContext || window.webkitAudioContext;
      if (!Engine) return null;
      try {
        engine = new Engine();
        bus = engine.createGain();
        bus.gain.value = enabled ? 0.2 : 0;
        bus.connect(engine.destination);
      } catch {
        engine = null;
        return null;
      }
    }
    if (engine.state === 'suspended') engine.resume();
    return engine;
  }

  function note(frequency, duration, shape, volume, glide, delay) {
    if (!enabled) return;
    const audio = wake();
    if (!audio || !bus) return;
    const at = audio.currentTime + (delay || 0);
    const oscillator = audio.createOscillator();
    const envelope = audio.createGain();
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

  function noise(duration, volume, cutoff, delay) {
    if (!enabled) return;
    const audio = wake();
    if (!audio || !bus) return;
    const frames = Math.max(1, Math.floor(audio.sampleRate * duration));
    const buffer = audio.createBuffer(1, frames, audio.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let index = 0; index < frames; index += 1) {
      samples[index] = (Math.random() * 2 - 1) * (1 - index / frames);
    }
    const source = audio.createBufferSource();
    source.buffer = buffer;
    const filter = audio.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = cutoff;
    filter.Q.value = 0.8;
    const envelope = audio.createGain();
    const at = audio.currentTime + (delay || 0);
    envelope.gain.setValueAtTime(volume, at);
    envelope.gain.exponentialRampToValueAtTime(0.0001, at + duration);
    source.connect(filter);
    filter.connect(envelope);
    envelope.connect(bus);
    source.start(at);
  }

  function arpeggio(notes, duration, shape, volume, gap) {
    notes.forEach((frequency, index) => note(frequency, duration, shape, volume, null, index * (gap || 0.07)));
  }

  const CUES = Object.freeze({
    start: () => arpeggio([392, 523, 659, 784], 0.18, 'triangle', 0.1, 0.08),
    button: () => note(540, 0.07, 'square', 0.08, 720),
    veil: () => { noise(0.16, 0.08, 480); note(160, 0.16, 'triangle', 0.09, 100); },
    burst: () => { noise(0.15, 0.07, 1900); note(420, 0.14, 'triangle', 0.08, 820); },
    lure: () => { note(720, 0.09, 'square', 0.08, 460); note(480, 0.13, 'triangle', 0.08, 260, 0.08); noise(0.12, 0.05, 1300, 0.05); },
    lureSeen: () => { note(330, 0.13, 'sawtooth', 0.08, 440); note(392, 0.15, 'sawtooth', 0.07, 330, 0.12); },
    guard: () => { arpeggio([523, 784, 1047], 0.2, 'sine', 0.09, 0.06); note(131, 0.32, 'triangle', 0.07, 196); },
    guardBreak: () => { noise(0.24, 0.13, 1500); note(880, 0.2, 'triangle', 0.1, 220); note(220, 0.3, 'sawtooth', 0.09, 90, 0.04); },
    collect: () => { note(880, 0.09, 'sine', 0.12, 1180); note(1320, 0.12, 'sine', 0.08, 1560, 0.07); },
    golden: () => arpeggio([784, 988, 1175, 1568], 0.22, 'sine', 0.1, 0.07),
    flask: () => { arpeggio([659, 830, 988, 1245], 0.2, 'sine', 0.09, 0.06); noise(0.28, 0.05, 2600, 0.05); },
    soar: () => { arpeggio([523, 659, 784, 988, 1175], 0.26, 'sine', 0.09, 0.05); noise(0.5, 0.09, 3100); },
    soarReady: () => arpeggio([784, 988, 1175], 0.16, 'sine', 0.08, 0.05),
    near: () => note(700, 0.07, 'sine', 0.06, 980),
    chainUp: () => { note(659, 0.08, 'triangle', 0.07, 880); note(988, 0.12, 'sine', 0.08, 1319, 0.06); },
    chainBreak: () => { note(330, 0.18, 'triangle', 0.08, 165); noise(0.12, 0.05, 600); },
    meter: () => arpeggio([659, 880, 1175], 0.14, 'sine', 0.09, 0.05),
    frenzy: () => { arpeggio([392, 523, 659, 784, 1047], 0.26, 'sawtooth', 0.08, 0.05); noise(0.42, 0.09, 2400); },
    spot: () => { note(880, 0.12, 'square', 0.11); note(660, 0.16, 'square', 0.11, null, 0.13); },
    corner: () => { note(300, 0.16, 'sawtooth', 0.09, 460); note(240, 0.2, 'sawtooth', 0.08, 180, 0.12); },
    heartbeat: () => { note(72, 0.11, 'sine', 0.11, 48); note(64, 0.09, 'sine', 0.07, 44, 0.16); },
    hit: () => { note(190, 0.24, 'sawtooth', 0.16, 65); noise(0.18, 0.14, 420); },
    knife: () => { noise(0.2, 0.1, 2600); note(1200, 0.14, 'triangle', 0.05, 420); },
    pan: () => { note(1450, 0.2, 'triangle', 0.09, 760); note(740, 0.14, 'square', 0.05, 520, 0.03); },
    roller: () => { note(110, 0.28, 'sawtooth', 0.09, 70); noise(0.22, 0.08, 700); },
    oven: () => { note(90, 0.42, 'sawtooth', 0.11, 55); noise(0.35, 0.08, 320); },
    steam: () => { noise(0.5, 0.09, 3000); note(180, 0.4, 'sine', 0.06, 90); },
    stage: () => arpeggio([392, 523, 659], 0.22, 'triangle', 0.11, 0.14),
    escape: () => { arpeggio([523, 659, 784, 1047], 0.34, 'triangle', 0.12, 0.14); note(1568, 0.5, 'sine', 0.09, null, 0.56); },
    caught: () => { note(330, 0.24, 'sawtooth', 0.14, 250); note(247, 0.28, 'sawtooth', 0.14, 180, 0.2); note(165, 0.48, 'triangle', 0.14, 90, 0.43); }
  });

  function cue(name) {
    if (!enabled) return;
    const act = CUES[name];
    if (act) act();
  }

  function musicStep() {
    if (!engine || !enabled) return;
    const score = SCORES[mood];
    const melody = score.lead[step % score.lead.length];
    note(melody, 0.2, 'triangle', 0.046, melody * 1.01);
    if (step % 4 === 0) {
      note(score.bass[Math.floor(step / 4) % score.bass.length], 0.38, 'sine', 0.064);
      noise(0.06, 0.016, 5200);
    }
    if (step % 2 === 1) noise(0.035, 0.01, 7200);
    if (step % 8 === 6) note(melody * 1.5, 0.12, 'sine', 0.024, null, 0.06);
    step += 1;
  }

  function setMood(stageIndex, danger) {
    const next = Math.max(0, Math.min(SCORES.length - 1, stageIndex));
    const pace = SCORES[next].beat - (danger > 0.62 ? 34 : 0);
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
    if (!engine || timer) return;
    timer = window.setInterval(musicStep, beat);
  }

  function stop() {
    if (!timer) return;
    window.clearInterval(timer);
    timer = 0;
  }

  function toggle() {
    enabled = !enabled;
    if (bus) bus.gain.value = enabled ? 0.2 : 0;
    return enabled;
  }

  return { wake, cue, begin, stop, setMood, toggle, isOn: () => enabled };
}
