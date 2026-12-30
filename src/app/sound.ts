/** Short effects, synthesised so that the game ships no audio files. */
export type Effect = 'hit' | 'miss' | 'sunk' | 'won' | 'lost';

let context: AudioContext | undefined;

function tone(audio: AudioContext, from: number, to: number, start: number, length: number) {
  const at = audio.currentTime + start;
  const oscillator = audio.createOscillator();
  const gain = audio.createGain();
  oscillator.frequency.setValueAtTime(from, at);
  oscillator.frequency.exponentialRampToValueAtTime(to, at + length);
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(0.16, at + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  oscillator.connect(gain).connect(audio.destination);
  oscillator.start(at);
  oscillator.stop(at + length);
}

function noise(audio: AudioContext, cutoff: number, length: number, volume: number) {
  const buffer = audio.createBuffer(1, audio.sampleRate * length, audio.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) {
    samples[i] = (Math.random() * 2 - 1) * (1 - i / samples.length) ** 3;
  }
  const source = audio.createBufferSource();
  const filter = audio.createBiquadFilter();
  const gain = audio.createGain();
  source.buffer = buffer;
  filter.type = 'lowpass';
  filter.frequency.value = cutoff;
  gain.gain.value = volume;
  source.connect(filter).connect(gain).connect(audio.destination);
  source.start();
}

const EFFECTS: Record<Effect, (audio: AudioContext) => void> = {
  miss: (audio) => noise(audio, 1400, 0.35, 0.25),
  hit: (audio) => {
    noise(audio, 420, 0.5, 0.9);
    tone(audio, 150, 45, 0, 0.35);
  },
  sunk: (audio) => {
    noise(audio, 300, 1, 1);
    tone(audio, 220, 40, 0, 0.9);
  },
  won: (audio) => [440, 554, 659, 880].forEach((hz, i) => void tone(audio, hz, hz, i * 0.13, 0.4)),
  lost: (audio) =>
    [330, 262, 196].forEach((hz, i) => void tone(audio, hz, hz * 0.97, i * 0.2, 0.5)),
};

export function playEffect(effect: Effect): void {
  try {
    context ??= new AudioContext();
    // Browsers keep audio suspended until the first click.
    if (context.state === 'suspended') void context.resume().catch(() => undefined);
    EFFECTS[effect](context);
  } catch {
    // No audio device or no permission: play on in silence.
  }
}
