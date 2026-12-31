import { Buff, EnemyEntity, Technique } from '../../../types';
import { flag } from '../../../util/flag';
import { marbledBone } from '../../items/material/bone';
import { marbledHide } from '../../items/material/hide';
import { pillarFragment } from '../../items/treasure/pillarFragment';
import image from '../../../assets/monster/Bloom-TouchedReaver.png';
import offensiveImage from '../../../assets/monster/Bloom-TouchedReaver-offensive.png';
import hitImage from '../../../assets/monster/Bloom-TouchedReaver-hit.png';
import icon from '../../../assets/monster/techniques/attack1.png';
import jadeEdgeCutIcon from '../../../assets/monster/techniques/attack3.png';
import carapaceSnapIcon from '../../../assets/monster/techniques/block1.png';
import witherSlashIcon from '../../../assets/monster/techniques/attackBig2.png';
import { jadeSporeling } from '../../items/material/jadeSpore';

const bloomSaturation: Buff = {
  name: 'Bloomed Sickness',
  icon: icon,
  canStack: true,
  stats: {
    weakness: {
      value: 1,
      stat: undefined,
      scaling: 'stacks',
      max: {
        value: 30,
        stat: undefined,
      },
    },
  },
  stacks: 1,
};

const crystallinePresence: Buff = {
  name: 'Crystalline Presence',
  icon: icon,
  canStack: true,
  stats: {
    power: {
      value: 0.01,
      stat: 'power',
      scaling: 'stacks',
      max: {
        value: 1,
        stat: 'power',
      },
    },
  },
  stacks: 1,
};

const jadeEdgeCut: Technique = {
  name: 'Jade-Edge Cut',
  icon: jadeEdgeCutIcon,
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
      buff: bloomSaturation,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'buffSelf',
      buff: crystallinePresence,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const carapaceSnap: Technique = {
  name: 'Carapace Snap',
  icon: carapaceSnapIcon,
  type: 'none',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 0.6,
        stat: 'power',
      },
    },
  ],
};

const witherSlash: Technique = {
  name: 'Wither Slash',
  icon: witherSlashIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.5,
        stat: 'power',
      },
    },
    {
      kind: 'buffTarget',
      buff: bloomSaturation,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'buffSelf',
      buff: crystallinePresence,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

// Visuals: Bloom-Touched Reaver, a road bandit, mismatched salvaged Yu Mai plate, crystalline jade fused at the wrists and along one side of the jaw, jagged jade-veined sword, jade bandit, crystal bandit, bloom-touched cultivator
export const bloomTouchedReaver: EnemyEntity = {
  name: 'Bloom-Touched Reaver',
  image: image,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'pillarCreation',
  realmProgress: 'Early',
  difficulty: 'mediumhard',
  battleLength: 'medium',
  stances: [
    {
      name: 'soak',
      techniques: [
        jadeEdgeCut,
        jadeEdgeCut,
        carapaceSnap,
        jadeEdgeCut,
        carapaceSnap,
        jadeEdgeCut,
        witherSlash,
      ],
    },
    {
      name: 'press',
      techniques: [
        witherSlash,
        jadeEdgeCut,
        jadeEdgeCut,
        carapaceSnap,
        witherSlash,
        jadeEdgeCut,
        witherSlash,
      ],
    },
  ], // 7 moves
  stanceRotation: [
    {
      kind: 'single',
      stance: 'soak',
    },
    {
      kind: 'single',
      stance: 'press',
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      stance: 'press',
      condition: `${flag(crystallinePresence.name)} >= 10`,
      repeatable: true,
    },
  ],
  spawnRoar: 'GrowlBark',
  drops: [
    {
      item: pillarFragment,
      amount: 1,
      chance: 0.7,
    },
    {
      item: marbledBone,
      amount: 1,
      chance: 0.5,
    },
    {
      item: marbledHide,
      amount: 1,
      chance: 0.5,
    },
    {
      item: jadeSporeling,
      amount: 1,
      chance: 1,
    },
  ],
};
