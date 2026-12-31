import { EnemyEntity } from '../../../types/entity';
import { Technique } from '../../../types/technique';

import attackIcon from '../../../assets/monster/techniques/attack1.png';
import attackBigIcon from '../../../assets/monster/techniques/attackBig.png';
import buffIcon from '../../../assets/monster/techniques/buff1.png';
import buff3Icon from '../../../assets/monster/techniques/buff3.png';
import blockIcon from '../../../assets/monster/techniques/block1.png';
import { flag } from '../../../util/flag';

import image from '../../../assets/monster/stormheartTempest.png';
import defensiveImage from '../../../assets/monster/stormheartTempest-defensive.png';
import offensiveImage from '../../../assets/monster/stormheartTempest-offensive.png';
import hitImage from '../../../assets/monster/stormheartTempest-hit.png';
import { coreFragment } from '../../items/treasure/coreFragment';
import { hardBone } from '../../items/material/bone';
import { arcWisp } from '../../items/material/arcWisp';
import { spiritCoreMap } from '../../items/material/spiritCore';
import { thunderAspect } from '../../techniques/cloud/cloud';

const gatheringClouds: Technique = {
  name: 'Gathering Clouds',
  icon: buffIcon,
  type: 'cloud',
  effects: [
    {
      kind: 'buffSelf',
      buff: thunderAspect,
      amount: { value: 2, stat: undefined },
    },
  ],
};

const mistVeil: Technique = {
  name: 'Mist Veil',
  icon: blockIcon,
  type: 'cloud',
  effects: [
    {
      kind: 'barrier',
      amount: { value: 0.5, stat: 'power' },
    },
    {
      kind: 'buffSelf',
      buff: thunderAspect,
      amount: { value: 1, stat: undefined },
    },
  ],
};

const staticDischarge: Technique = {
  name: 'Static Discharge',
  icon: attackIcon,
  type: 'cloud',
  effects: [
    {
      kind: 'damage',
      amount: { value: 0.15, stat: 'power', scaling: thunderAspect.name },
    },
  ],
};

const thunderbolt: Technique = {
  name: 'Thunderbolt',
  icon: attackBigIcon,
  type: 'cloud',
  effects: [
    {
      kind: 'damage',
      amount: { value: 2, stat: 'power' },
    },
  ],
};

const stormSurge: Technique = {
  name: 'Storm Surge',
  icon: buff3Icon,
  type: 'cloud',
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Storm Surge',
        icon: buff3Icon,
        stats: { power: { value: 0.5, stat: 'power' } },
        onRoundEffects: [{ kind: 'add', amount: { value: -1, stat: undefined } }],
        canStack: true,
        stacks: 1,
      },
      amount: { value: 3, stat: undefined },
    },
  ],
};

const tempestUnleashed: Technique = {
  name: 'Tempest Unleashed',
  icon: attackBigIcon,
  type: 'cloud',
  effects: [
    {
      kind: 'damage',
      amount: { value: 0.4, stat: 'power', scaling: thunderAspect.name },
    },
  ],
};

