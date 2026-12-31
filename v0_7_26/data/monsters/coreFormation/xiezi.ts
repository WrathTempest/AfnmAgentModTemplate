import { lifeFragment } from '../../items/treasure/lifeFragment';
import { EnemyEntity } from '../../../types/entity';

import { Technique } from '../../../types/technique';

import snipIcon from '../../../assets/monster/techniques/attack5.png';
import stingIcon from '../../../assets/monster/techniques/attack10.png';

import { Buff } from '../../../types/buff';
import { hardScale } from '../../items/material/scale';
import { hardClaw } from '../../items/material/claw';

import image from '../../../assets/monster/xiezi.png';
import offensiveImage from '../../../assets/monster/xiezi-offensive.png';
import hitImage from '../../../assets/monster/xiezi-hit.png';
import { coreFragment } from '../../items/treasure/coreFragment';

const snip: Technique = {
  name: 'Snip',
  icon: snipIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1,
        stat: 'power',
      },
    },
  ],
};

const venomBuff: Buff = {
  name: 'Venom',
  icon: stingIcon,
  canStack: true,
  stats: {
    weakness: {
      value: 2,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  beforeTechniqueEffects: [
    {
      kind: 'damageSelf',
      amount: {
        value: 0.05,
        stat: 'power',
        scaling: 'stacks',
      },
    },
  ],
  stacks: 1,
};

const sting: Technique = {
  name: 'Sting',
  icon: stingIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffTarget',
      buff: venomBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

// scorpion
export const xiezi: EnemyEntity = {
  name: 'Xiezi',
  image: image,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'coreFormation',
  realmProgress: 'Early',
  difficulty: 'medium',
  battleLength: 'medium',
  spawnRoar: 'GrowlScreech',
  stances: [
    {
      name: 'attack',
      techniques: [snip, snip, sting, snip, snip, sting],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack',
    },
  ],
  rotationOverrides: [],
  drops: [
    {
      item: coreFragment,
      chance: 1,
      amount: 1,
    },
    {
      item: hardScale,
      chance: 0.4,
      amount: 3,
    },
    {
      item: hardClaw,
      chance: 0.4,
      amount: 3,
    },
  ],
};

// Visuals: Xiezi Realmbreaker, a colossal desert scorpion, sandstone carapace, crushing pincers, arched venomous tail, giant scorpion, desert scorpion, armoured scorpion
export const xieziRealmbreaker: EnemyEntity = {
  name: 'Xiezi',
  image,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'hard',
  battleLength: 'verylong',
  spawnRoar: 'GrowlScreech',
  hideFromCompendium: true,
  stances: [
    {
      name: 'attack',
      techniques: [snip, snip, sting, snip, snip, sting, snip, sting],
    },
  ],
  stanceRotation: [{ kind: 'single', stance: 'attack' }],
  rotationOverrides: [],
  drops: [{ item: lifeFragment, amount: 1, chance: 0.5 }],
};
