import type { Buff, EnemyEntity, Technique } from '../../../types';
import image from '../../../assets/monster/umbralRam.png';
import attackIcon from '../../../assets/monster/techniques/attack1.png';
import heavyIcon from '../../../assets/monster/techniques/attackBig2.png';
import weakIcon from '../../../assets/monster/techniques/attack2.png';
import chargeIcon from '../../../assets/monster/techniques/buff3.png';
import exposedIcon from '../../../assets/monster/techniques/buff8.png';

import { congealedSoulQi } from '../../items/treasure/congealedSoulQi';
import { hardBone } from '../../items/material/bone';
import { hardClaw } from '../../items/material/claw';
import { spiritCoreMap } from '../../items/material/spiritCore';
import umbralRamOffensiveImageAsset from '../../../assets/monster/umbralRam-offensive.png';
import umbralRamHitImageAsset from '../../../assets/monster/umbralRam-hit.png';
const exposed: Buff = {
  name: 'Dispersed Shadow',
  icon: exposedIcon,
  canStack: false,
  stacks: 1,
  stats: { vulnerability: { value: 50, stat: undefined } },
  onRoundEffects: [{ kind: 'add', amount: { value: -1, stat: undefined } }],
};
const condensed: Buff = {
  name: 'Condensed Shadow',
  icon: chargeIcon,
  canStack: false,
  stacks: 1,
  stats: {
    protection: { value: 35, stat: undefined },
  },
  onRoundEffects: [{ kind: 'add', amount: { value: -1, stat: undefined } }],
};
const shove: Technique = {
  name: 'Shoulder Shove',
  icon: attackIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 0.7, stat: 'power' } }],
};
const prepare: Technique = {
  name: 'Condense for the Charge',
  icon: chargeIcon,
  type: 'none',
  effects: [{ kind: 'buffSelf', buff: condensed, amount: { value: 2, stat: undefined } }],
};
const stagger: Technique = {
  name: 'Reforming Shadow Swipe',
  icon: weakIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 0.4, stat: 'power' } }],
};
const ram: Technique = {
  name: 'Crushing Headlong Charge',
  icon: heavyIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 8, stat: 'power' } },
    { kind: 'buffSelf', buff: exposed, amount: { value: 2, stat: undefined } },
  ],
};
// Visuals: Umbral Ram, squat four-legged shadow beast, wedge forehead, short horns, column legs, charcoal hide, orange eyes, shadow ram, smoke beast, horned brute
export const umbralRam: EnemyEntity = {
  name: 'Umbral Ram',
  image,
  hitImage: { image: umbralRamHitImageAsset, scale: 1.1538, imageOffset: { x: -11, y: 24 } },
  offensiveImage: {
    image: umbralRamOffensiveImageAsset,
    scale: 1.1,
    imageOffset: { x: 47, y: 33 },
  },
  imageScale: 1.3,
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'veryhard++++',
  battleLength: 'verylong+',
  statMultipliers: { power: 1.8 },
  stances: [
    { name: 'Bracing to Charge', techniques: [prepare, shove, shove, shove, shove] },
    { name: 'Headlong Charge', techniques: [shove, shove, shove, shove, ram] },
    { name: 'Recovering Balance', techniques: [stagger, stagger, stagger, stagger, stagger] },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'Bracing to Charge' },
    { kind: 'single', stance: 'Headlong Charge' },
    { kind: 'single', stance: 'Recovering Balance' },
  ],
  rotationOverrides: [],
  drops: [
    { item: congealedSoulQi, amount: 1, chance: 0.7 },
    { item: hardBone, amount: 1, chance: 0.5 },
    { item: hardClaw, amount: 1, chance: 0.5 },
    { item: spiritCoreMap.qiCondensation, amount: 1, chance: 1 },
  ],
  imageOffset: { x: 0, y: 32 },
};
