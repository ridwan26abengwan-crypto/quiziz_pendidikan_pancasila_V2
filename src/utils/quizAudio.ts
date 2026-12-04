/**
 * Web Audio API background music & SFX engine for EDU PANCASILA Quiz.
 * Zero external audio files required — plays immediately inside user gestures
 * and never triggers broken-media network errors.
 */

export type QuizMusicMood = 'ceria' | 'semangat';

export interface QuizMusicTrackOption {
  id: QuizMusicMood;
  label: string;
  tempoBpm: number;
  description: string;
}

export const QUIZ_MUSIC_TRACKS: QuizMusicTrackOption[] = [
  {
    id: 'ceria',
    label: 'Ceria Nusantara',
    tempoBpm: 124,
    description: 'Melodi marimba ceria untuk fokus belajar',
  },
  {
    id: 'semangat',
    label: 'Semangat Juara',
    tempoBpm: 136,
    description: 'Irama cepat penuh energi ala arena kuis',
  },
];

// Frequency table in Hz
const NOTE_FREQ: Record<string, number> = {
  C3: 130.81,
  D3: 146.83,
  E3: 164.81,
  F3: 174.61,
  G3: 196.0,
  A3: 220.0,
  B3: 246.94,
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
  A5: 880.0,
};

interface StepPattern {
  lead: (keyof typeof NOTE_FREQ | null)[];
  bass: (keyof typeof NOTE_FREQ | null)[];
  stepMs: number;
}

const PATTERNS: Record<QuizMusicMood, StepPattern> = {
  ceria: {
    stepMs: 240,
    lead: [
      'C5', 'E5', 'G5', 'E5',
      'A5', 'G5', 'E5', 'D5',
      'C5', 'D5', 'E5', 'G5',
      'E5', 'D5', 'C5', null,
      'F5', 'E5', 'D5', 'C5',
      'G5', 'E5', 'D5', 'E5',
      'C5', 'E5', 'G5', 'A5',
      'G5', 'E5', 'D5', 'C5',
    ],
    bass: [
      'C3', null, 'G3', null,
      'A3', null, 'E3', null,
      'F3', null, 'C3', null,
      'G3', null, 'G3', null,
      'F3', null, 'F3', null,
      'C3', null, 'G3', null,
      'A3', null, 'F3', null,
      'G3', null, 'C3', null,
    ],
  },
  semangat: {
    stepMs: 215,
    lead: [
      'G4', 'B4', 'D5', 'G5',
      'E5', 'D5', 'B4', 'D5',
      'C5', 'E5', 'G5', 'E5',
      'D5', 'B4', 'A4', null,
      'G4', 'A4', 'B4', 'D5',
      'E5', 'G5', 'E5', 'D5',
      'B4', 'D5', 'E5', 'G5',
      'D5', 'B4', 'G4', null,
    ],
    bass: [
      'G3', null, 'D3', null,
      'E3', null, 'B3', null,
      'C3', null, 'G3', null,
      'D3', null, 'D3', null,
      'G3', null, 'D3', null,
      'C3', null, 'G3', null,
      'E3', null, 'C3', null,
      'D3', null, 'G3', null,
    ],
  },
};

class QuizAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private loopTimer: number | null = null;
  private stepIndex = 0;
  private isPlayingMusic = false;
  private muted = false;
  private sfxEnabled = true;
  private mood: QuizMusicMood = 'ceria';

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      try {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.musicGain = this.ctx.createGain();
        this.sfxGain = this.ctx.createGain();

        this.masterGain.gain.value = this.muted ? 0 : 0.8;
        this.musicGain.gain.value = 0.28;
        this.sfxGain.gain.value = this.sfxEnabled ? 0.45 : 0;

        this.musicGain.connect(this.masterGain);
        this.sfxGain.connect(this.masterGain);
        this.masterGain.connect(this.ctx.destination);
      } catch {
        return null;
      }
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => undefined);
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    durationSec: number,
    type: OscillatorType,
    volume: number,
    target: 'music' | 'sfx',
    delaySec = 0
  ) {
    const ctx = this.ensureContext();
    const dest = target === 'music' ? this.musicGain : this.sfxGain;
    if (!ctx || !dest) return;

    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.exponentialRampToValueAtTime(Math.max(0.001, volume), now + 0.015);
    env.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(env);
    env.connect(dest);

    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  }

  private scheduleBeat = () => {
    if (!this.isPlayingMusic) return;
    const pattern = PATTERNS[this.mood];
    const idx = this.stepIndex % pattern.lead.length;
    const leadNote = pattern.lead[idx];
    const bassNote = pattern.bass[idx];

    if (!this.muted) {
      if (leadNote && NOTE_FREQ[leadNote]) {
        // Warm marimba-like triangle + light sine overtone
        this.playTone(NOTE_FREQ[leadNote], 0.19, 'triangle', 0.34, 'music');
        this.playTone(NOTE_FREQ[leadNote] * 2, 0.08, 'sine', 0.08, 'music');
      }
      if (bassNote && NOTE_FREQ[bassNote]) {
        this.playTone(NOTE_FREQ[bassNote], 0.22, 'sine', 0.36, 'music');
      }
      // Subtle Quizizz-like rhythmic pulse on offbeats
      if (idx % 2 === 0) {
        this.playTone(idx % 4 === 0 ? 110 : 185, 0.055, 'triangle', 0.12, 'music');
      }
    }

    this.stepIndex += 1;
  };

  public startMusic(mood: QuizMusicMood = this.mood): boolean {
    this.mood = mood;
    const ctx = this.ensureContext();
    this.stopMusicTimerOnly();
    this.isPlayingMusic = true;
    this.stepIndex = 0;

    if (!ctx) return false;
    this.scheduleBeat();
    const pattern = PATTERNS[this.mood];
    this.loopTimer = window.setInterval(this.scheduleBeat, pattern.stepMs);
    return true;
  }

  public changeMood(mood: QuizMusicMood) {
    this.mood = mood;
    if (this.isPlayingMusic) {
      this.startMusic(mood);
    }
  }

  private stopMusicTimerOnly() {
    if (this.loopTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.loopTimer);
      this.loopTimer = null;
    }
  }

  public stopMusic() {
    this.stopMusicTimerOnly();
    this.isPlayingMusic = false;
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.8, this.ctx.currentTime, 0.03);
    }
  }

  public setSfxEnabled(enabled: boolean) {
    this.sfxEnabled = enabled;
    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setTargetAtTime(enabled ? 0.45 : 0, this.ctx.currentTime, 0.03);
    }
  }

  public getStatus() {
    return {
      isPlaying: this.isPlayingMusic,
      muted: this.muted,
      sfxEnabled: this.sfxEnabled,
      mood: this.mood,
    };
  }

  // Sound Effects
  public playCountdownBeep(isFinalGo = false) {
    if (this.muted || !this.sfxEnabled) return;
    if (isFinalGo) {
      this.playTone(NOTE_FREQ.C5, 0.14, 'triangle', 0.35, 'sfx', 0);
      this.playTone(NOTE_FREQ.E5, 0.14, 'triangle', 0.35, 'sfx', 0.08);
      this.playTone(NOTE_FREQ.G5, 0.25, 'triangle', 0.42, 'sfx', 0.16);
    } else {
      this.playTone(NOTE_FREQ.G4, 0.12, 'sine', 0.3, 'sfx', 0);
    }
  }

  public playSelectOption(optionIndex: number) {
    if (this.muted || !this.sfxEnabled) return;
    const scale = [NOTE_FREQ.C5, NOTE_FREQ.D5, NOTE_FREQ.E5, NOTE_FREQ.G5];
    const pitch = scale[optionIndex % scale.length] || NOTE_FREQ.E5;
    this.playTone(pitch, 0.11, 'triangle', 0.32, 'sfx', 0);
    this.playTone(pitch * 1.25, 0.09, 'sine', 0.18, 'sfx', 0.04);
  }

  public playNextQuestion() {
    if (this.muted || !this.sfxEnabled) return;
    this.playTone(NOTE_FREQ.E5, 0.08, 'sine', 0.22, 'sfx', 0);
    this.playTone(NOTE_FREQ.G5, 0.1, 'sine', 0.24, 'sfx', 0.06);
  }

  public playVictoryFanfare(percentage: number) {
    if (this.muted || !this.sfxEnabled) return;
    if (percentage >= 70) {
      const notes = [NOTE_FREQ.C5, NOTE_FREQ.E5, NOTE_FREQ.G5, NOTE_FREQ.C5 * 2];
      notes.forEach((f, idx) => {
        this.playTone(f, idx === notes.length - 1 ? 0.42 : 0.14, 'triangle', 0.36, 'sfx', idx * 0.11);
      });
    } else {
      const notes = [NOTE_FREQ.C5, NOTE_FREQ.D5, NOTE_FREQ.E5];
      notes.forEach((f, idx) => {
        this.playTone(f, 0.22, 'sine', 0.3, 'sfx', idx * 0.12);
      });
    }
  }
}

export const quizAudio = new QuizAudioEngine();