export const stormheartTempest: EnemyEntity = {
  name: 'Stormheart Tempest',
  image,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 2,
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'medium+',
  battleLength: 'verylong+',
  statMultipliers: { hp: 2, power: 1.4 },
  stances: [
    {
      name: 'Brewing Storm',
      techniques: [
        gatheringClouds,
        mistVeil,
        gatheringClouds,
        staticDischarge,
        gatheringClouds,
        mistVeil,
      ],
    },
    {
      name: 'Growing Tempest',
      techniques: [
        gatheringClouds,
        thunderbolt,
        staticDischarge,
        mistVeil,
        stormSurge,
        thunderbolt,
      ],
    },
    {
      name: 'Raging Maelstrom',
      techniques: [
        tempestUnleashed,
        thunderbolt,
        stormSurge,
        staticDischarge,
        thunderbolt,
        tempestUnleashed,
      ],
    },
  ],
  puppetStances: {
    pillarCreation: [
      {
        name: 'Brewing Storm',
        techniques: [
          gatheringClouds,
          mistVeil,
          gatheringClouds,
          staticDischarge,
          gatheringClouds,
          gatheringClouds,
          mistVeil,
        ],
      },
      {
        name: 'Growing Tempest',
        techniques: [
          gatheringClouds,
          thunderbolt,
          staticDischarge,
          mistVeil,
          stormSurge,
          staticDischarge,
          thunderbolt,
        ],
      },
      {
        name: 'Raging Maelstrom',
        techniques: [
          tempestUnleashed,
          thunderbolt,
          stormSurge,
          staticDischarge,
          thunderbolt,
          thunderbolt,
          tempestUnleashed,
        ],
      },
    ],
    lifeFlourishing: [
      {
        name: 'Brewing Storm',
        techniques: [
          gatheringClouds,
          mistVeil,
          gatheringClouds,
          staticDischarge,
          gatheringClouds,
          gatheringClouds,
          mistVeil,
          mistVeil,
        ],
      },
      {
        name: 'Growing Tempest',
        techniques: [
          gatheringClouds,
          thunderbolt,
          staticDischarge,
          mistVeil,
          stormSurge,
          staticDischarge,
          stormSurge,
          thunderbolt,
        ],
      },
      {
        name: 'Raging Maelstrom',
        techniques: [
          tempestUnleashed,
          thunderbolt,
          stormSurge,
          staticDischarge,
          thunderbolt,
          thunderbolt,
          stormSurge,
          tempestUnleashed,
        ],
      },
    ],
    worldShaping: [
      {
        name: 'Brewing Storm',
        techniques: [
          gatheringClouds,
          mistVeil,
          gatheringClouds,
          staticDischarge,
          gatheringClouds,
          gatheringClouds,
          mistVeil,
          staticDischarge,
          mistVeil,
        ],
      },
      {
        name: 'Growing Tempest',
        techniques: [
          gatheringClouds,
          thunderbolt,
          staticDischarge,
          mistVeil,
          stormSurge,
          staticDischarge,
          stormSurge,
          thunderbolt,
          thunderbolt,
        ],
      },
      {
        name: 'Raging Maelstrom',
        techniques: [
          tempestUnleashed,
          thunderbolt,
          stormSurge,
          staticDischarge,
          thunderbolt,
          thunderbolt,
          stormSurge,
          tempestUnleashed,
          tempestUnleashed,
        ],
      },
    ],
    innerGenesis: [
      {
        name: 'Brewing Storm',
        techniques: [
          gatheringClouds,
          mistVeil,
          gatheringClouds,
          staticDischarge,
          gatheringClouds,
          gatheringClouds,
          mistVeil,
          staticDischarge,
          gatheringClouds,
          mistVeil,
        ],
      },
      {
        name: 'Growing Tempest',
        techniques: [
          gatheringClouds,
          thunderbolt,
          staticDischarge,
          mistVeil,
          stormSurge,
          staticDischarge,
          stormSurge,
          thunderbolt,
          staticDischarge,
          thunderbolt,
        ],
      },
      {
        name: 'Raging Maelstrom',
        techniques: [
          tempestUnleashed,
          thunderbolt,
          stormSurge,
          staticDischarge,
          thunderbolt,
          thunderbolt,
          stormSurge,
          tempestUnleashed,
          thunderbolt,
          tempestUnleashed,
        ],
      },
    ],
    soulAscension: [
      {
        name: 'Brewing Storm',
        techniques: [
          gatheringClouds,
          mistVeil,
          gatheringClouds,
          staticDischarge,
          gatheringClouds,
          gatheringClouds,
          mistVeil,
          staticDischarge,
          gatheringClouds,
          mistVeil,
          mistVeil,
        ],
      },
      {
        name: 'Growing Tempest',
        techniques: [
          gatheringClouds,
          thunderbolt,
          staticDischarge,
          mistVeil,
          stormSurge,
          staticDischarge,
          stormSurge,
          thunderbolt,
          staticDischarge,
          stormSurge,
          thunderbolt,
        ],
      },
      {
        name: 'Raging Maelstrom',
        techniques: [
          tempestUnleashed,
          thunderbolt,
          stormSurge,
          staticDischarge,
          thunderbolt,
          thunderbolt,
          stormSurge,
          tempestUnleashed,
          thunderbolt,
          stormSurge,
          tempestUnleashed,
        ],
      },
    ],
  },
  stanceRotation: [{ kind: 'single', stance: 'Brewing Storm' }],
  rotationOverrides: [
    {
      kind: 'single',
      condition: `${flag(thunderAspect.name)} >= 20`,
      stance: 'Raging Maelstrom',
      repeatable: true,
    },
    {
      kind: 'single',
      condition: `${flag(thunderAspect.name)} >= 10`,
      stance: 'Growing Tempest',
      repeatable: true,
    },
  ],
  drops: [
    {
      item: arcWisp,
      chance: 1,
      amount: 1,
    },
    {
      item: spiritCoreMap.coreFormation,
      chance: 1,
      amount: 1,
    },
    {
      item: hardBone,
      chance: 1,
      amount: 5,
    },
    {
      item: coreFragment,
      chance: 1,
      amount: 6,
    },
  ],
};
