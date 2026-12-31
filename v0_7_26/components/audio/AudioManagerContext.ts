import React from 'react';
import type { CancelSound, SfxPlaybackOptions, SfxSequenceEntry } from '../../types/combatAudio';

export interface MusicManagerContextProps {
  getBgmPosition?: (url: string) => number | undefined;
  setBgm: (file: string[], options?: BgmOptions) => void;
  setBgmOverride: (file: string[] | undefined, options?: BgmOptions) => void;
  setAmbience: (file: string | undefined) => void;
  /**
   * A second ambience bed layered over `setAmbience`, for a sound that belongs to a situation
   * rather than a place and so has to outlast the screen the player is on: the tournament
   * crowd keeps roaring through the arena, the bouts and the events between them, under
   * whatever ambience the location itself is playing.
   */
  setAmbienceOverlay: (file: string | undefined) => void;
}

export interface BgmOptions {
  shuffleLoop?: boolean;
  preferredTrack?: string;
}

export interface SfxManagerContextProps {
  playSfx: (
    file: string,
    randomiseRate: boolean,
    volume: number,
    options?: SfxPlaybackOptions,
  ) => void | CancelSound;
  /** Visual copies sharing a cue key play one recording sequence. */
  playSfxSequence?: (entries: readonly SfxSequenceEntry[], cueKey?: string) => void | CancelSound;
  /** End the combat scope, including recordings still loading or queued to start. */
  stopCombatSfx?: () => void;
  preloadSfx?: (files: readonly string[]) => void;
  /** Resolve after decoding, including when muted or mounted before the audio context. */
  prepareSfx?: (files: readonly string[]) => Promise<void>;
  /** Keep a combat's prepared recordings resident until its scope is released. */
  retainSfx?: (files: readonly string[]) => () => void;
}

export interface VolumeManagerContextProps {
  masterVolume: number;
  setMasterVolume: (volume: number) => void;

  bgmVolume: number;
  setBgmVolume: (volume: number) => void;

  ambienceVolume: number;
  setAmbienceVolume: (volume: number) => void;

  fxVolume: number;
  setFxVolume: (volume: number) => void;

  muteWhenUnfocused: boolean;
  setMuteWhenUnfocused: (mute: boolean) => void;

  // When true, suppresses sound effects tied to consuming items (Eat, Drink,
  // Healer). Item-focused crafting builds auto-load many consumables per
  // round, which previously forced players to mute all effects to silence the
  // rapid-fire item use sounds.
  muteItemSounds: boolean;
  setMuteItemSounds: (mute: boolean) => void;

  // Transient full-duck of background music, independent of the persisted
  // bgmVolume setting. Used to silence menu/game music under the cinematic
  // trailer without altering the player's saved volume preference.
  musicDucked: boolean;
  setMusicDucked: (ducked: boolean) => void;
}

export const MusicManagerContext = React.createContext<MusicManagerContextProps>(
  {} as MusicManagerContextProps,
);

export const SfxManagerContext = React.createContext<SfxManagerContextProps>({
  // Isolated component previews can render without an audio provider.
  playSfx: () => {},
});

export const VolumeManagerContext = React.createContext<VolumeManagerContextProps>(
  {} as VolumeManagerContextProps,
);
