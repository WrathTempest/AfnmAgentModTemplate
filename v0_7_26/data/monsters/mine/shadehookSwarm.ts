import type { Buff, EnemyEntity, Technique } from '../../../types';
import image from '../../../assets/monster/shadehookSwarm.png';
import attackIcon from '../../../assets/monster/techniques/attack1.png';
import heavyIcon from '../../../assets/monster/techniques/attackBig2.png';
import gatherIcon from '../../../assets/monster/techniques/buff3.png';

import { congealedSoulQi } from '../../items/treasure/congealedSoulQi';
import { hardBone } from '../../items/material/bone';
import { hardClaw } from '../../items/material/claw';
import { spiritCoreMap } from '../../items/material/spiritCore';
import shadehookSwarmHitImageAsset from '../../../assets/monster/shadehookSwarm-hit.png';
import shadehookSwarmOffensiveImageAsset from '../../../assets/monster/shadehookSwarm-offensive.png';
const swarm: Buff = {
  name: 'Hooked Shadows',
  icon: image,
  canStack: true,
  stacks: 1,
  maxStacks: 6,
  stats: {},
  combatImage: { image, position: 'scatter' },
  triggeredBuffEffects: [
    {
      trigger: 'takeDamage',
      effects: [
        {
          kind: 'add',
          amount: { value: -1, stat: undefined },
        },
      ],
    },
  ],
  onRoundEffects: [
    {
      kind: 'damage',
      amount: { value: 2.4, stat: 'power' },
      hits: { value: 1, stat: undefined, scaling: 'stacks' },
    },
  ],
};
const hook: Technique = {
  name: 'Hooked Swipe',
  icon: attackIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 0.7, stat: 'power' } }],
};
const rush: Technique = {
  name: 'Hooked Rush',
  icon: heavyIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 0.4, stat: 'power' }, hits: { value: 3, stat: undefined } },
  ],
};
const regroup: Technique = {
  name: 'Gather Hooked Shadows',
  icon: gatherIcon,
  type: 'none',
  effects: [{ kind: 'buffSelf', buff: swarm, amount: { value: 3, stat: undefined } }],
};
// Visuals: Shadehook Swarm, floating charcoal shadow, ash-grey smoke folds, one orange eye, four hooked tendrils
export const shadehookSwarm: EnemyEntity = {
  name: 'Shadehook Swarm',
  image,
  offensiveImage: {
    image: shadehookSwarmOffensiveImageAsset,
    scale: 1.3125,
    imageOffset: { x: 64, y: -8 },
  },
  hitImage: { image: shadehookSwarmHitImageAsset, scale: 1.3625, imageOffset: { x: -72, y: 24 } },
  imageScale: 0.8,
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'veryhard++',
  battleLength: 'verylong',
  statMultipliers: { power: 2 },
  spawnCondition: { hpMult: 1, buffs: [{ ...swarm, stacks: 3 }] },
  stances: [
    { name: 'Gathering Swarm', techniques: [regroup, hook, hook, regroup, hook] },
    { name: 'Swarming Rush', techniques: [rush, hook, rush, hook, rush] },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'Gathering Swarm' },
    { kind: 'single', stance: 'Swarming Rush' },
  ],
  rotationOverrides: [],
  drops: [
    { item: congealedSoulQi, amount: 1, chance: 0.7 },
    { item: hardBone, amount: 1, chance: 0.5 },
    { item: hardClaw, amount: 1, chance: 0.5 },
    { item: spiritCoreMap.qiCondensation, amount: 1, chance: 1 },
  ],
  imageOffset: { x: 0, y: -40 },
};
