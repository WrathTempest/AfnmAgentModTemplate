import { lifeFragment } from '../../items/treasure/lifeFragment';
import { progenitorStyle } from './progenitorStyle';
import { EnemyEntity } from '../../../types/entity';
import { stormfront } from '../../techniques/cloud/spirit/stormfront';

import image from '../../../assets/monster/diaoGianEcho.png';
import supportImage from '../../../assets/monster/diaoGianEcho-support.png';
import defensiveImage from '../../../assets/monster/diaoGianEcho-defensive.png';
import utilityImage from '../../../assets/monster/diaoGianEcho-utility.png';
import aggressiveImage from '../../../assets/monster/diaoGianEcho-aggressive.png';
import offensiveImage from '../../../assets/monster/diaoGianEcho-offensive.png';
import hitImage from '../../../assets/monster/diaoGianEcho-hit.png';
import { suppressingGale } from '../../techniques/cloud/2/suppressingGale';
import { flashStorm } from '../../techniques/cloud/3/flashStorm';
import { greaterCloudTalismanV } from '../../items/talisman/cloudTalisman';
import { bottledStorm } from '../../techniques/cloud/4/bottledStorm';
import { buildingStorm } from '../../techniques/cloud/1/buildingStorm';
import { lingeringSpiritDew } from '../../techniques/cloud/2/lingeringSpiritDew';
import { galeShroud } from '../../techniques/cloud/2/galeShroud';
import { creepingFrost } from '../../techniques/cloud/5/creepingFrost';
import { risingGale } from '../../techniques/cloud/3/risingGale';
import { crushingDownpour } from '../../techniques/cloud/3/crushingDownpour';
import { stormAscension } from '../../techniques/cloud/spirit/6/stormAscension';
import { supercellCyclone } from '../../techniques/cloud/3/supercellCyclone';
import { stormSeed } from '../../techniques/cloud/6/stormSeed';
import { stormSurgeGenerator } from '../../techniques/cloud/5/stormSurgeGenerator';
import { staticCharge } from '../../techniques/cloud/5/staticCharge';
import { shockSurge } from '../../techniques/cloud/6/shockSurge';
import { fulguration } from '../../techniques/cloud/5/fulguration';
import { ballLightning } from '../../techniques/cloud/2/ballLightning';
import { cracklingShield } from '../../techniques/cloud/2/cracklingShield';

export const diaoGianEcho: EnemyEntity = {
  name: 'Echo of Diao Gian',
  image: image,
  supportImage: { image: supportImage },
  defensiveImage: { image: defensiveImage },
  utilityImage: { image: utilityImage },
  aggressiveImage: { image: aggressiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1.2,
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'veryhard++++',
  battleLength: 'verylong+',
  shardMult: 0,
  isCharacter: true,
  qiDroplets: 19,
  ...progenitorStyle('pillarCreation', {
    stances: [
      {
        name: 'Opener',
        techniques: [
          'Bottled Storm',
          'Crushing Downpour',
          'Wind Wall',
          'Charged Mist',
          'Tailwind',
          'Lingering Spirit Dew',
          'Howling Wall',
        ],
        stanceRule: {
          kind: 'opener',
          position: 0,
        },
      },
      {
        name: 'Second rotation',
        techniques: [
          'Headwind',
          'Building Storm',
          'Wind Wall',
          'Attunded Winds',
          'Ball Lightning',
          'Static Charge',
          'Howling Wall',
        ],
        stanceRule: {
          kind: 'rotation',
          position: 0,
        },
      },
      {
        name: 'Second rotation',
        techniques: [
          'Headwind',
          'Building Storm',
          'Gale Shroud',
          'Suppressing Gale',
          'Lightning Strike',
          'Crackling Shield',
          'Megavolt',
        ],
        stanceRule: {
          kind: 'rotation',
          position: 1,
        },
      },
      {
        name: 'Second rotation',
        techniques: [
          'Headwind',
          'Building Storm',
          'Gale Shroud',
          'Drenching Downpour',
          'Slipstream',
          'Static Charge',
          'Megavolt',
        ],
        stanceRule: {
          kind: 'rotation',
          position: 2,
        },
      },
      {
        name: 'Second rotation',
        techniques: [
          'Headwind',
          'Building Storm',
          'Rising Gale',
          'Shocking Residue',
          'Zephyr Ward',
          'Wind Cutter',
          'Howling Wall',
        ],
        stanceRule: {
          kind: 'rotation',
          position: 3,
        },
      },
    ],
  }),
  clothing: { name: 'Diao Gian Sash S (V)' },
  statMultipliers: { hp: 1, power: 1.01 },
  drops: [],
  artefacts: [],
  talismans: [greaterCloudTalismanV],
  pills: [],
  spawnCondition: {
    buffs: [
      {
        name: 'Progenitor Resistance',
        icon: image,
        canStack: true,
        stats: {
          dr: {
            value: 100,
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
        stacks: 3,
      },
    ],
    hpMult: 1,
  },
};

export const diaoGianEchoVI: EnemyEntity = {
  name: 'Echo of Diao Gian',
  image: image,
  supportImage: { image: supportImage },
  defensiveImage: { image: defensiveImage },
  utilityImage: { image: utilityImage },
  aggressiveImage: { image: aggressiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1.2,
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'medium',
  battleLength: 'verylong++++',
  shardMult: 0,
  isCharacter: true,
  qiDroplets: 19,
  stances: [
    {
      name: 'setup1',
      techniques: [
        bottledStorm,
        stormfront,
        creepingFrost,
        crushingDownpour,
        buildingStorm,
        buildingStorm,
        stormAscension,
        supercellCyclone,
      ],
    },
    {
      name: 'setup2',
      techniques: [
        flashStorm,
        stormSeed,
        stormSurgeGenerator,
        buildingStorm,
        staticCharge,
        shockSurge,
        lingeringSpiritDew,
        supercellCyclone,
      ],
    },
    {
      name: 'attack1',
      techniques: [
        flashStorm,
        stormSeed,
        galeShroud,
        fulguration,
        staticCharge,
        risingGale,
        ballLightning,
        supercellCyclone,
      ],
    },
    {
      name: 'attack2',
      techniques: [
        flashStorm,
        stormSeed,
        suppressingGale,
        risingGale,
        shockSurge,
        lingeringSpiritDew,
        cracklingShield,
        supercellCyclone,
      ],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack1',
    },
    {
      kind: 'single',
      stance: 'attack2',
    },
  ],
  rotationOverrides: [
    {
      condition: '1',
      kind: 'single',
      stance: 'setup1',
    },
    {
      condition: '1',
      kind: 'single',
      stance: 'setup2',
    },
  ],
  drops: [{ item: lifeFragment, amount: 1, chance: 0.5 }],
  artefacts: [],
  talismans: [greaterCloudTalismanV],
  pills: [],
  spawnCondition: {
    buffs: [
      {
        name: 'Progenitor Resistance',
        icon: image,
        canStack: true,
        stats: {
          dr: {
            value: 100,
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
        stacks: 3,
      },
    ],
    hpMult: 1,
  },
};
