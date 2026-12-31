import orreryImage from '../../../assets/item/artefact/HeavensOrrery.png';
import { sunDiscSprite } from '../sprites/sun-disc';
import { moonDiscSprite } from '../sprites/moon-disc';
import type { VfxBuffState, VfxIdentityLayer, VfxSprite } from '../../../types/vfx';
import { failsafePlatesSprite } from '../sprites/encounter-failsafe-plates';
import { spatialLatticeSprite } from '../sprites/encounter-spatial-lattice';
import { deathmarkSealSprite } from '../sprites/encounter-deathmark-seal';
import { sonicWaveSprite } from '../sprites/encounter-sonic-wave';
import { goldenClaw } from '../sprites/golden-claw';
import { goldenBodySprite } from '../sprites/golden-body';
import { goldenBarrierSprite } from '../sprites/golden-barrier';
import { supportFistSprite } from '../sprites/support-fist';
import { supportWeaponSprite } from '../sprites/support-weapon';
import { supportFateSprite } from '../sprites/support-fate';
import { supportIllusionSprite } from '../sprites/support-illusion';
import { shadowSupportSprite } from '../sprites/shadow-support';
import { frostSprite } from '../sprites/frost';
import { rotSprite } from '../sprites/rot';
import { inscriptionRune } from '../materials/inscription-rune';
import { frostPrism } from '../materials/frost-prism';
import { silkCord } from '../materials/silk-cord';
import { qiBolt } from '../materials/qi-bolt';
import { ivoryPetal } from '../materials/ivory-petal';
import { silkSeverSprite } from '../sprites/silk-sever';
const layer = (
  sprite: VfxSprite,
  width: number,
  height: number,
  alpha = 0.4,
  x = 0,
  y = 0,
): VfxIdentityLayer => ({
  sprite,
  layer: 'front',
  x,
  y,
  width,
  height,
  alpha,
  frame: sprite.frames > 4 ? 2 : 0,
});
export const failsafeState: VfxBuffState = {
  layers: [layer(failsafePlatesSprite, 60, 64, 0.55, 0, 15)],
};
export const isolationState: VfxBuffState = {
  layers: [layer(spatialLatticeSprite, 125, 150, 0.72)],
  expiry: frostPrism,
};
export const pinpointState: VfxBuffState = {
  active: { key: 'active', minimum: 1 },
  layers: [layer(goldenClaw, 25, 17, 0.65, 24, -22)],
};
export const deathmarkState: VfxBuffState = {
  anchor: 'object',
  layers: [layer(deathmarkSealSprite, 36, 36, 0.9)],
  expiry: deathmarkSealSprite,
};
export const dragonState: VfxBuffState = {
  layers: [{ ...layer(goldenBodySprite, 85, 105, 0.24), angle: -0.22 }],
};
export const turtleState: VfxBuffState = {
  layers: [layer(goldenBarrierSprite, 92, 110, 0.27, 0, 8)],
};
export const phoenixState: VfxBuffState = {
  layers: [
    layer(supportFistSprite, 65, 90, 0.28, -22, -5),
    { ...layer(supportFistSprite, 65, 90, 0.28, 22, -5), angle: Math.PI },
  ],
};
export const tigerState: VfxBuffState = { layers: [layer(goldenClaw, 45, 30, 0.58, 19, -16)] };
export const goldenInfusionState: VfxBuffState = {
  layers: [layer(inscriptionRune, 25, 30, 0.7, 0, -44)],
};
export const immortalState: VfxBuffState = {
  layers: [layer(goldenBodySprite, 105, 118, 0.32)],
  expiry: goldenBarrierSprite,
};
export const rippleState: VfxBuffState = {
  layers: [{ ...layer(sonicWaveSprite, 90, 105, 0.3), angle: Math.PI / 2 }],
};
export const focusState: VfxBuffState = {
  anchor: 'weapon',
  layers: [layer(qiBolt, 27, 9, 0.65)],
  modifier: { kind: 'material', sprite: goldenClaw, alpha: 0.2, position: 'core' },
};
export const runedState: VfxBuffState = {
  anchor: 'weapon',
  layers: [layer(inscriptionRune, 23, 28, 0.7)],
  modifier: { kind: 'material', sprite: inscriptionRune, alpha: 0.55, position: 'edge' },
};
export const enchantedState: VfxBuffState = {
  anchor: 'weapon',
  layers: [layer(supportWeaponSprite, 32, 65, 0.32)],
  modifier: { kind: 'material', sprite: supportWeaponSprite, alpha: 0.24, position: 'edge' },
};
export const vorpalState: VfxBuffState = {
  anchor: 'weapon',
  layers: [layer(goldenClaw, 36, 20, 0.6)],
  modifier: { kind: 'material', sprite: goldenClaw, alpha: 0.38, position: 'edge' },
};
export const serratedState: VfxBuffState = {
  anchor: 'weapon',
  layers: [layer(ivoryPetal, 13, 24, 0.7, -4, 0), layer(ivoryPetal, 11, 21, 0.55, 5, 9)],
};
export const pearlState: VfxBuffState = {
  anchor: 'object',
  progress: { key: 'damageDealt', maximum: 1, maximumKey: 'damageThreshold' },
  layers: [layer(frostPrism, 25, 25, 0.75)],
  modifier: { kind: 'material', sprite: frostPrism, alpha: 0.35, position: 'core' },
};
export const fateThreadState: VfxBuffState = {
  expiry: silkSeverSprite,
  layers: [{ ...layer(silkCord, 75, 90, 0.3), angle: 0.6 }],
};
export const severingThreadState: VfxBuffState = {
  expiry: silkSeverSprite,
  layers: [
    { ...layer(silkCord, 82, 85, 0.4), angle: -0.6 },
    layer(goldenClaw, 24, 16, 0.3, 18, -12),
  ],
};
export const bindingThreadState: VfxBuffState = {
  expiry: silkSeverSprite,
  layers: [{ ...layer(silkCord, 90, 65, 0.36), angle: Math.PI / 2 }],
};
export const corrosionState: VfxBuffState = { layers: [layer(shadowSupportSprite, 75, 85, 0.25)] };
export const frostbiteState: VfxBuffState = {
  layers: [layer(frostSprite, 65, 72, 0.25, 0, 22)],
  expiry: frostPrism,
};
export const jadebaneState: VfxBuffState = {
  layers: [layer(rotSprite, 55, 65, 0.25), layer(inscriptionRune, 23, 27, 0.5, 0, -20)],
};
export const meteorMassState: VfxBuffState = {
  anchor: 'sky',
  progress: { key: 'mass', maximum: 20 },
  stage: { key: 'stacks', maximum: 3 },
  layers: [
    layer(supportIllusionSprite, 85, 85, 0.48),
    layer(frostPrism, 8, 12, 0.45, -31, -12),
    layer(frostPrism, 7, 10, 0.4, 30, 18),
  ],
};
export const pressureState = (item: string): VfxBuffState => ({
  item,
  progress: { key: 'stacks', maximum: 20 },
  layers: [layer(supportIllusionSprite, 75, 75, 0.5)],
});
export const calamityState = (item: string): VfxBuffState => ({
  item,
  progress: { key: 'stacks', maximum: 40 },
  layers: [layer(frostPrism, 46, 56, 0.6), layer(deathmarkSealSprite, 25, 25, 0.45)],
});
export const mirrorLightState = (item: string): VfxBuffState => ({
  item,
  progress: { key: 'stacks', maximum: 12 },
  layers: [layer(qiBolt, 34, 13, 0.7, 0, -10)],
});
export const mirrorSilverState = (item: string): VfxBuffState => ({
  item,
  progress: { key: 'stacks', maximum: 12 },
  layers: [layer(supportIllusionSprite, 40, 40, 0.5, 0, 6)],
});
export const gongState = (image: string): VfxBuffState => ({
  anchor: 'object',
  progress: { key: 'rings', maximum: 15 },
  layers: [
    layer(
      { name: 'resonant-gong', image, kind: 'aura', columns: 1, rows: 1, frames: 1 },
      45,
      45,
      0.95,
    ),
    layer(sonicWaveSprite, 53, 53, 0.35),
  ],
  expiry: sonicWaveSprite,
});
export const resonanceState: VfxBuffState = {
  anchor: 'object',
  progress: { key: 'triggersThisTechnique', maximum: 5 },
  layers: [layer(supportFateSprite, 34, 40, 0.5)],
};

export const orrerySunState: VfxBuffState = {
  item: orreryImage,
  itemRequired: true,
  progress: { key: 'stacks', maximum: 12 },
  layers: [layer(sunDiscSprite, 28, 28, 0.65, -12, -6)],
};
export const orreryMoonState: VfxBuffState = {
  item: orreryImage,
  itemRequired: true,
  progress: { key: 'stacks', maximum: 12 },
  layers: [layer(moonDiscSprite, 28, 28, 0.65, 12, 6)],
};

export const crystalResonanceState: VfxBuffState = {
  anchor: 'object',
  progress: { key: 'stacks', maximum: 10 },
  layers: [layer(frostPrism, 27, 55, 0.75, -14, 0), layer(frostPrism, 25, 45, 0.6, 14, 8)],
};
