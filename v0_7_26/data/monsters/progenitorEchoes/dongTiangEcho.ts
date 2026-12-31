import { lifeFragment } from '../../items/treasure/lifeFragment';
import { thornShot } from '../../techniques/blossom/1/thornShot';
import { seedIronRose } from '../../techniques/blossom/2/seedIronRose';
import { sporeflood } from '../../techniques/blossom/2/sporeflood';
import { debilitatingSpores } from '../../techniques/blossom/manual/4/debilitatingSpores';
import { EnemyEntity } from '../../../types/entity';
import { sustainedPlantation } from '../../techniques/blossom/3/sustainedPlantation';

import image from '../../../assets/monster/dongTiangEcho.png';
import supportImage from '../../../assets/monster/dongTiangEcho-support.png';
import defensiveImage from '../../../assets/monster/dongTiangEcho-defensive.png';
import utilityImage from '../../../assets/monster/dongTiangEcho-utility.png';
import aggressiveImage from '../../../assets/monster/dongTiangEcho-aggressive.png';
import offensiveImage from '../../../assets/monster/dongTiangEcho-offensive.png';
import hitImage from '../../../assets/monster/dongTiangEcho-hit.png';
import { floweringSurge } from '../../techniques/blossom/3/floweringSurge';
import { enduringFertilisation } from '../../techniques/blossom/4/enduringFertilisation';
import { ironRose } from '../../techniques/blossom/1/ironRose';
import { razorRose } from '../../techniques/blossom/1/razorRose';
import { eternalGarden } from '../../techniques/blossom/spirit/eternalGarden';
import { radiantRose } from '../../techniques/blossom/2/radiantRose';
import { witheringRose } from '../../techniques/blossom/5/witheringRose';
import { toxicRose } from '../../techniques/blossom/3/toxicRose';
import { fungalParasite } from '../../techniques/blossom/3/fungalParasite';
import { fungalDeathbloom } from '../../techniques/blossom/4/fungalDeathbloom';
import { pruneTheRot } from '../../techniques/blossom/5/pruneTheRot';
import { seedFragrantRose } from '../../techniques/blossom/2/seedFragrantRose';
import { symbioticInfestation } from '../../techniques/blossom/4/symbioticInfestation';
import { fungalBlight } from '../../techniques/blossom/2/fungalBlight';
import { fungalVinelash } from '../../techniques/blossom/6/fungalVinelash';
import { fungalHeart } from '../../techniques/blossom/spirit/6/droplet/fungalHeart';
import { hardyResurgence } from '../../techniques/blossom/3/hardyResurgence';
import { sovereignRose } from '../../techniques/blossom/6/sovereignRose';

export const dongTiangEcho: EnemyEntity = {
  name: 'Echo of Dong Tiang',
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
  difficulty: 'hard',
  battleLength: 'verylong',
  shardMult: 0,
  isCharacter: true,
  qiDroplets: 9,
  stances: [
    {
      name: 'setup1',
      techniques: [
        eternalGarden,
        radiantRose,
        sustainedPlantation,
        witheringRose,
        razorRose,
        toxicRose,
        enduringFertilisation,
      ],
    },
    {
      name: 'setup2',
      techniques: [
        floweringSurge,
        ironRose,
        fungalParasite,
        fungalDeathbloom,
        ironRose,
        pruneTheRot,
        seedFragrantRose,
      ],
    },
    {
      name: 'attack1',
      techniques: [
        symbioticInfestation,
        ironRose,
        radiantRose,
        sustainedPlantation,
        witheringRose,
        pruneTheRot,
        seedFragrantRose,
      ],
    },
    {
      name: 'attack2',
      techniques: [
        symbioticInfestation,
        ironRose,
        radiantRose,
        thornShot,
        witheringRose,
        pruneTheRot,
        seedFragrantRose,
      ],
    },
    {
      name: 'attack3',
      techniques: [
        symbioticInfestation,
        ironRose,
        ironRose,
        toxicRose,
        witheringRose,
        pruneTheRot,
        seedFragrantRose,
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
    {
      kind: 'single',
      stance: 'attack3',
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
  drops: [],
  artefacts: [],
  pills: [],
  spawnCondition: {
    hpMult: 1,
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
  },
};

export const dongTiangEchoVI: EnemyEntity = {
  name: 'Echo of Dong Tiang',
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
  battleLength: 'verylong',
  shardMult: 0,
  isCharacter: true,
  qiDroplets: 9,
  stances: [
    {
      name: 'setup1',
      techniques: [
        floweringSurge,
        enduringFertilisation,
        fungalParasite,
        fungalDeathbloom,
        fungalBlight,
        fungalVinelash,
        fungalHeart,
        seedFragrantRose,
      ],
    },

    {
      name: 'attack1',
      techniques: [
        symbioticInfestation,
        sustainedPlantation,
        seedIronRose,
        witheringRose,
        radiantRose,
        sporeflood,
        seedFragrantRose,
        hardyResurgence,
      ],
    },
    {
      name: 'attack2',
      techniques: [
        symbioticInfestation,
        debilitatingSpores,
        sovereignRose,
        pruneTheRot,
        sovereignRose,
        pruneTheRot,
        seedFragrantRose,
        hardyResurgence,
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
  ],
  drops: [{ item: lifeFragment, amount: 1, chance: 0.5 }],
  artefacts: [],
  pills: [],
  spawnCondition: {
    hpMult: 1,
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
  },
};
