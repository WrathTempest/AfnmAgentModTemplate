import { lifeFragment } from '../../items/treasure/lifeFragment';
import { Buff, EnemyEntity, Technique } from '../../../types';
import image from '../../../assets/monster/VeinrootCleaver.png';
import offensiveImage from '../../../assets/monster/VeinrootCleaver-offensive.png';
import hitImage from '../../../assets/monster/VeinrootCleaver-hit.png';
import veinTapIcon from '../../../assets/monster/techniques/attack1.png';
import veinburstIcon from '../../../assets/monster/techniques/attackBig.png';
import veinOpenerIcon from '../../../assets/monster/techniques/attack2.png';
import openedVeinIcon from '../../../assets/monster/techniques/buff1.png';

const openedVein: Buff = {
  name: 'Opened Vein',
  icon: openedVeinIcon,
  canStack: true,
  stats: {
    vulnerability: {
      value: 3,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  stacks: 1,
};

const veinTap: Technique = {
  name: 'Vein Tap',
  icon: veinTapIcon,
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

const veinburst: Technique = {
  name: 'Veinburst',
  icon: veinburstIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 2.4,
        stat: 'power',
      },
    },
  ],
};

const veinOpener: Technique = {
  name: 'Vein Opener',
  icon: veinOpenerIcon,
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
      kind: 'buffTarget',
      buff: openedVein,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

// Visuals: Veinroot Cleaver, a burrowing jade-clawed crustacean, hooked oversized cleaver-claws, segmented carapace shot through with green qither veins, eyestalks, jade crab, bloom crustacean, vein lurker
export const veinrootCleaverV: EnemyEntity = {
  name: 'Veinroot Cleaver',
  image: image,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1.1,
  realm: 'pillarCreation',
  realmProgress: 'Early',
  difficulty: 'mediumhard',
  battleLength: 'medium',
  spawnRoar: 'GrowlBark',
  stances: [
    {
      name: 'attack',
      techniques: [veinTap, veinTap, veinOpener, veinburst, veinTap, veinTap, veinTap],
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

export const veinrootCleaverVI: EnemyEntity = {
  ...veinrootCleaverV,
  realm: 'lifeFlourishing',
  drops: [...veinrootCleaverV.drops, { item: lifeFragment, amount: 1, chance: 0.5 }],
  stances: [
    {
      name: 'attack',
      techniques: [veinTap, veinTap, veinOpener, veinburst, veinTap, veinTap, veinTap, veinburst],
    },
  ], // 8 moves
};
