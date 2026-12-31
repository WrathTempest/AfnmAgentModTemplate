import { lifeFragment } from '../../items/treasure/lifeFragment';
import { formationVfx } from '../../vfx/techniques/formation';
import { Buff } from '../../../types/buff';
import { EnemyEntity } from '../../../types/entity';
import { Technique } from '../../../types/technique';

import beeSwarmIcon from '../../../assets/monster/techniques/buff4.png';
import swarmBiteIcon from '../../../assets/monster/techniques/attack1.png';

import offensiveImage from '../../../assets/monster/stoneBee-offensive.png';
import hitImage from '../../../assets/monster/stoneBee-hit.png';

import image from '../../../assets/monster/stoneBee.png';
import { coreFragment } from '../../items/treasure/coreFragment';

const beeSwarmBuff: Buff = {
  vfx: [formationVfx],
  name: 'Bee Swarm',
  icon: image,
  canStack: true,
  stats: {},
  beforeTechniqueEffects: [
    {
      kind: 'damageSelf',
      amount: {
        value: 0.1,
        stat: 'power',
        scaling: 'stacks',
      },
    },
  ],
  stacks: 1,
  combatImage: {
    image,
    position: 'arc',
  },
};

const swarmBite: Technique = {
  name: 'Swarm Bite',
  icon: swarmBiteIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.8,
        stat: 'power',
      },
    },
    {
      kind: 'buffTarget',
      buff: beeSwarmBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const stingerRush: Technique = {
  name: 'Stinger Rush',
  icon: beeSwarmIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.2,
        stat: 'power',
      },
    },
  ],
};

export const stoneBee: EnemyEntity = {
  name: 'Stone bee',
  image: image,
  imageScale: 1,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  realm: 'coreFormation',
  realmProgress: 'Middle',
  difficulty: 'medium',
  battleLength: 'medium',
  spawnRoar: 'GrowlDrone',
  hideFromCompendium: true,
  stances: [
    {
      name: 'swarm',
      techniques: [swarmBite, stingerRush, stingerRush, stingerRush, swarmBite, stingerRush],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'swarm',
    },
  ],
  rotationOverrides: [],
  drops: [
    {
      item: coreFragment,
      chance: 1,
      amount: 1,
    },
  ],
};

// Visuals: Stone Bee Realmbreaker, a massive stone-bodied bee, grey and gold shell, broad wings, heavy stinger, stone bee, rock wasp, mineral hornet
export const stoneBeeRealmbreaker: EnemyEntity = {
  name: 'Stone bee',
  image,
  imageScale: 1,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard+',
  battleLength: 'verylong++++',
  spawnRoar: 'GrowlDrone',
  hideFromCompendium: true,
  stances: [
    {
      name: 'swarm',
      techniques: [
        swarmBite,
        stingerRush,
        stingerRush,
        swarmBite,
        stingerRush,
        stingerRush,
        swarmBite,
        stingerRush,
      ],
    },
  ],
  stanceRotation: [{ kind: 'single', stance: 'swarm' }],
  rotationOverrides: [],
  drops: [{ item: lifeFragment, amount: 1, chance: 0.5 }],
};
