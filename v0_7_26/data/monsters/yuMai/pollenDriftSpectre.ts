import { lifeFragment } from '../../items/treasure/lifeFragment';
import { Buff, EnemyEntity, Technique } from '../../../types';
import image from '../../../assets/monster/Pollen-DriftSpectre.png';
import offensiveImage from '../../../assets/monster/Pollen-DriftSpectre-offensive.png';
import hitImage from '../../../assets/monster/Pollen-DriftSpectre-hit.png';
import pollenLashIcon from '../../../assets/monster/techniques/attack1.png';
import driftReekIcon from '../../../assets/monster/techniques/buff1.png';

const bloomReek: Buff = {
  name: 'Bloom Reek',
  icon: driftReekIcon,
  canStack: true,
  stats: {
    weakness: {
      value: 3,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  stacks: 1,
};

const pollenLash: Technique = {
  name: 'Pollen Lash',
  icon: pollenLashIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.9,
        stat: 'power',
      },
    },
  ],
};

const driftReek: Technique = {
  name: 'Drift Reek',
  icon: driftReekIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.5,
        stat: 'power',
      },
    },
    {
      kind: 'buffTarget',
      buff: bloomReek,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

// Visuals: Pollen-Drift Spectre, a floating wisp of jade spores in a humanoid drift, no solid body, faint glowing core, trailing petals, jade spectre, bloom spirit, pollen wraith
export const pollenDriftSpectreV: EnemyEntity = {
  name: 'Pollen-Drift Spectre',
  image: image,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'pillarCreation',
  realmProgress: 'Early',
  difficulty: 'hard',
  battleLength: 'medium',
  spawnRoar: 'GrowlGrind',
  stances: [
    {
      name: 'attack',
      techniques: [
        pollenLash,
        pollenLash,
        pollenLash,
        driftReek,
        pollenLash,
        pollenLash,
        pollenLash,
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

export const pollenDriftSpectreVI: EnemyEntity = {
  ...pollenDriftSpectreV,
  realm: 'lifeFlourishing',
  drops: [...pollenDriftSpectreV.drops, { item: lifeFragment, amount: 1, chance: 0.5 }],
  stances: [
    {
      name: 'attack',
      techniques: [
        pollenLash,
        pollenLash,
        pollenLash,
        driftReek,
        pollenLash,
        pollenLash,
        pollenLash,
        pollenLash,
      ],
    },
  ], // 8 moves
};
