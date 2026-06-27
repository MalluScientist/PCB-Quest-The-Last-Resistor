import { loadSave, setMuted } from "../game/saveSystem";

export type MusicTheme = "menu" | "level" | "danger" | "boss" | "victory";

interface MelodyStep {
  note: number;
  bass: number;
}

const THEMES: Record<MusicTheme, MelodyStep[]> = {
  menu: [
    { note: 523.25, bass: 130.81 },
    { note: 659.25, bass: 130.81 },
    { note: 783.99, bass: 196.0 },
    { note: 659.25, bass: 196.0 },
    { note: 587.33, bass: 146.83 },
    { note: 698.46, bass: 146.83 },
    { note: 880.0, bass: 220.0 },
    { note: 698.46, bass: 220.0 },
  ],
  level: [
    { note: 659.25, bass: 164.81 },
    { note: 783.99, bass: 164.81 },
    { note: 987.77, bass: 246.94 },
    { note: 783.99, bass: 246.94 },
    { note: 739.99, bass: 185.0 },
    { note: 880.0, bass: 185.0 },
    { note: 1046.5, bass: 261.63 },
    { note: 880.0, bass: 261.63 },
  ],
  danger: [
    { note: 622.25, bass: 155.56 },
    { note: 659.25, bass: 155.56 },
    { note: 739.99, bass: 185.0 },
    { note: 830.61, bass: 185.0 },
    { note: 783.99, bass: 196.0 },
    { note: 739.99, bass: 196.0 },
    { note: 698.46, bass: 174.61 },
    { note: 659.25, bass: 174.61 },
  ],
  boss: [
    { note: 440.0, bass: 110.0 },
    { note: 523.25, bass: 110.0 },
    { note: 622.25, bass: 155.56 },
    { note: 587.33, bass: 155.56 },
    { note: 554.37, bass: 138.59 },
    { note: 659.25, bass: 138.59 },
    { note: 739.99, bass: 185.0 },
    { note: 830.61, bass: 185.0 },
  ],
  victory: [
    { note: 659.25, bass: 164.81 },
    { note: 783.99, bass: 196.0 },
    { note: 987.77, bass: 246.94 },
    { note: 1318.51, bass: 329.63 },
  ],
};

export class AudioSystem {
  private static current?: AudioSystem;
  private static muted = loadSave().muted;
  private static context?: AudioContext;
  private static masterGain?: GainNode;
  private static musicTimer?: number;
  private static theme?: MusicTheme;
  private static stepIndex = 0;

  constructor() {
    AudioSystem.current = this;
  }

  isMuted(): boolean {
    return AudioSystem.muted;
  }

  toggleMute(): boolean {
    AudioSystem.muted = !AudioSystem.muted;
    setMuted(AudioSystem.muted);
    this.ensureContext();
    if (AudioSystem.masterGain) {
      AudioSystem.masterGain.gain.value = AudioSystem.muted ? 0 : 1;
    }
    return AudioSystem.muted;
  }

  playTone(frequency: number, durationMs = 90): void {
    this.playBlip(frequency, durationMs, "square", 0.04);
  }

  playCollect(): void {
    this.playBlip(880, 60, "square", 0.035);
    window.setTimeout(() => this.playBlip(1174.66, 70, "square", 0.03), 65);
  }

  playJump(): void {
    this.playBlip(440, 65, "triangle", 0.035);
  }

  playDamage(): void {
    this.playBlip(155.56, 120, "sawtooth", 0.045);
  }

  playGateSuccess(): void {
    [523.25, 659.25, 783.99, 1046.5].forEach((note, index) => {
      window.setTimeout(() => this.playBlip(note, 95, "square", 0.035), index * 70);
    });
  }

  playGateFailure(): void {
    [220, 185, 146.83].forEach((note, index) => {
      window.setTimeout(() => this.playBlip(note, 110, "sawtooth", 0.04), index * 85);
    });
  }

