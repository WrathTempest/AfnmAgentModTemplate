import type { CombatSoundClip } from '../../../types/combatAudio';
import type { TechniqueElement } from '../../../types/element';
import hitSound from '../../../assets/soundEffect/combat/Hit.ogg';
import blossomHitSound from '../../../assets/soundEffect/combat/contacts/blossom.ogg';
import bloodHitSound from '../../../assets/soundEffect/combat/contacts/blood.ogg';
import fistHitSound from '../../../assets/soundEffect/combat/contacts/fist.ogg';
import cloudHitSound from '../../../assets/soundEffect/combat/contacts/cloud.ogg';
import weaponHitSound from '../../../assets/soundEffect/combat/contacts/weapon.ogg';
import celestialHitSound from '../../../assets/soundEffect/combat/contacts/celestial.ogg';

/** The original contact sound, layered underneath the school's spell recording. */
export const combatHit: CombatSoundClip = {
  name: 'Hit',
  file: hitSound,
  volume: 0.16,
  onset: 0.102,
};

/** Fungal texture over the original impact body. */
export const blossomHit: CombatSoundClip = {
  name: 'blossom-contact',
  file: blossomHitSound,
  volume: 0.16,
  onset: 0.041979,
};

/** School textures share the original impact body and preserve their natural decay. */
export const schoolHits: Record<TechniqueElement, CombatSoundClip> = {
  none: combatHit,
  blossom: blossomHit,
  blood: {
    name: 'blood-contact',
    file: bloodHitSound,
    volume: 0.186,
    onset: 0.031896,
  },
  fist: {
    name: 'fist-contact',
    file: fistHitSound,
    volume: 0.192,
    onset: 0.052104,
  },
  cloud: {
    name: 'cloud-contact',
    file: cloudHitSound,
    volume: 0.154,
    onset: 0.050229,
  },
  weapon: {
    name: 'weapon-contact',
    file: weaponHitSound,
    volume: 0.068,
    onset: 0.050229,
  },
  celestial: {
    name: 'celestial-contact',
    file: celestialHitSound,
    volume: 0.162,
    onset: 0.04,
  },
};

export const combatHitPlayback = {
  // Each recording's onset already supplies its lead-in to the visual contact.
  advance: 0,
};

export const combatHitCadence = {
  flurryInterval: 0.085,
  flurryDuration: 0.28,
  sprayInterval: 0.12,
};
