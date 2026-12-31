import { lifeFragment } from '../../../items/treasure/lifeFragment';
import { Buff, EnemyEntity, Technique } from '../../../../types';
import soulmassImg from '../../../../assets/monster/techniques/soulmass.png';
import harnessImg from '../../../../assets/monster/techniques/buff6.png';
import blockImg from '../../../../assets/monster/techniques/block2.png';
import attackImg from '../../../../assets/monster/techniques/attackBig.png';
import debuffImg from '../../../../assets/monster/techniques/buff5.png';
import image from '../../../../assets/monster/empoweredGuimancer.png';
import defensiveImage from '../../../../assets/monster/empoweredGuimancer-defensive.png';
import offensiveImage from '../../../../assets/monster/empoweredGuimancer-offensive.png';
import hitImage from '../../../../assets/monster/empoweredGuimancer-hit.png';
import { flag } from '../../../../util/flag';

const soulWeakness: Buff = {
  name: 'Soul Weakness',
  icon: debuffImg,
  canStack: true,
  stats: {
    weakness: {
      value: 45,
      stat: undefined,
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

const soulmass: Buff = {
  name: 'Soulmass',
  icon: soulmassImg,
  canStack: true,
  stats: undefined,
  beforeTechniqueEffects: [
    {
      kind: 'damage',
      amount: {
        value: 0.5,
        stat: 'power',
      },
    },
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
  combatImage: {
    position: 'arc',
    image: soulmassImg,
    showSingleInstance: true,
    baseScale: 0.7,
    stacksScale: 0.02,
    maxScale: 1.2,
  },
};

const harnessSoulmass: Technique = {
  name: 'Harness Soulmass',
  icon: harnessImg,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: soulmass,
      amount: {
        value: 10,
        stat: undefined,
      },
    },
  ],
};

const soulShield: Technique = {
  name: 'Soul Shield',
  icon: blockImg,
  type: 'none',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 0.65,
        stat: 'power',
        scaling: 'Soulmass',
      },
    },
  ],
};

const attack: Technique = {
  name: 'Soul Blast',
  icon: attackImg,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.3,
        stat: 'power',
        scaling: 'Soulmass',
      },
    },
  ],
};

const soulSteal: Technique = {
  name: 'Soul Steal',
  icon: debuffImg,
  type: 'none',
  effects: [
    {
      kind: 'buffTarget',
      buff: soulWeakness,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
    {
      kind: 'heal',
      amount: {
        value: 0.4,
        stat: 'power',
        scaling: `${flag('target.Soul Weakness')}`,
      },
    },
  ],
};

export const buddingGuimancer: EnemyEntity = {
  name: 'Budding Guimancer',
  image: image,
  hitImage: { image: hitImage, scale: 1 },
  offensiveImage: { image: offensiveImage, scale: 1 },
  defensiveImage: { image: defensiveImage, scale: 1 },
  imageScale: 1,
  realm: 'lifeFlourishing',
  realmProgress: 'Middle',
  difficulty: 'veryhard+++',
  battleLength: 'verylong',
  shardMult: 0,
  stances: [
    {
      name: 'standard',
      techniques: [
        harnessSoulmass,
        soulShield,
        soulSteal,
        attack,
        attack,
        attack,
        soulShield,
        attack,
      ],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'standard',
    },
  ],
  rotationOverrides: [],
  drops: [{ item: lifeFragment, amount: 1, chance: 0.5 }],
};
