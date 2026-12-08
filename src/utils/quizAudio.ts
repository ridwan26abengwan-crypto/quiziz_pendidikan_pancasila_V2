/**
 * Web Audio API background music, game-show intro & "Horeee!" cheer engine
 * for EDU PANCASILA Quiz.
 * Zero external audio files required — plays immediately inside user gestures
 * and never triggers broken-media network errors.
 */

export type QuizMusicMood = 'ceria' | 'semangat' | 'pesta';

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
    tempoBpm: 128,
    description: 'Marimba ceria berirama pop yang bikin semangat',
  },
  {
    id: 'semangat',
    label: 'Semangat Juara',
    tempoBpm: 138,
    description: 'Irama arena kuis cepat penuh energi ala game show',
  },
  {
    id: 'pesta',
    label: 'Pesta Kuis',
    tempoBpm: 142,
    description: 'Groove karnaval seru dengan ketukan riang',
  },
];

// Frequency table in Hz
export const NOTE_FREQ: Record<string, number> = {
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
  B5: 987.77,
  C6: 1046.5,
};

type NoteName = keyof typeof NOTE_FREQ;

export interface StepPattern {
  lead: (NoteName | null)[];
  harmony: (NoteName | null)[];
  bass: (NoteName | null)[];
  drums: ('K' | 'S' | 'H' | 'KH' | 'SH' | null)[];
  stepMs: number;
}

export const PATTERNS: Record<QuizMusicMood, StepPattern> = {
  ceria: {
    stepMs: 234,
    lead: [
      'C5', 'E5', 'G5', 'A5', 'G5', 'E5', 'D5', 'E5',
      'C5', 'D5', 'E5', 'G5', 'A5', 'G5', 'E5', null,
      'F5', 'A5', 'G5', 'F5', 'E5', 'G5', 'E5', 'D5',
      'C5', 'E5', 'G5', 'C6', 'B5', 'G5', 'E5', 'D5',
    ],
    harmony: [
      'E4', null, 'G4', null, 'C5', null, 'G4', null,
      'E4', null, 'G4', null, 'C5', null, 'A4', null,
      'A4', null, 'F4', null, 'G4', null, 'E4', null,
      'F4', null, 'G4', null, 'E4', null, 'G4', null,
    ],
    bass: [
      'C3', null, 'C4', null, 'G3', null, 'G3', null,
      'A3', null, 'E3', null, 'A3', null, 'G3', null,
      'F3', null, 'C4', null, 'C3', null, 'G3', null,
      'F3', null, 'G3', null, 'C3', 'E3', 'G3', null,
    ],
    drums: [
      'KH', 'H', 'SH', 'H', 'KH', 'H', 'SH', 'H',
      'KH', 'H', 'SH', 'H', 'KH', 'H', 'SH', 'S',
      'KH', 'H', 'SH', 'H', 'KH', 'H', 'SH', 'H',
      'KH', 'H', 'SH', 'H', 'KH', 'S', 'KH', 'SH',
    ],
  },
  semangat: {
    stepMs: 217,
    lead: [
      'G4', 'B4', 'D5', 'G5', 'G5', 'F5', 'E5', 'D5',
      'C5', 'E5', 'G5', 'C6', 'B5', 'A5', 'G5', null,
      'E5', 'G5', 'A5', 'G5', 'D5', 'F5', 'G5', 'F5',
      'E5', 'D5', 'C5', 'D5', 'E5', 'G5', 'B5', 'G5',
    ],
    harmony: [
      'D4', null, 'G4', null, 'B4', null, 'G4', null,
      'E4', null, 'G4', null, 'G4', null, 'E4', null,
      'C5', null, 'A4', null, 'B4', null, 'G4', null,
      'C5', null, 'A4', null, 'B4', null, 'D5', null,
    ],
    bass: [
      'G3', 'G3', 'D3', null, 'G3', null, 'B3', null,
      'C3', 'C3', 'G3', null, 'C3', null, 'G3', null,
      'A3', 'A3', 'E3', null, 'G3', null, 'D3', null,
      'C3', null, 'D3', null, 'G3', 'B3', 'D4', null,
    ],
    drums: [
      'KH', 'H', 'SH', 'H', 'KH', 'H', 'SH', 'KH',
      'KH', 'H', 'SH', 'H', 'KH', 'H', 'SH', 'S',
      'KH', 'H', 'SH', 'H', 'KH', 'H', 'SH', 'KH',
      'KH', 'S', 'SH', 'H', 'KH', 'S', 'SH', 'S',
    ],
  },
  pesta: {
    stepMs: 211,
    lead: [
      'C5', 'G5', 'E5', 'C5', 'D5', 'F5', 'A5', 'G5',
      'E5', 'G5', 'C6', 'A5', 'G5', 'E5', 'D5', null,
      'F5', 'E5', 'D5', 'C5', 'E5', 'G5', 'A5', 'G5',
      'C6', 'B5', 'A5', 'G5', 'E5', 'D5', 'C5', null,
    ],
    harmony: [
      'E4', null, 'C5', null, 'F4', null, 'D5', null,
      'G4', null, 'E5', null, 'C5', null, 'G4', null,
      'A4', null, 'F4', null, 'G4', null, 'E4', null,
      'E5', null, 'D5', null, 'C5', null, 'G4', null,
    ],
    bass: [
      'C3', null, 'G3', 'C4', 'F3', null, 'C4', null,
      'C3', null, 'E3', 'G3', 'C3', 'D3', 'E3', 'G3',
      'F3', null, 'C4', null, 'C3', null, 'G3', null,
      'A3', 'G3', 'F3', 'G3', 'C3', 'G3', 'C3', null,
    ],
    drums: [
      'KH', 'H', 'SH', 'H', 'KH', 'KH', 'SH', 'H',
      'KH', 'H', 'SH', 'H', 'KH', 'S', 'SH', 'S',
      'KH', 'H', 'SH', 'H', 'KH', 'KH', 'SH', 'H',
      'KH', 'S', 'SH', 'S', 'KH', 'KH', 'SH', 'S',
    ],
  },
};

