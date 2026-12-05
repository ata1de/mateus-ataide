export type Plink = "person" | "fish" | "climber";

/** Where each sound starts and lands, in Hz. The fish is the roundest, the climber the brightest. */
const NOTES: Record<Plink, [number, number]> = {
  person: [420, 760],
  fish: [300, 620],
  climber: [560, 980],
};

let audio: AudioContext | null = null;

/**
 * A soft "poinc": a sine that slides up and dies away in a fifth of a second.
 * Synthesised, so there is no file to load. Call it from a click; browsers
 * keep audio locked until then. Never throws: the sound is a garnish.
 */
export function plink(kind: Plink) {
  try {
    audio ??= new AudioContext();
    if (audio.state === "suspended") void audio.resume();

    const now = audio.currentTime + 0.005;
    // A little detune, so a run of clicks doesn't sound like a machine.
    const detune = 0.95 + Math.random() * 0.1;
    const [from, to] = NOTES[kind];

    const voice = audio.createOscillator();
    const level = audio.createGain();
    voice.type = "sine";
    voice.frequency.setValueAtTime(from * detune, now);
    voice.frequency.exponentialRampToValueAtTime(to * detune, now + 0.07);
    level.gain.setValueAtTime(0.0001, now);
    level.gain.exponentialRampToValueAtTime(0.09, now + 0.012);
    level.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
    voice.connect(level).connect(audio.destination);
    voice.start(now);
    voice.stop(now + 0.24);
  } catch {
    // No Web Audio here: stay quiet.
  }
}
