import type { EnemyEntity, Technique } from '../../../types';
import image from '../../../assets/monster/veilRipper.png';
import attackIcon from '../../../assets/monster/techniques/attack1.png';
import heavyIcon from '../../../assets/monster/techniques/attackBig2.png';
import tearIcon from '../../../assets/monster/techniques/attack3.png';

import { congealedSoulQi } from '../../items/treasure/congealedSoulQi';
import { hardBone } from '../../items/material/bone';
import { hardClaw } from '../../items/material/claw';
import { spiritCoreMap } from '../../items/material/spiritCore';
import veilRipperHitImageAsset from '../../../assets/monster/veilRipper-hit.png';
import veilRipperOffensiveImageAsset from '../../../assets/monster/veilRipper-offensive.png';
const claw: Technique = {
  name: 'Shadow Claw',
  icon: attackIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 1, stat: 'power' } }],
};
const tear: Technique = {
  name: 'Tear Through the Barrier',
  icon: tearIcon,
  type: 'none',
  effects: [{ kind: 'damage', damageType: 'disruption', amount: { value: 3, stat: 'power' } }],
};
const lunge: Technique = {
  name: 'Lunge Through the Gap',
  icon: heavyIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 4, stat: 'power' } }],
};
// Visuals: Veil Ripper, crouching shadow hunter, long hooked forelimbs, short hind legs, jackal head, pale claws, ragged charcoal back, shadow hunter, smoke jackal, hooked beast
export const veilRipper: EnemyEntity = {
  name: 'Veil Ripper',
  image,
  offensiveImage: {
    image: veilRipperOffensiveImageAsset,
    scale: 1.0417,
    imageOffset: { x: 25, y: 112 },
  },
  hitImage: { image: veilRipperHitImageAsset, scale: 1.3, imageOffset: { x: 0, y: 0 } },
  imageScale: 1.2,
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'veryhard++',
  battleLength: 'verylong',
  statMultipliers: { power: 1.8 },
  stances: [
    { name: 'Relentless Hunt', techniques: [claw, claw, claw, claw, lunge] },
    { name: 'Rending Ambush', techniques: [tear, claw, claw, tear, lunge] },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'Relentless Hunt' },
    { kind: 'single', stance: 'Rending Ambush' },
  ],
  rotationOverrides: [],
  drops: [
    { item: congealedSoulQi, amount: 1, chance: 0.7 },
    { item: hardBone, amount: 1, chance: 0.5 },
    { item: hardClaw, amount: 1, chance: 0.5 },
    { item: spiritCoreMap.qiCondensation, amount: 1, chance: 1 },
  ],
  imageOffset: { x: 56, y: 32 },
};