  startMusic(theme: MusicTheme): void {
    if (AudioSystem.theme === theme && AudioSystem.musicTimer !== undefined) {
      return;
    }

    this.stopMusic();
    AudioSystem.theme = theme;
    AudioSystem.stepIndex = 0;
    this.ensureContext();
    if (!AudioSystem.context) {
      return;
    }

    const tick = () => {
      if (!AudioSystem.theme) {
        return;
      }
      this.playMusicStep(AudioSystem.theme);
      const tempo = AudioSystem.theme === "boss" || AudioSystem.theme === "danger" ? 190 : 230;
      AudioSystem.musicTimer = window.setTimeout(tick, tempo);
    };
    tick();
  }

  stopMusic(): void {
    if (AudioSystem.musicTimer !== undefined) {
      window.clearTimeout(AudioSystem.musicTimer);
    }
    AudioSystem.musicTimer = undefined;
    AudioSystem.theme = undefined;
  }

  setDangerMode(enabled: boolean): void {
    if (enabled && AudioSystem.theme === "level") {
      this.startMusic("danger");
    }
    if (!enabled && AudioSystem.theme === "danger") {
      this.startMusic("level");
    }
  }

  static stopCurrentMusic(): void {
    AudioSystem.current?.stopMusic();
  }

  private playMusicStep(theme: MusicTheme): void {
    const sequence = THEMES[theme];
    const step = sequence[AudioSystem.stepIndex % sequence.length];
    const beat = AudioSystem.stepIndex % 4;
    this.playBlip(step.note, theme === "victory" ? 180 : 110, "square", theme === "boss" ? 0.035 : 0.026);
    if (beat === 0 || theme === "boss") {
      this.playBlip(step.bass, 150, "triangle", 0.025);
    }
    if (beat === 2) {
      this.playNoise(38, 0.018);
    }
    AudioSystem.stepIndex += 1;
    if (theme === "victory" && AudioSystem.stepIndex >= sequence.length) {
      this.stopMusic();
    }
  }

  private playBlip(frequency: number, durationMs: number, type: OscillatorType, volume: number): void {
    if (AudioSystem.muted) {
      return;
    }
    this.ensureContext();
    if (!AudioSystem.context || !AudioSystem.masterGain) {
      return;
    }

    const oscillator = AudioSystem.context.createOscillator();
    const gain = AudioSystem.context.createGain();
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(volume, AudioSystem.context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, AudioSystem.context.currentTime + durationMs / 1000);
    oscillator.connect(gain);
    gain.connect(AudioSystem.masterGain);
    oscillator.start();
    oscillator.stop(AudioSystem.context.currentTime + durationMs / 1000);
  }

  private playNoise(durationMs: number, volume: number): void {
    if (AudioSystem.muted) {
      return;
    }
    this.ensureContext();
    if (!AudioSystem.context || !AudioSystem.masterGain) {
      return;
    }
    const buffer = AudioSystem.context.createBuffer(
      1,
      AudioSystem.context.sampleRate * (durationMs / 1000),
      AudioSystem.context.sampleRate,
    );
    const channel = buffer.getChannelData(0);
    for (let index = 0; index < channel.length; index += 1) {
      channel[index] = (Math.random() * 2 - 1) * 0.45;
    }
    const source = AudioSystem.context.createBufferSource();
    const gain = AudioSystem.context.createGain();
    gain.gain.value = volume;
    source.buffer = buffer;
    source.connect(gain);
    gain.connect(AudioSystem.masterGain);
    source.start();
  }

  private ensureContext(): void {
    if (typeof AudioContext === "undefined") {
      return;
    }
    AudioSystem.context ??= new AudioContext();
    if (AudioSystem.context.state === "suspended") {
      void AudioSystem.context.resume();
    }
    if (!AudioSystem.masterGain) {
      AudioSystem.masterGain = AudioSystem.context.createGain();
      AudioSystem.masterGain.connect(AudioSystem.context.destination);
    }
    AudioSystem.masterGain.gain.value = AudioSystem.muted ? 0 : 1;
  }
}
