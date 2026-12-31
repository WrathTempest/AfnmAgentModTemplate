import { Buff, EnemyEntity, Technique } from '../../../types';
import { flag } from '../../../util/flag';
import { spiritCoreMap } from '../../items/material/spiritCore';
import { pillarFragment } from '../../items/treasure/pillarFragment';
import image from '../../../assets/monster/Fengjiao.png';
import offensiveImage from '../../../assets/monster/Fengjiao-offensive.png';
import hitImage from '../../../assets/monster/Fengjiao-hit.png';
import intensifyingFlameIcon from '../../../assets/monster/techniques/buffBig.png';
import flameNourishmentIcon from '../../../assets/monster/techniques/buff1.png';
import heatwavesIcon from '../../../assets/monster/techniques/buff2.png';
import undyingFlameIcon from '../../../assets/monster/techniques/buff3.png';
import explosiveHeatIcon from '../../../assets/monster/techniques/buffBig2.png';
import unstableHeatIcon from '../../../assets/monster/techniques/buff4.png';
import flameLashIcon from '../../../assets/monster/techniques/attack1.png';
import flameWallIcon from '../../../assets/monster/techniques/block1.png';
import intensifyingFlameTechIcon from '../../../assets/monster/techniques/attack2.png';
import consumeFlameIcon from '../../../assets/monster/techniques/buff5.png';
import spreadHeatIcon from '../../../assets/monster/techniques/buff6.png';

const intensifyingFlameBuff: Buff = {
  name: 'Intensifying Flame',
  icon: intensifyingFlameIcon,
  canStack: true,
  stats: undefined,
  maxStacks: 10,
  flag: `flameBuffFlag`,
  tooltip: `At the start of each round if stacks are <num>10</num> then lose both {roundStart.[0].amount} health as <name>Disruption Damage</name> then {roundStart.[1].amount} health. Then reset stacks to <num>1</num>.<br>Gain a stack each time direct health damage is received.`,
  onRoundStartEffects: [
    {
      kind: 'damageSelf',
      condition: {
        kind: 'buff',
        buff: 'self',
        mode: 'equal',
        count: 10,
      },
      amount: {
        value: 6,
        stat: 'power',
      },
      damageType: 'disruption',
    },
    {
      kind: 'damageSelf',
      condition: {
        kind: 'buff',
        buff: 'self',
        mode: 'equal',
        count: 10,
      },
      amount: {
        value: 3,
        stat: 'power',
      },
    },
    {
      kind: 'consumeSelf',
      condition: {
        kind: 'buff',
        buff: 'self',
        mode: 'equal',
        count: 10,
      },
      buff: 'Intensifying Flame',
      amount: {
        value: 1,
        stat: undefined,
        scaling: `flameBuffFlag`,
      },
    },
  ],
  triggeredBuffEffects: [
    {
      trigger: 'takeDamage',
      effects: [
        {
          kind: 'add',
          amount: {
            value: 1,
            stat: undefined,
          },
        },
      ],
    },
  ],
  stacks: 1,
};

const flameNourishment: Buff = {
  name: 'Flame Nourishment',
  icon: flameNourishmentIcon,
  canStack: true,
  stats: {
    power: {
      value: 0.02,
      stat: 'power',
      scaling: 'stacks',
    },
    maxhp: {
      value: 0.02,
      stat: 'maxhp',
      scaling: 'stacks',
    },
  },
  onRoundEffects: [
    {
      kind: 'heal',
      amount: {
        value: 1.5,
        stat: 'power',
        scaling: 'stacks',
      },
    },
  ],
  stacks: 1,
};

