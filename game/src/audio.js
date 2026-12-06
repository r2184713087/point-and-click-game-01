// audio.js — the game's whole soundtrack in one tiny module: short WebAudio tones,
// no audio files, nothing fetched. The context is created on the first user gesture,
// so the page stays silent until the player clicks, as browsers require.

let audioCtx = null;

function ctx() {
  if (audioCtx) return audioCtx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    audioCtx = AC ? new AC() : null;
  } catch {
    audioCtx = null;
  }
  return audioCtx;
}

function tone(freq, at, dur, type = 'sine', vol = 0.08) {
  const ac = ctx();
  if (!ac) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(vol, ac.currentTime + at);
  gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + at + dur);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(ac.currentTime + at);
  osc.stop(ac.currentTime + at + dur + 0.02);
}

/** Play the named cue: a soft click, a pickup chime, a success arpeggio, a low
 *  refusal, a footstep, or the win fanfare. Unknown names stay silent. */
export function playSound(name) {
  if (name === 'select' || name === 'walk') {
    tone(660, 0, 0.07, 'triangle', 0.04);
  } else if (name === 'pickup') {
    tone(880, 0, 0.12, 'sine', 0.08);
    tone(1318, 0.08, 0.16, 'sine', 0.07);
  } else if (name === 'success') {
    tone(523, 0, 0.12, 'sine', 0.08);
    tone(659, 0.1, 0.12, 'sine', 0.08);
    tone(784, 0.2, 0.2, 'sine', 0.08);
  } else if (name === 'talk') {
    tone(440, 0, 0.1, 'sine', 0.05);
    tone(554, 0.09, 0.12, 'sine', 0.05);
  } else if (name === 'error') {
    tone(180, 0, 0.18, 'sawtooth', 0.04);
  } else if (name === 'begin') {
    tone(392, 0, 0.14, 'sine', 0.07);
    tone(523, 0.12, 0.18, 'sine', 0.07);
  } else if (name === 'win') {
    [523, 659, 784, 1046].forEach((freq, i) => tone(freq, i * 0.14, 0.3, 'sine', 0.09));
  }
}
