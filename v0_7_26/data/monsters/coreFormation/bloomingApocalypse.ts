import { EnemyEntity } from '../../../types/entity';
import { Technique } from '../../../types/technique';

import attackIcon from '../../../assets/monster/techniques/attack1.png';
import attackBigIcon from '../../../assets/monster/techniques/attackBig.png';
import buff2Icon from '../../../assets/monster/techniques/buff2.png';
import debuffIcon from '../../../assets/monster/techniques/buff5.png';
import blockIcon from '../../../assets/monster/techniques/block1.png';
import {
  fragrantBlossom,
  ironBlossom,
  razorBlossom,
  fatalFlora,
} from '../../techniques/blossom/blossom';
import { flag } from '../../../util/flag';

import image from '../../../assets/monster/bloomingApocalypse.png';
import defensiveImage from '../../../assets/monster/bloomingApocalypse-defensive.png';
import offensiveImage from '../../../assets/monster/bloomingApocalypse-offensive.png';
import hitImage from '../../../assets/monster/bloomingApocalypse-hit.png';
import { coreFragment } from '../../items/treasure/coreFragment';
import { thickFur } from '../../items/material/fur';
import { petalOfDevastation } from '../../items/material/petalOfDevastation';
import { spiritCoreMap } from '../../items/material/spiritCore';

const petalStorm: Technique = {
  name: 'Petal Storm',
  icon: attackIcon,
  type: 'blossom',
  effects: [
    {
      kind: 'damage',
      amount: { value: 1, stat: 'power' },
    },
    {
      kind: 'buffSelf',
      buff: fragrantBlossom,
      amount: { value: 4, stat: undefined },
    },
  ],
};

const ironPetalGuard: Technique = {
  name: 'Iron Petal Guard',
  icon: blockIcon,
  type: 'blossom',
  effects: [
    {
      kind: 'buffSelf',
      buff: ironBlossom,
      amount: { value: 4, stat: undefined },
    },
  ],
};

const razorPetalDance: Technique = {
  name: 'Razor Petal Dance',
  icon: attackBigIcon,
  type: 'blossom',
  effects: [
    {
      kind: 'buffSelf',
      buff: razorBlossom,
      amount: { value: 5, stat: undefined },
    },
  ],
};

const floralEmbrace: Technique = {
  name: 'Floral Embrace',
  icon: debuffIcon,
  type: 'blossom',
  effects: [
    {
      kind: 'buffSelf',
      buff: fragrantBlossom,
      amount: { value: 3, stat: undefined },
    },
    {
      kind: 'buffSelf',
      buff: fatalFlora,
      amount: { value: 2, stat: undefined },
    },
  ],
};

const blossomTransmutation: Technique = {
  name: 'Blossom Transmutation',
  icon: buff2Icon,
  type: 'blossom',
  effects: [
    {
      kind: 'consumeSelf',
      buff: fragrantBlossom,
      amount: { value: 5, stat: undefined },
    },
    {
      kind: 'buffSelf',
      buff: razorBlossom,
      amount: { value: 3, stat: undefined },
    },
    {
      kind: 'buffSelf',
      buff: ironBlossom,
      amount: { value: 3, stat: undefined },
    },
  ],
};

const apocalypticBloom: Technique = {
  name: 'Apocalyptic Bloom',
  icon: attackBigIcon,
  type: 'blossom',
  effects: [
    {
      kind: 'damage',
      amount: { value: 0.5, stat: 'power', scaling: razorBlossom.name },
    },
    {
      kind: 'barrier',
      amount: { value: 0.5, stat: 'power', scaling: ironBlossom.name },
    },
  ],
};

