// Sound for Kook: device TTS with a quiet WebAudio fallback, all gated by mute.
import { getLang } from './i18n';

let ac: AudioContext | null = null;

export function ensureAudio() {
  try {
    const AudioCtor = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtor) return;
    if (!ac) ac = new AudioCtor();
    if (ac.state === 'suspended') void ac.resume();
  } catch { /* audio is an enhancement, never a blocker */ }
}

function blip(i: number) {
  if (!ac || ac.state !== 'running') return;
  const o = ac.createOscillator();
  const g = ac.createGain();
  const now = ac.currentTime;
  o.type = 'triangle';
  o.frequency.setValueAtTime(420 + ((i * 97) % 260), now);
  o.frequency.exponentialRampToValueAtTime(330 + ((i * 53) % 300), now + 0.07);
  g.gain.setValueAtTime(0.07, now);
  g.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
  o.connect(g).connect(ac.destination);
  o.start(now);
  o.stop(now + 0.09);
}

let voices: SpeechSynthesisVoice[] = [];
function loadVoices() {
  try { voices = speechSynthesis.getVoices(); } catch { voices = []; }
}
if (typeof speechSynthesis !== 'undefined') {
  loadVoices();
  speechSynthesis.onvoiceschanged = loadVoices;
}

// Returns true when a spoken voice was used.
export function speak(text: string, muted: boolean): boolean {
  if (muted || typeof speechSynthesis === 'undefined') return false;
  const lang = getLang();
  const v = voices.find((voice) => voice.lang.toLowerCase().startsWith(lang)) || null;
  if (!v) return false;
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.voice = v;
    u.lang = lang === 'fa' ? 'fa-IR' : 'en-US';
    u.pitch = 1.4;
    u.rate = 1.05;
    speechSynthesis.speak(u);
    return true;
  } catch { return false; }
}

// Kept as a small per-character hook for the typewriter; speech is started once by Hero.
export function talk(i: number, muted: boolean, _text: string): boolean {
  if (!muted && i % 3 === 0) blip(i);
  return false;
}
