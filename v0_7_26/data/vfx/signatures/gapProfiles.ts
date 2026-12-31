import { shadowVfx } from '../techniques/shadow';
import { blackRay } from '../materials/black-ray';
import type { TechniqueVfx, VfxAction } from '../../../types/vfx';
import { signatureProfile } from './profile';
import { fistVfx } from '../techniques/fist';
import { weaponVfx } from '../techniques/weapon';
import { bloodVfx } from '../techniques/blood';
import { galeVfx } from '../techniques/gale';
import { celestialVfx } from '../techniques/celestial';
import { celadonFlameVfx } from '../techniques/celadon-flame';
import { immortalFangVfx } from '../techniques/immortal-fang';
import { enlightenmentVfx } from '../techniques/enlightenment';
import { fateVfx } from '../techniques/fate';
import { fungalVfx } from '../techniques/fungal';
import { nativeVfx } from '../techniques/native';
import { illusionVfx } from '../techniques/illusion';
import { goldenImpactVfx } from '../actions/golden-impact';
import { cutThreadVfx } from '../actions/cut-thread';
import { formationConvergeVfx } from '../actions/formation-converge';
import { celadonFlameSprayVfx } from '../actions/celadon-flame-spray';
import { bloodTemperingVfx } from '../actions/blood-tempering';
import { tigerClawVfx } from './tiger-claw';
import { sonicWaveSprite } from '../sprites/encounter-sonic-wave';
import { failsafePlatesSprite } from '../sprites/encounter-failsafe-plates';
import { deathmarkSealSprite } from '../sprites/encounter-deathmark-seal';
import { signatureTiger } from '../sprites/signature-tiger';
import { signatureCataclysm } from '../sprites/signature-cataclysm';
import { signatureRefraction } from '../sprites/signature-refraction';
import { forgedHammer } from '../sprites/encounter-forged-hammer';
import { frostPrism } from '../materials/frost-prism';
import { galeBlade } from '../materials/gale-blade';
import { goldenForce } from '../materials/golden-force';
import { qiLance } from '../materials/qi-lance';
import { orbitingRock } from '../sprites/encounter-rock';
import { rootRampart } from '../materials/root-rampart';
import { whiteHeavenRayVfx } from '../actions/white-heaven-ray';
import { typhoonFeather } from '../sprites/encounter-feather';
import { spatialLatticeSprite } from '../sprites/encounter-spatial-lattice';
import gongSound from '../../../assets/soundEffect/gong.ogg';
const strike: VfxAction = {
  ...goldenImpactVfx,
  charge: 0.18,
  travel: 0.23,
  hold: 0.12,
  duration: 0.85,
  count: 1,
  size: 48,
  impactSize: 58,
  punch: { launchPower: 3.8, recoil: 0.65 },
};
export const sonicVfx = {
  ...signatureProfile('sonic-resonance', weaponVfx, {
    ...strike,
    name: 'Bronze pressure front',
    delivery: 'sweep',
    material: sonicWaveSprite,
    impact: sonicWaveSprite,
    sequence: { kind: 'sonic' },
    size: 58,
    impactSize: 40,
  }),
  priority: undefined,
  audio: {
    name: 'sonic-resonance',
    release: [],
    impact: [{ name: 'bronze-peal', file: gongSound, volume: 0.36, timing: 'emission' }],
    support: [{ name: 'bronze-protection', file: gongSound, volume: 0.2, timing: 'emission' }],
  },
} satisfies TechniqueVfx;
export const resonantGongVfx: TechniqueVfx = {
  ...signatureProfile('resonant-peal', sonicVfx, {
    ...sonicVfx.attack[0],
    name: 'Gathering peal release',
    charge: 0.25,
    travel: 0.32,
    size: 75,
    impactSize: 50,
    punch: { launchPower: 3.4, recoil: 0.85 },
  }),
  support: [
    {
      ...strike,
      name: 'Resonant crystal return',
      delivery: 'support',
      impact: spatialLatticeSprite,
      charge: 0,
      travel: 0,
      duration: 0.4,
      size: 40,
      punch: undefined,
    },
  ],
};
export const rescueVfx: TechniqueVfx = {
  name: 'failsafe-rescue',
  priority: 'featured',
  audio: immortalFangVfx.audio,
  attack: [],
  support: [
    {
      ...strike,
      name: 'Failsafe closure',
      delivery: 'support',
      impact: failsafePlatesSprite,
      charge: 0,
      travel: 0,
      duration: 0.48,
      size: 85,
      punch: undefined,
    },
  ],
};
export const pinpointVfx = {
  ...signatureProfile('pinpoint-detonation', fistVfx, {
    ...strike,
    name: 'Pinpoint collapse',
    charge: 0.035,
    travel: 0.12,
    duration: 0.46,
    sequence: { kind: 'pinpoint' },
    size: 24,
    impactSize: 30,
    impact: signatureTiger,
    punch: { launchPower: 4.8, recoil: 0.22, impactDuration: 0.25 },
  }),
  priority: undefined,
};
export const deathmarkVfx = signatureProfile('apotheosis-deathmark', enlightenmentVfx, {
  ...formationConvergeVfx,
  name: 'Deathmark invocation',
  charge: 0.22,
  travel: 0.22,
  duration: 0.85,
  count: 1,
  size: 42,
  impactSize: 55,
  impact: deathmarkSealSprite,
  sequence: { kind: 'deathmark', sprite: deathmarkSealSprite },
  punch: { launchPower: 4, recoil: 0.8 },
});
export const resonanceVfx = signatureProfile('resonant-detonation', fateVfx, {
  ...cutThreadVfx,
  name: 'Resonant knot collapse',
  charge: 0.13,
  travel: 0.23,
  duration: 0.8,
  impact: signatureCataclysm,
  sequence: { kind: 'implosion', colour: '#c3a4e6' },
  size: 45,
  impactSize: 58,
  punch: { launchPower: 4.2, recoil: 0.75 },
});
export const calamityVfx = signatureProfile('calamity-fracture', illusionVfx, {
  ...formationConvergeVfx,
  name: 'Calamity threshold strike',
  material: { ...frostPrism, kind: 'projectile' },
  charge: 0.16,
  travel: 0.2,
  duration: 0.85,
  hold: 0.1,
  count: 1,
  size: 42,
  impactSize: 50,
  impact: signatureRefraction,
  sequence: { kind: 'lens', repeatHits: true },
  punch: { launchPower: 4.3, recoil: 0.6 },
});
export const pressureVfx = {
  ...signatureProfile('void-pressure-collapse', illusionVfx, {
    ...calamityVfx.attack[0],
    name: 'Void pressure compression',
    sequence: { kind: 'lens' },
    size: 38,
    impactSize: 46,
  }),
  priority: undefined,
};
export const rendingVfx = signatureProfile('rending-claw', fistVfx, {
  ...tigerClawVfx.attack[0],
  name: 'Rending rake',
  charge: 0.18,
  travel: 0.2,
  size: 48,
  impactSize: 56,
});
export const hammerVfx = signatureProfile('fracturing-hammer', weaponVfx, {
  ...strike,
  name: 'Fracturing hammer stroke',
  delivery: 'arc-volley',
  material: forgedHammer,
  impact: signatureRefraction,
  sequence: { kind: 'hammer' },
  charge: 0.3,
  travel: 0.22,
  size: 44,
  impactSize: 58,
  punch: { launchPower: 4.6, recoil: 1 },
});
export const coalescenceVfx = signatureProfile('volatile-coalescence', celadonFlameVfx, {
  ...celadonFlameSprayVfx,
  name: 'Volatile jade core',
  charge: 0.28,
  travel: 0.24,
  hold: 0.1,
  duration: 0.95,
  count: 1,
  size: 48,
  impactSize: 64,
  sequence: { kind: 'coalesce' },
  punch: { launchPower: 4.6, recoil: 0.9 },
});
export const howlingWallVfx = signatureProfile('howling-wall', galeVfx, {
  ...strike,
  name: 'Howling pressure wall',
  material: goldenForce,
  sequence: { kind: 'windwall', sprite: galeBlade },
  size: 65,
  impactSize: 42,
  impact: galeVfx.attack[0].impact,
});
export const depravedVfx = signatureProfile('depraved-culmination', bloodVfx, {
  ...bloodTemperingVfx,
  name: 'Corruption rupture',
  charge: 0.26,
  travel: 0.22,
  hold: 0.12,
  duration: 0.95,
  count: 1,
  size: 46,
  impactSize: 58,
  sequence: { kind: 'coalesce' },
  punch: { launchPower: 3.9, recoil: 0.8 },
});
export const descendingLotusVfx = signatureProfile('descending-lotus', fungalVfx, {
  ...strike,
  name: 'Descending fungal lotus',
  sequence: { kind: 'lotus', sprite: rootRampart },
  impact: fungalVfx.attack[0].impact,
  size: 48,
  impactSize: 56,
  charge: 0.22,
  travel: 0.27,
});
export const peaksVfx = signatureProfile('converging-peaks', nativeVfx, {
  ...formationConvergeVfx,
  name: 'Peaks convergence',
  material: orbitingRock,
  origins: { resource: 'Orbiting Peaks', launch: true, copies: 4 },
  charge: 0.2,
  travel: 0.35,
  hold: 0.15,
  duration: 1.05,
  count: 1,
  size: 45,
  impactSize: 55,
  impact: signatureRefraction,
  punch: { launchPower: 2.8, recoil: 1 },
});
export const breachfireVfx = signatureProfile('breachfire-rupture', nativeVfx, {
  ...celadonFlameSprayVfx,
  name: 'Breachfire spew',
  material: blackRay,
  impact: shadowVfx.attack[0].impact,
  charge: 0.25,
  travel: 0.28,
  hold: 0.35,
  duration: 1.1,
  width: 24,
  size: 40,
  impactSize: 44,
  punch: { launchPower: 2.5, recoil: 0.7 },
});
export const fractureUltimateVfx = signatureProfile('resonance-fracture-ultimate', illusionVfx, {
  ...calamityVfx.attack[0],
  name: 'Resonance fracture ultimate',
  count: 5,
  origins: { resource: 'Crystal Resonance', copies: 3 },
  impactSize: 64,
});
export const typhoonVfx = signatureProfile('typhoon-apocalypse', celestialVfx, {
  ...whiteHeavenRayVfx,
  sequence: undefined,
  name: 'Feather storm',
  delivery: 'arc-volley',
  material: typhoonFeather,
  charge: 0.28,
  travel: 0.45,
  hold: 0.1,
  duration: 1.2,
  count: 7,
  size: 40,
  impactSize: 42,
  punch: { launchPower: 2.8, recoil: 0.65 },
});
export const coreLauncherVfx = {
  ...signatureProfile('core-expulsion-launcher', fistVfx, {
    ...whiteHeavenRayVfx,
    sequence: undefined,
    name: 'Expulsion recoil shot',
    material: qiLance,
    charge: 0.2,
    travel: 0.17,
    hold: 0.08,
    duration: 0.65,
    width: 9,
    impactSize: 35,
    punch: { launchPower: 4, recoil: 0.5 },
  }),
  priority: undefined,
};

export const whipVfx = {
  ...signatureProfile('snaking-corruption-lash', shadowVfx, {
    ...cutThreadVfx,
    name: 'Corrupt whip lash',
    material: blackRay,
    sequence: { kind: 'whip' },
    charge: 0.16,
    travel: 0.18,
    hold: 0.08,
    duration: 0.65,
    size: 35,
    impactSize: 32,
    punch: { launchPower: 4.5, recoil: 0.4 },
  }),
  priority: undefined,
};