export const bloomingApocalypse: EnemyEntity = {
  name: 'Blooming Apocalypse',
  image,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 2,
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'medium',
  battleLength: 'verylong',
  stances: [
    {
      name: 'Fragrant Garden',
      techniques: [
        floralEmbrace,
        ironPetalGuard,
        floralEmbrace,
        razorPetalDance,
        floralEmbrace,
        petalStorm,
      ],
    },
    {
      name: 'Deadly Bouquet',
      techniques: [
        blossomTransmutation,
        razorPetalDance,
        ironPetalGuard,
        floralEmbrace,
        petalStorm,
        razorPetalDance,
      ],
    },
    {
      name: 'Floral Armageddon',
      techniques: [
        apocalypticBloom,
        petalStorm,
        ironPetalGuard,
        razorPetalDance,
        petalStorm,
        blossomTransmutation,
      ],
    },
  ],
  puppetStances: {
    pillarCreation: [
      {
        name: 'Fragrant Garden',
        techniques: [
          floralEmbrace,
          ironPetalGuard,
          floralEmbrace,
          razorPetalDance,
          floralEmbrace,
          razorPetalDance,
          petalStorm,
        ],
      },
      {
        name: 'Deadly Bouquet',
        techniques: [
          blossomTransmutation,
          razorPetalDance,
          ironPetalGuard,
          floralEmbrace,
          petalStorm,
          razorPetalDance,
          razorPetalDance,
        ],
      },
      {
        name: 'Floral Armageddon',
        techniques: [
          apocalypticBloom,
          petalStorm,
          ironPetalGuard,
          razorPetalDance,
          petalStorm,
          petalStorm,
          blossomTransmutation,
        ],
      },
    ],
    lifeFlourishing: [
      {
        name: 'Fragrant Garden',
        techniques: [
          floralEmbrace,
          ironPetalGuard,
          floralEmbrace,
          razorPetalDance,
          floralEmbrace,
          razorPetalDance,
          ironPetalGuard,
          petalStorm,
        ],
      },
      {
        name: 'Deadly Bouquet',
        techniques: [
          blossomTransmutation,
          razorPetalDance,
          ironPetalGuard,
          floralEmbrace,
          petalStorm,
          razorPetalDance,
          petalStorm,
          razorPetalDance,
        ],
      },
      {
        name: 'Floral Armageddon',
        techniques: [
          apocalypticBloom,
          petalStorm,
          ironPetalGuard,
          razorPetalDance,
          petalStorm,
          petalStorm,
          razorPetalDance,
          blossomTransmutation,
        ],
      },
    ],
    worldShaping: [
      {
        name: 'Fragrant Garden',
        techniques: [
          floralEmbrace,
          ironPetalGuard,
          floralEmbrace,
          razorPetalDance,
          floralEmbrace,
          razorPetalDance,
          ironPetalGuard,
          floralEmbrace,
          petalStorm,
        ],
      },
      {
        name: 'Deadly Bouquet',
        techniques: [
          blossomTransmutation,
          razorPetalDance,
          ironPetalGuard,
          floralEmbrace,
          petalStorm,
          razorPetalDance,
          petalStorm,
          ironPetalGuard,
          razorPetalDance,
        ],
      },
      {
        name: 'Floral Armageddon',
        techniques: [
          apocalypticBloom,
          petalStorm,
          ironPetalGuard,
          razorPetalDance,
          petalStorm,
          petalStorm,
          razorPetalDance,
          apocalypticBloom,
          blossomTransmutation,
        ],
      },
    ],
    innerGenesis: [
      {
        name: 'Fragrant Garden',
        techniques: [
          floralEmbrace,
          ironPetalGuard,
          floralEmbrace,
          razorPetalDance,
          floralEmbrace,
          razorPetalDance,
          ironPetalGuard,
          floralEmbrace,
          razorPetalDance,
          petalStorm,
        ],
      },
      {
        name: 'Deadly Bouquet',
        techniques: [
          blossomTransmutation,
          razorPetalDance,
          ironPetalGuard,
          floralEmbrace,
          petalStorm,
          razorPetalDance,
          petalStorm,
          ironPetalGuard,
          razorPetalDance,
          razorPetalDance,
        ],
      },
      {
        name: 'Floral Armageddon',
        techniques: [
          apocalypticBloom,
          petalStorm,
          ironPetalGuard,
          razorPetalDance,
          petalStorm,
          petalStorm,
          razorPetalDance,
          apocalypticBloom,
          petalStorm,
          blossomTransmutation,
        ],
      },
    ],
    soulAscension: [
      {
        name: 'Fragrant Garden',
        techniques: [
          floralEmbrace,
          ironPetalGuard,
          floralEmbrace,
          razorPetalDance,
          floralEmbrace,
          razorPetalDance,
          ironPetalGuard,
          floralEmbrace,
          razorPetalDance,
          ironPetalGuard,
          petalStorm,
        ],
      },
      {
        name: 'Deadly Bouquet',
        techniques: [
          blossomTransmutation,
          razorPetalDance,
          ironPetalGuard,
          floralEmbrace,
          petalStorm,
          razorPetalDance,
          petalStorm,
          ironPetalGuard,
          razorPetalDance,
          petalStorm,
          razorPetalDance,
        ],
      },
      {
        name: 'Floral Armageddon',
        techniques: [
          apocalypticBloom,
          petalStorm,
          ironPetalGuard,
          razorPetalDance,
          petalStorm,
          petalStorm,
          razorPetalDance,
          apocalypticBloom,
          petalStorm,
          razorPetalDance,
          blossomTransmutation,
        ],
      },
    ],
  },
  stanceRotation: [{ kind: 'single', stance: 'Fragrant Garden' }],
  rotationOverrides: [
    {
      kind: 'single',
      condition: `${flag(fragrantBlossom.name)} >= 10`,
      stance: 'Deadly Bouquet',
      repeatable: true,
    },
    {
      kind: 'single',
      condition: `${flag(razorBlossom.name)} >= 15 || ${flag(ironBlossom.name)} >= 15`,
      stance: 'Floral Armageddon',
      repeatable: true,
    },
  ],
  drops: [
    {
      item: petalOfDevastation,
      chance: 1,
      amount: 1,
    },
    {
      item: spiritCoreMap.coreFormation,
      chance: 1,
      amount: 1,
    },
    {
      item: coreFragment,
      chance: 1,
      amount: 6,
    },
    {
      item: thickFur,
      chance: 1,
      amount: 5,
    },
  ],
};
