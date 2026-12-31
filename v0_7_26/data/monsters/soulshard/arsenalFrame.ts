import { lifeFragment } from '../../items/treasure/lifeFragment';
// Archetype: Build and Consume.
// Concept: A forge spirit that has cohered around scrap metal. Inherits the
// Mad Forge Spirit's self-damage thread, layered with a heating/venting cycle:
// two rounds of building Slag Heat, then a venting round that consumes it for
// big damage at the cost of more self-damage. Counterplay: burst during heating
// (the safer phase), brace through venting.
import { EnemyEntity } from '../../../types/entity';
import { Buff } from '../../../types/buff';
import { Technique } from '../../../types/technique';

import image from '../../../assets/monster/slagWraith.png';
import defensiveImage from '../../../assets/monster/slagWraith-defensive.png';
import offensiveImage from '../../../assets/monster/slagWraith-offensive.png';
import hitImage from '../../../assets/monster/slagWraith-hit.png';

import strikeIcon from '../../../assets/monster/techniques/attack3.png';
import bellowIcon from '../../../assets/monster/techniques/buff2.png';
import burstIcon from '../../../assets/monster/techniques/attack4.png';

const slagHeat: Buff = {
  name: 'Slag Heat',
  icon: burstIcon,
  canStack: true,
  stats: {
    power: {
      value: 0.02,
      stat: 'power',
      scaling: 'stacks',
    },
  },
  stacks: 1,
};

const slagStrike: Technique = {
  name: 'Slag Strike',
  icon: strikeIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1,
        stat: 'power',
      },
    },
    {
      kind: 'damageSelf',
      amount: {
        value: 0.08,
        stat: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: slagHeat,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const forgeBellow: Technique = {
  name: 'Forge Bellow',
  icon: bellowIcon,
  type: 'none',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 1,
        stat: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: slagHeat,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const slagBurst: Technique = {
  name: 'Slag Burst',
  icon: burstIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.5,
        stat: 'power',
        scaling: slagHeat.name,
      },
    },
    {
      kind: 'consumeSelf',
      buff: slagHeat,
      amount: {
        value: 4,
        stat: undefined,
      },
    },
    {
      kind: 'damageSelf',
      amount: {
        value: 0.2,
        stat: 'power',
      },
    },
  ],
};

export const arsenalFrame: EnemyEntity = {
  name: 'Slag Wraith',
  image,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'lifeFlourishing',
  realmProgress: 'Early',
  difficulty: 'hard',
  battleLength: 'long',
  shardMult: 0,
  stances: [
    {
      name: 'heating',
      techniques: [
        slagStrike,
        slagStrike,
        forgeBellow,
        slagStrike,
        forgeBellow,
        slagStrike,
        slagStrike,
        slagStrike,
      ],
    },
    {
      name: 'venting',
      techniques: [
        slagStrike,
        slagBurst,
        forgeBellow,
        slagBurst,
        slagStrike,
        slagBurst,
        slagStrike,
        slagStrike,
      ],
    },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'heating' },
    { kind: 'single', stance: 'heating' },
    { kind: 'single', stance: 'venting' },
  ],
  rotationOverrides: [],
  drops: [{ item: lifeFragment, amount: 1, chance: 0.5 }],
};
