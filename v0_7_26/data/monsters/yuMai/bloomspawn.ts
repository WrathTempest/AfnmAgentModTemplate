import { lifeFragment } from '../../items/treasure/lifeFragment';
import { Buff, EnemyEntity, Technique } from '../../../types';
import image from '../../../assets/monster/Bloomspawn.png';
import offensiveImage from '../../../assets/monster/Bloomspawn-offensive.png';
import hitImage from '../../../assets/monster/Bloomspawn-hit.png';
import sporeStrikeIcon from '../../../assets/monster/techniques/attack1.png';
import sporeBurstIcon from '../../../assets/monster/techniques/buff1.png';

const sporeInfestation: Buff = {
  name: 'Spore Infestation',
  icon: sporeBurstIcon,
  canStack: true,
  stats: undefined,
  beforeTechniqueEffects: [
    {
      kind: 'damageSelf',
      amount: {
        value: 0.03,
        stat: 'power',
        scaling: 'stacks',
      },
    },
  ],
  stacks: 1,
};

const sporeStrike: Technique = {
  name: 'Spore Strike',
  icon: sporeStrikeIcon,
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

const sporeBurst: Technique = {
  name: 'Spore Burst',
  icon: sporeBurstIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.6,
        stat: 'power',
      },
    },
    {
      kind: 'buffTarget',
      buff: sporeInfestation,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

// Visuals: Bloomspawn, a small jade-petalled larval crawler, segmented translucent body, six clawed legs, dripping spore-sacs, jade larva, bloom grub, spore crawler
export const bloomspawnV: EnemyEntity = {
  name: 'Bloomspawn',
  image: image,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 0.8,
  realm: 'pillarCreation',
  realmProgress: 'Early',
  difficulty: 'hard',
  battleLength: 'medium',
  spawnRoar: 'GrowlGrind',
  stances: [
    {
      name: 'attack',
      techniques: [
        sporeStrike,
        sporeStrike,
        sporeStrike,
        sporeBurst,
        sporeStrike,
        sporeStrike,
        sporeStrike,
      ],
    },
  ], // 7 moves
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack',
    },
  ],
  rotationOverrides: [],
  drops: [],
};

export const bloomspawnVI: EnemyEntity = {
  ...bloomspawnV,
  realm: 'lifeFlourishing',
  drops: [...bloomspawnV.drops, { item: lifeFragment, amount: 1, chance: 0.5 }],
  stances: [
    {
      name: 'attack',
      techniques: [
        sporeStrike,
        sporeStrike,
        sporeStrike,
        sporeBurst,
        sporeStrike,
        sporeStrike,
        sporeStrike,
        sporeStrike,
      ],
    },
  ], // 8 moves
};
