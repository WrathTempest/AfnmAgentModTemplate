/** Optional limits for repetitive accents. Full technique recordings remain unlimited. */
export interface SfxPlaybackLimit {
  maxVoices: number;
  /** Minimum spacing between audible transients in this playback group, in seconds. */
  minInterval: number;
}

/** Playback options work with imported game audio or a mod-provided asset URL. */
export interface SfxPlaybackOptions {
  bus?: 'combat';
  /** Mass battles share an additional energy budget across overlapping recordings. */
  mixProfile?: 'battle';
  group?: string;
  /** Independently loaded acoustic cue within a sequence, sharing its cancellation lifecycle. */
  mixGroup?: string;
  /** UI debounce only. Optional accent limits are configured separately. */
  minInterval?: number;
  playbackRate?: number;
  pan?: number;
  panTo?: number;
  /** Seconds from playback start to arrival at panTo. */
  panDuration?: number;
  /** Delay in real seconds. Combat presentation supplies its own speed scaling. */
  delay?: number;
  offset?: number;
  duration?: number;
  fadeIn?: number;
  fadeOut?: number;
  /** Attack bodies remain audible. Decay layers receive stronger density reduction. */
  layer?: 'body' | 'tail';
  /** Presentation importance from zero to one, independent of gameplay damage. */
  importance?: number;
  /** Seconds from playback start to a contact transient that needs space in this action's mix. */
  contactAt?: number;
  /** Share an accent budget across all sequences with the same group. */
  limit?: SfxPlaybackLimit;
}

/** One part of a sound cue, scheduled relative to the cue's shared audio clock. */
export interface SfxSequenceEntry {
  file: string;
  volume: number;
  randomiseRate?: boolean;
  options?: SfxPlaybackOptions;
}

export interface CombatSoundClip {
  name: string;
  file: string;
  volume: number;
  /** Location of the audible contact transient within the recording, in seconds. */
  onset?: number;
  /** Full spell recordings can start with the cast instead of playing again at contact. */
  timing?: 'emission' | 'contact';
  /** Minimum presentation strength for this take. The highest eligible tier is preferred. */
  minStrength?: number;
  playbackRate?: [number, number];
  /** An optional edited decay. Delay is measured from the start of the body file. */
  tail?: {
    file: string;
    delay: number;
  };
}

export interface CombatSoundPalette {
  name: string;
  /** Authored level for autonomous attacks, independent of their emitter icon size. */
  procAttackGain?: number;
  /** Optional school-specific contact accent underneath the spell recording. */
  contact?: CombatSoundClip;
  release: CombatSoundClip[];
  impact: CombatSoundClip[];
  support: CombatSoundClip[];
  restore?: CombatSoundClip[];
  /** Optional proc accents. Omission uses a quiet basic-tier cue from the main pool. */
  proc?: CombatSoundClip[];
}

/** With finishActive, a cue that has begun completes all its parts, including queued decays. */
export type CancelSound = (finishActive?: boolean) => void;
