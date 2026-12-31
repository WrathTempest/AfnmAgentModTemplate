import { getVitalityMultiplier } from '../../../util/battleLengthToTTK';
import image from '../../../assets/monster/shizheCollosus.png';
import defensiveImage from '../../../assets/monster/shizheCollosus-defensive.png';
import offensiveImage from '../../../assets/monster/shizheCollosus-offensive.png';
import hitImage from '../../../assets/monster/shizheCollosus-hit.png';
import { EnemyEntity } from '../../../types/entity';

import attackImg from '../../../assets/monster/techniques/attack6.png';
import attackBigImg from '../../../assets/monster/techniques/attackBig3.png';
import pauseImg from '../../../assets/monster/techniques/block1.png';
import { Technique } from '../../../types/technique';
import { smallScale } from '../../items/material/scale';
import { shardsI } from '../../items/technique/shard';
import { shizheShell } from '../../items/treasure/shizheShell';
import { spiritCoreMap } from '../../items/material/spiritCore';
import { crystallizedQi } from '../../items/material/crystallizedQi';

const attack: Technique = {
  name: 'Flashing Mandible',
  icon: attackImg,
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

const attackBig: Technique = {
  name: 'Qi Cascade',
  icon: attackBigImg,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 3,
        stat: 'power',
      },
    },
  ],
};

const pause: Technique = {
  name: 'Gather Qi',
  icon: pauseImg,
  type: 'none',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: Math.floor(300 * getVitalityMultiplier('bodyForging', 'Late')),
        stat: undefined,
      },
    },
  ],
};

export const shizheCollosus: EnemyEntity = {
  name: 'Shizhe Colossus',
  image: image,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 2,
  realm: 'bodyForging',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  battleLength: 'long',
  spawnRoar: 'GrowlLoud',
  stances: [
    {
      name: 'attack',
      techniques: [attack, attack, attack],
    },
    {
      name: 'attackBig',
      techniques: [attack, attack, attackBig],
    },
    {
      name: 'pause',
      techniques: [pause, pause, pause],
    },
  ],
  puppetStances: {
    meridianOpening: [
      { name: 'attack', techniques: [attack, attack, attack, attack] },
      { name: 'attackBig', techniques: [attack, attack, attack, attackBig] },
      { name: 'pause', techniques: [pause, pause, pause, pause] },
    ],
    qiCondensation: [
      { name: 'attack', techniques: [attack, attack, attack, attack, attack] },
      { name: 'attackBig', techniques: [attack, attack, attack, attackBig, attackBig] },
      { name: 'pause', techniques: [pause, pause, pause, pause, pause] },
    ],
    coreFormation: [
      { name: 'attack', techniques: [attack, attack, attack, attack, attack, attack] },
      { name: 'attackBig', techniques: [attack, attack, attack, attackBig, attack, attackBig] },
      { name: 'pause', techniques: [pause, pause, pause, pause, pause, pause] },
    ],
    pillarCreation: [
      { name: 'attack', techniques: [attack, attack, attack, attack, attack, attack, attack] },
      {
        name: 'attackBig',
        techniques: [attack, attack, attack, attackBig, attack, attack, attackBig],
      },
      { name: 'pause', techniques: [pause, pause, pause, pause, pause, pause, pause] },
    ],
    lifeFlourishing: [
      {
        name: 'attack',
        techniques: [attack, attack, attack, attack, attack, attack, attack, attack],
      },
      {
        name: 'attackBig',
        techniques: [attack, attack, attack, attackBig, attack, attack, attackBig, attackBig],
      },
      { name: 'pause', techniques: [pause, pause, pause, pause, pause, pause, pause, pause] },
    ],
    worldShaping: [
      {
        name: 'attack',
        techniques: [attack, attack, attack, attack, attack, attack, attack, attack, attack],
      },
      {
        name: 'attackBig',
        techniques: [
          attack,
          attack,
          attack,
          attackBig,
          attack,
          attack,
          attackBig,
          attack,
          attackBig,
        ],
      },
      {
        name: 'pause',
        techniques: [pause, pause, pause, pause, pause, pause, pause, pause, pause],
      },
    ],
    innerGenesis: [
      {
        name: 'attack',
        techniques: [
          attack,
          attack,
          attack,
          attack,
          attack,
          attack,
          attack,
          attack,
          attack,
          attack,
        ],
      },
      {
        name: 'attackBig',
        techniques: [
          attack,
          attack,
          attack,
          attackBig,
          attack,
          attack,
          attackBig,
          attack,
          attack,
          attackBig,
        ],
      },
      {
        name: 'pause',
        techniques: [pause, pause, pause, pause, pause, pause, pause, pause, pause, pause],
      },
    ],
    soulAscension: [
      {
        name: 'attack',
        techniques: [
          attack,
          attack,
          attack,
          attack,
          attack,
          attack,
          attack,
          attack,
          attack,
          attack,
          attack,
        ],
      },
      {
        name: 'attackBig',
        techniques: [
          attack,
          attack,
          attack,
          attackBig,
          attack,
          attack,
          attackBig,
          attack,
          attack,
          attackBig,
          attackBig,
        ],
      },
      {
        name: 'pause',
        techniques: [pause, pause, pause, pause, pause, pause, pause, pause, pause, pause, pause],
      },
    ],
  },
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack',
    },
    {
      kind: 'single',
      stance: 'pause',
    },
    {
      kind: 'single',
      stance: 'attackBig',
    },
  ],
  rotationOverrides: [],
  drops: [
    {
      item: spiritCoreMap.bodyForging,
      chance: 1,
      amount: 1,
    },
    {
      item: shizheShell,
      chance: 1,
      amount: 1,
    },
    {
      item: crystallizedQi,
      chance: 0.4,
      amount: 1,
    },
    {
      item: smallScale,
      chance: 0.6,
      amount: 1,
    },
    ...shardsI.map((e) => ({
      item: e,
      chance: 0.4,
      amount: 1,
    })),
  ],
};
