import { Buff, EnemyEntity, Technique } from '../../../types';
import { flag } from '../../../util/flag';
import { marbledClaw } from '../../items/material/claw';
import { marbledHide } from '../../items/material/hide';
import { jadeSporeling } from '../../items/material/jadeSpore';
import { spiritCoreMap } from '../../items/material/spiritCore';
import { pillarFragment } from '../../items/treasure/pillarFragment';
import image from '../../../assets/monster/JadewombMatron.png';
import offensiveImage from '../../../assets/monster/JadewombMatron-offensive.png';
import hitImage from '../../../assets/monster/JadewombMatron-hit.png';
import pollenSprayIcon from '../../../assets/monster/techniques/attack3.png';
import petalLashIcon from '../../../assets/monster/techniques/attack5.png';
import saturateIcon from '../../../assets/monster/techniques/buff3.png';
import fullBloomIcon from '../../../assets/monster/techniques/attackBig2.png';

const bloomSaturation: Buff = {
  name: 'Bloom Vulnerability',
  icon: saturateIcon,
  canStack: true,
  maxStacks: 50,
  stats: {
    vulnerability: {
      value: 3,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  stacks: 1,
};

const pollenSpray: Technique = {
  name: 'Pollen Spray',
  icon: pollenSprayIcon,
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
  ],
};

const petalLash: Technique = {
  name: 'Petal Lash',
  icon: petalLashIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 2,
        stat: 'power',
      },
    },
  ],
};

const saturate: Technique = {
  name: 'Saturate',
  icon: saturateIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffTarget',
      buff: bloomSaturation,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
};

const fullBloom: Technique = {
  name: 'Full Bloom',
  icon: fullBloomIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.4,
        stat: 'power',
        scaling: `target.${bloomSaturation.name}`,
      },
    },
    {
      kind: 'barrier',
      amount: {
        value: 0.4,
        stat: 'power',
        scaling: `target.${bloomSaturation.name}`,
      },
    },
  ],
};

// Visuals: Jadewomb Matron, a hulking jade-petalled flower-mother, broad bloom-crowned torso fused to a swollen seed-pod throne, hanging spore-sacs along her flanks, glistening green resin sheen, jade matron, bloom matron, flower-mother boss
export const jadewombMatron: EnemyEntity = {
  name: 'Jadewomb Matron',
  image: image,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1.6,
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'veryhard+++',
  battleLength: 'verylong',
  spawnRoar: 'GrowlLoud',
  stances: [
    {
      name: 'pollen',
      techniques: [
        pollenSpray,
        petalLash,
        pollenSpray,
        saturate,
        pollenSpray,
        petalLash,
        pollenSpray,
      ],
    },
    {
      name: 'bloom',
      techniques: [petalLash, pollenSpray, petalLash, fullBloom, petalLash, pollenSpray, petalLash],
    },
  ], // 7 moves
  stanceRotation: [
    {
      kind: 'single',
      stance: 'pollen',
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: `target.${flag(bloomSaturation.name)} >= 10`,
      stance: 'bloom',
      repeatable: true,
    },
  ],
  drops: [
    {
      item: pillarFragment,
      amount: 1,
      chance: 0.7,
    },
    {
      item: spiritCoreMap.pillarCreation,
      amount: 1,
      chance: 1,
    },
    {
      item: marbledHide,
      amount: 1,
      chance: 0.5,
    },
    {
      item: marbledClaw,
      amount: 1,
      chance: 0.5,
    },
    {
      item: jadeSporeling,
      amount: 2,
      chance: 1,
    },
  ],
};