const heatwaves: Buff = {
  name: 'Heatwaves',
  icon: heatwavesIcon,
  canStack: true,
  stats: undefined,
  onRoundEffects: [
    {
      kind: 'damageSelf',
      amount: {
        value: 0.5,
        stat: 'power',
        scaling: 'stacks',
      },
    },
    {
      kind: 'add',
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
};

const undyingFlame: Buff = {
  name: 'Undying Flame',
  icon: undyingFlameIcon,
  canStack: false,
  stats: undefined,
  tooltip: `Upon receiving fatal damage restore health to <num>40%</num> of max health and become immune to all damage except <name>True Damage</name> until the end of the round. Then, remove this buff.`,
  endurePercent: 0.4,
  stacks: 1,
};

const explosiveHeat: Buff = {
  name: 'Explosive Heat',
  icon: explosiveHeatIcon,
  canStack: true,
  stats: {
    power: {
      value: 0.75,
      stat: 'power',
    },
  },
  onRoundEffects: [
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
};

const flameLash: Technique = {
  name: 'Flame Lash',
  icon: flameLashIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.9,
        stat: 'power',
      },
    },
  ],
};

const flameWall: Technique = {
  name: 'Flame Wall',
  icon: flameWallIcon,
  type: 'none',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 2.1,
        stat: 'power',
      },
    },
  ],
};

const intensifyingFlame: Technique = {
  name: 'Intensifying Flame',
  icon: intensifyingFlameTechIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.4,
        stat: 'power',
      },
    },
    {
      kind: 'buffTarget',
      buff: intensifyingFlameBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const consumeFlame: Technique = {
  name: 'Consume Flame',
  icon: consumeFlameIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: flameNourishment,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const spreadHeat: Technique = {
  name: 'Spread Heat',
  icon: spreadHeatIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffTarget',
      buff: heatwaves,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const unstableHeat: Buff = {
  name: 'Unstable Heat',
  icon: unstableHeatIcon,
  canStack: false,
  stats: undefined,
  tooltip: `Unstable flame energy that will erupt and add {buffSelf.amount} of {buffSelf.buff} upon triggering <name>Undying Flame</name>.`,
  beforeTechniqueEffects: [
    {
      kind: 'buffSelf',
      condition: {
        kind: 'condition',
        condition: `${flag(undyingFlame.name)} == 0  && ${flag(explosiveHeat.name)} == 0`,
      },
      buff: explosiveHeat,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
    {
      kind: 'negate',
      condition: {
        kind: 'condition',
        condition: `${flag(undyingFlame.name)} == 0  && ${flag(explosiveHeat.name)} > 0`,
      },
    },
  ],
  stacks: 1,
};

export const fengjiao: EnemyEntity = {
  name: 'Fengjiao',
  image,
  offensiveImage: { image: offensiveImage }, // this guy a FLAME SPIRIT
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'veryhard++',
  battleLength: 'verylong',
  stances: [
    {
      name: 'firstRound',
      techniques: [
        spreadHeat,
        flameWall,
        flameLash,
        flameWall,
        intensifyingFlame,
        flameLash,
        flameWall,
      ],
    },
    {
      name: 'damageHeavy',
      techniques: [flameWall, flameLash, flameLash, flameLash, flameWall, flameLash, consumeFlame],
    },
    {
      name: 'defensiveHeavy',
      techniques: [
        flameWall,
        flameWall,
        flameLash,
        consumeFlame,
        flameWall,
        flameWall,
        consumeFlame,
      ],
    },
  ], //7 moves
  stanceRotation: [
    {
      kind: 'random',
      stances: ['damageHeavy', 'defensiveHeavy'],
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: `1`,
      stance: `firstRound`,
    },
  ],
  spawnRoar: 'GrowlBark', //come back and change these per creature
  spawnCondition: {
    hpMult: 1,
    buffs: [undyingFlame, unstableHeat],
  },
  drops: [
    {
      item: pillarFragment,
      amount: 1,
      chance: 1,
    },
    {
      item: spiritCoreMap.pillarCreation,
      amount: 1,
      chance: 0.7,
    },
  ],
};

export const furiousFengjiao: EnemyEntity = {
  ...fengjiao,
  name: 'Furious ' + fengjiao.name,
  imageScale: 1.4,
  statMultipliers: {
    power: 2.5,
    hp: 2.5,
  },
  drops: [
    {
      item: spiritCoreMap.pillarCreation,
      chance: 1,
      amount: 2,
    },
    {
      item: pillarFragment,
      chance: 1,
      amount: 3,
    },
  ],
};
