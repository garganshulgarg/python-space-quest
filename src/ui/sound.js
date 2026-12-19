// Little synthesized sounds and a read-aloud voice. No audio files needed.
import { getState } from '../store.js';

let audio = null;
const TUNES = {
  tap: [[520, 0.05]],
  move: [[300, 0.07], [380, 0.07]],
  turn: [[440, 0.08]],
  gem: [[880, 0.08], [1320, 0.16]],
  bonk: [[140, 0.2], [90, 0.25]],
  oops: [[330, 0.14], [247, 0.22]],
  win: [[523, 0.12], [659, 0.12], [784, 0.12], [1047, 0.35]],
  led: [[660, 0.06]],
};

export function play(name) {
  if (getState().muted) return;
  try {
    audio ??= new AudioContext();
    audio.resume();
    let at = audio.currentTime;
    for (const [frequency, length] of TUNES[name] ?? []) {
      const tone = audio.createOscillator();
      const volume = audio.createGain();
      tone.type = name === 'bonk' ? 'sawtooth' : 'triangle';
      tone.frequency.value = frequency;
      volume.gain.setValueAtTime(0.12, at);
      volume.gain.exponentialRampToValueAtTime(0.001, at + length);
      tone.connect(volume).connect(audio.destination);
      tone.start(at);
      tone.stop(at + length);
      at += length * 0.8;
    }
  } catch {
    // No sound on this device; the game works without it.
  }
}

export function speak(text) {
  if (!('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  if (getState().muted) return;
  const words = new SpeechSynthesisUtterance(text);
  words.rate = 0.92;
  words.pitch = 1.15;
  speechSynthesis.speak(words);
}

export const hushVoice = () => window.speechSynthesis?.cancel();
