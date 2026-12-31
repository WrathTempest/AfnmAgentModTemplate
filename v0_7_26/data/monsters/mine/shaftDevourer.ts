import type { Buff, EnemyEntity, Technique } from '../../../types';
import image from '../../../assets/monster/shaftDevourer.png';
import attackIcon from '../../../assets/monster/techniques/attack1.png';
import heavyIcon from '../../../assets/monster/techniques/attackBig2.png';
import chargeIcon from '../../../assets/monster/techniques/buff3.png';
import { congealedSoulQi } from '../../items/treasure/congealedSoulQi';
import { hardBone } from '../../items/material/bone';
import { hardClaw } from '../../items/material/claw';
import { spiritCoreMap } from '../../items/material/spiritCore';
import shaftDevourerOffensiveImageAsset from '../../../assets/monster/shaftDevourer-offensive.png';
import shaftDevourerHitImageAsset from '../../../assets/monster/shaftDevourer-hit.png';
const corruption: Buff = {
  name: 'Devouring Shadow Corruption',
  icon: chargeIcon,
  canStack: true,
  stacks: 1,
  stats: {},
  onRoundEffects: [
    { kind: 'damageSelf', amount: { value: 0.2, stat: 'power', scaling: 'stacks' } },
  ],
};
const snap: Technique = {
  name: 'Shadow Bite',
  icon: attackIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 0.8, stat: 'power' } }],
};
const gather: Technique = {
  name: 'Breathe Corrupting Shadows',
  icon: chargeIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 0.6, stat: 'power' } },
    { kind: 'buffTarget', buff: corruption, amount: { value: 1, stat: undefined } },
  ],
};
const burst: Technique = {
  name: 'Devour the Corruption',
  icon: heavyIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 1, stat: 'power', scaling: 'target.' + corruption.name } },
    { kind: 'heal', amount: { value: 0.4, stat: 'power', scaling: 'target.' + corruption.name } },
    {
      kind: 'consumeTarget',
      buff: corruption,
      amount: { value: 1, stat: undefined, scaling: 'target.' + corruption.name },
    },
  ],
};
// Visuals: Shaft Devourer, broad six-legged shadow salamander, crescent mouth, blunt teeth, pale throat cracks, charcoal tail, shadow devourer, smoke salamander, many-legged beast
export const shaftDevourer: EnemyEntity = {
  name: 'Shaft Devourer',
  image,
  hitImage: { image: shaftDevourerHitImageAsset, scale: 1.1613, imageOffset: { x: -96, y: 24 } },
  offensiveImage: {
    image: shaftDevourerOffensiveImageAsset,
    scale: 1.2903,
    imageOffset: { x: 112, y: 40 },
  },
  imageScale: 1.55,
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'veryhard++++',
  battleLength: 'verylong+',
  statMultipliers: { power: 1.6 },
  stances: [
    { name: 'Filling the Throat', techniques: [gather, snap, gather, snap, gather] },
    { name: 'Swollen Throat', techniques: [snap, snap, snap, snap, burst] },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'Filling the Throat' },
    { kind: 'single', stance: 'Filling the Throat' },
    { kind: 'single', stance: 'Swollen Throat' },
  ],
  rotationOverrides: [],
  drops: [
    { item: congealedSoulQi, amount: 1, chance: 0.7 },
    { item: hardBone, amount: 1, chance: 0.5 },
    { item: hardClaw, amount: 1, chance: 0.5 },
    { item: spiritCoreMap.qiCondensation, amount: 1, chance: 1 },
  ],
  imageOffset: { x: -40, y: 32 },
};