export interface VictoryCheerConfig {
  isCelebrationTier: boolean;
  fanfareNotes: NoteName[];
  hoFreqStart: number;
  hoFreqEnd: number;
  reeFreqNotes: number[];
  applauseBursts: number;
}

export function getVictoryCheerConfig(percentage: number): VictoryCheerConfig {
  const isHigh = percentage >= 70;
  return {
    isCelebrationTier: isHigh,
    fanfareNotes: isHigh ? ['C5', 'E5', 'G5', 'C6'] : ['G4', 'B4', 'D5', 'G5'],
    hoFreqStart: isHigh ? 392 : 349.23, // G4 or F4
    hoFreqEnd: isHigh ? 440 : 392, // A4 or G4
    reeFreqNotes: isHigh ? [523.25, 659.25, 783.99] : [440, 523.25, 587.33],
    applauseBursts: isHigh ? 9 : 6,
  };
}

class QuizAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private loopTimer: number | null = null;
  private stepIndex = 0;
  private isPlayingMusic = false;
  private muted = false;
  private sfxEnabled = true;
  private mood: QuizMusicMood = 'ceria';
  private lastIntroAt: number | null = null;
  private lastCheerAt: number | null = null;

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

        this.masterGain.gain.value = this.muted ? 0 : 0.84;
        this.musicGain.gain.value = 0.34;
        this.sfxGain.gain.value = this.sfxEnabled ? 0.56 : 0;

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

  public unlock() {
    this.ensureContext();
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
      return this.noiseBuffer;
    }
    const length = Math.floor(ctx.sampleRate * 0.5);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buffer;
    return buffer;
  }

  private playTone(
    freq: number,
    durationSec: number,
    type: OscillatorType,
    volume: number,
    target: 'music' | 'sfx',
    delaySec = 0,
    filterCutoffHz?: number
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
    env.gain.exponentialRampToValueAtTime(Math.max(0.001, volume), now + 0.014);
    env.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    if (filterCutoffHz) {
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(filterCutoffHz, now);
      filter.frequency.exponentialRampToValueAtTime(
        Math.max(300, filterCutoffHz * 0.45),
        now + durationSec
      );
      osc.connect(filter);
      filter.connect(env);
    } else {
      osc.connect(env);
    }

    env.connect(dest);
    osc.start(now);
    osc.stop(now + durationSec + 0.025);
  }

  private playKick(delaySec = 0) {
    const ctx = this.ensureContext();
    if (!ctx || !this.musicGain) return;

    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(145, now);
    osc.frequency.exponentialRampToValueAtTime(46, now + 0.09);

    env.gain.setValueAtTime(0.55, now);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);

    osc.connect(env);
    env.connect(this.musicGain);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  private playSnareClap(delaySec = 0, target: 'music' | 'sfx' = 'music', vol = 0.24) {
    const ctx = this.ensureContext();
    const dest = target === 'music' ? this.musicGain : this.sfxGain;
    if (!ctx || !dest) return;

    const now = ctx.currentTime + delaySec;
    const src = ctx.createBufferSource();
    src.buffer = this.getNoiseBuffer(ctx);

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1650, now);
    filter.Q.setValueAtTime(1.1, now);

    const env = ctx.createGain();
    env.gain.setValueAtTime(Math.max(0.001, vol), now);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);

    src.connect(filter);
    filter.connect(env);
    env.connect(dest);
    src.start(now);
    src.stop(now + 0.12);
  }

  private playHiHat(delaySec = 0) {
    const ctx = this.ensureContext();
    if (!ctx || !this.musicGain) return;

    const now = ctx.currentTime + delaySec;
    const src = ctx.createBufferSource();
    src.buffer = this.getNoiseBuffer(ctx);

    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(6200, now);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.11, now);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);

    src.connect(filter);
    filter.connect(env);
    env.connect(this.musicGain);
    src.start(now);
    src.stop(now + 0.055);
  }

  private playFormantSyllable(
    startFreq: number,
    endFreq: number,
    durationSec: number,
    f1Start: number,
    f1End: number,
    f2Start: number,
    f2End: number,
    delaySec: number,
    volume: number,
    vibratoDepthHz = 0
  ) {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;

    const now = ctx.currentTime + delaySec;

    // 3 detuned vocal-cord voices for rich kids/crowd "Horeee!" choir feel
    const detunes = [-11, 0, 12];
    const mixGain = ctx.createGain();
    mixGain.gain.setValueAtTime(0.0001, now);
    mixGain.gain.linearRampToValueAtTime(volume, now + Math.min(0.045, durationSec * 0.2));
    mixGain.gain.setValueAtTime(volume * 0.9, now + durationSec * 0.68);
    mixGain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    // Parallel formant filters (vowel F1 + F2 resonance)
    const f1 = ctx.createBiquadFilter();
    f1.type = 'bandpass';
    f1.Q.setValueAtTime(4.2, now);
    f1.frequency.setValueAtTime(f1Start, now);
    f1.frequency.exponentialRampToValueAtTime(Math.max(150, f1End), now + durationSec);

    const f2 = ctx.createBiquadFilter();
    f2.type = 'bandpass';
    f2.Q.setValueAtTime(5.0, now);
    f2.frequency.setValueAtTime(f2Start, now);
    f2.frequency.exponentialRampToValueAtTime(Math.max(300, f2End), now + durationSec);

    const f1Gain = ctx.createGain();
    f1Gain.gain.value = 1.35;
    const f2Gain = ctx.createGain();
    f2Gain.gain.value = 1.05;

    f1.connect(f1Gain);
    f2.connect(f2Gain);
    f1Gain.connect(mixGain);
    f2Gain.connect(mixGain);
    mixGain.connect(this.sfxGain);

    let lfo: OscillatorNode | null = null;
    let lfoGain: GainNode | null = null;
    if (vibratoDepthHz > 0) {
      lfo = ctx.createOscillator();
      lfo.frequency.setValueAtTime(5.6, now);
      lfoGain = ctx.createGain();
      lfoGain.gain.setValueAtTime(vibratoDepthHz, now);
      lfo.connect(lfoGain);
      lfo.start(now);
      lfo.stop(now + durationSec + 0.03);
    }

    for (const cents of detunes) {
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.detune.setValueAtTime(cents, now);
      osc.frequency.setValueAtTime(startFreq, now);
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(100, endFreq),
        now + Math.min(durationSec * 0.55, 0.24)
      );
      if (lfoGain) {
        lfoGain.connect(osc.frequency);
      }
      osc.connect(f1);
      osc.connect(f2);
      osc.start(now);
      osc.stop(now + durationSec + 0.03);
    }
  }

  private scheduleBeat = () => {
    if (!this.isPlayingMusic) return;
    const pattern = PATTERNS[this.mood];
    const idx = this.stepIndex % pattern.lead.length;
    const leadNote = pattern.lead[idx];
    const harmonyNote = pattern.harmony[idx];
    const bassNote = pattern.bass[idx];
    const drum = pattern.drums[idx];

    if (!this.muted) {
      if (leadNote && NOTE_FREQ[leadNote]) {
        // Bright marimba/synth pluck lead + octave sparkle
        this.playTone(NOTE_FREQ[leadNote], 0.19, 'triangle', 0.36, 'music', 0, 2600);
        this.playTone(NOTE_FREQ[leadNote] * 2, 0.075, 'sine', 0.11, 'music');
      }
      if (harmonyNote && NOTE_FREQ[harmonyNote]) {
        this.playTone(NOTE_FREQ[harmonyNote], 0.2, 'sine', 0.16, 'music');
      }
      if (bassNote && NOTE_FREQ[bassNote]) {
        this.playTone(NOTE_FREQ[bassNote], 0.21, 'sawtooth', 0.22, 'music', 0, 520);
      }
      if (drum === 'K' || drum === 'KH') {
        this.playKick();
      }
      if (drum === 'S' || drum === 'SH') {
        this.playSnareClap();
      }
      if (drum === 'H' || drum === 'KH' || drum === 'SH') {
        this.playHiHat();
      }
    }

    this.stepIndex += 1;
  };

  public playQuizStartIntro() {
    this.lastIntroAt = Date.now();
    if (this.muted || !this.sfxEnabled) return;
    const riff: [NoteName, number, number][] = [
      ['G4', 0, 0.1],
      ['C5', 0.08, 0.1],
      ['E5', 0.16, 0.11],
      ['G5', 0.25, 0.28],
    ];
    for (const [note, delay, dur] of riff) {
      this.playTone(NOTE_FREQ[note], dur, 'triangle', 0.36, 'sfx', delay, 3200);
      this.playTone(NOTE_FREQ[note] * 2, dur * 0.7, 'sine', 0.12, 'sfx', delay);
    }
    this.playSnareClap(0.25, 'sfx', 0.18);
  }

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
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.84, this.ctx.currentTime, 0.03);
    }
  }

  public setSfxEnabled(enabled: boolean) {
    this.sfxEnabled = enabled;
    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setTargetAtTime(enabled ? 0.56 : 0, this.ctx.currentTime, 0.03);
    }
  }

  public getStatus() {
    return {
      isPlaying: this.isPlayingMusic,
      muted: this.muted,
      sfxEnabled: this.sfxEnabled,
      mood: this.mood,
      lastIntroAt: this.lastIntroAt,
      lastCheerAt: this.lastCheerAt,
    };
  }

  // Sound Effects
  public playCountdownBeep(isFinalGo = false) {
    if (this.muted || !this.sfxEnabled) return;
    if (isFinalGo) {
      this.playTone(NOTE_FREQ.C5, 0.13, 'triangle', 0.36, 'sfx', 0);
      this.playTone(NOTE_FREQ.E5, 0.13, 'triangle', 0.38, 'sfx', 0.07);
      this.playTone(NOTE_FREQ.G5, 0.18, 'triangle', 0.42, 'sfx', 0.14);
      this.playTone(NOTE_FREQ.C6, 0.28, 'triangle', 0.44, 'sfx', 0.21);
    } else {
      this.playTone(NOTE_FREQ.G4, 0.11, 'triangle', 0.3, 'sfx', 0);
      this.playTone(NOTE_FREQ.G5, 0.07, 'sine', 0.12, 'sfx', 0);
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

  /**
   * Plays a lively "Ho-reee!" choir cheer + applause + celebratory fanfare
   * when displaying quiz results.
   */
  public playHoreeCheer(percentage = 100) {
    this.lastCheerAt = Date.now();
    if (this.muted || !this.sfxEnabled) return;
    const cfg = getVictoryCheerConfig(percentage);

    // 1. Bright victory arpeggio fanfare
    cfg.fanfareNotes.forEach((note, idx) => {
      const freq = NOTE_FREQ[note];
      const isLast = idx === cfg.fanfareNotes.length - 1;
      this.playTone(
        freq,
        isLast ? 0.55 : 0.14,
        'triangle',
        0.34,
        'sfx',
        idx * 0.095,
        3400
      );
      if (isLast) {
        this.playTone(freq * 0.5, 0.52, 'sine', 0.22, 'sfx', idx * 0.095);
      }
    });

    // 2. Synthesized formant choir "Ho-" (syllable 1) + "-reee!" (syllable 2)
    this.playFormantSyllable(
      cfg.hoFreqStart,
      cfg.hoFreqEnd,
      0.19,
      460,
      490,
      900,
      1050,
      0.16,
      0.46,
      0
    );
    this.playFormantSyllable(
      cfg.reeFreqNotes[0],
      cfg.reeFreqNotes[2],
      0.68,
      480,
      410,
      1680,
      2280,
      0.37,
      0.56,
      10
    );
    // Harmony upper octave voice on "-reee!"
    this.playFormantSyllable(
      cfg.reeFreqNotes[1],
      cfg.reeFreqNotes[2],
      0.62,
      500,
      430,
      1750,
      2350,
      0.39,
      0.28,
      8
    );

    // 3. Cheerful rhythmic applause & confetti sparkle bursts
    for (let i = 0; i < cfg.applauseBursts; i++) {
      const t = 0.22 + i * 0.105 + (i % 2 === 0 ? 0 : 0.025);
      this.playSnareClap(t, 'sfx', 0.16 - i * 0.01);
    }
    this.playTone(NOTE_FREQ.G5, 0.16, 'sine', 0.16, 'sfx', 0.52);
    this.playTone(NOTE_FREQ.C6, 0.34, 'sine', 0.2, 'sfx', 0.64);
  }

  public playVictoryFanfare(percentage: number) {
    this.playHoreeCheer(percentage);
  }
}

export const quizAudio = new QuizAudioEngine();
