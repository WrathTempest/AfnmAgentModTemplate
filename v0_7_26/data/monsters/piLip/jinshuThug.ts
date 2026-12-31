import { EnemyEntity } from '../../../types/entity';

import image from '../../../assets/npc/faceless1.png';
import offensiveImage from '../../../assets/npc/faceless1-offensive.png';
import hitImage from '../../../assets/npc/faceless1-hit.png';

import { forgeDancingSword } from '../../techniques/weapon/1/forgeDancingSword';
import { spinGrinder } from '../../techniques/weapon/2/spinGrinder';
import { endlessShattering } from '../../techniques/weapon/3/endlessShattering';
import { forgeDancingSpear } from '../../techniques/weapon/3/forgeDancingSpear';
import { fracturingHammer } from '../../techniques/weapon/3/fracturingHammer';
import { replicateMaterials } from '../../techniques/weapon/3/replicateMaterials';
import { skyfallBow } from '../../items/artefacts/skyfallBow';
import { hammerFoe } from '../../techniques/weapon/1/hammerFoe';
import { metalShardTalismanIII } from '../../items/talisman/metalShardTalisman';

export const jinshuThug: EnemyEntity = {
  name: 'Sketchy Thug',
  image: image,
  hitImage: { image: hitImage, scale: 1 },
  offensiveImage: { image: offensiveImage, scale: 1 },
  aggressiveImage: { image: offensiveImage, scale: 1 },
  supportImage: { image: offensiveImage, scale: 1 },
  defensiveImage: { image: offensiveImage, scale: 1 },
  utilityImage: { image: offensiveImage, scale: 1 },
  imageScale: 1,
  realm: 'qiCondensation',
  realmProgress: 'Middle',
  difficulty: 'medium',
  battleLength: 'long',
  isCharacter: true,
  stances: [
    {
      name: 'setup',
      techniques: [
        endlessShattering,
        spinGrinder,
        replicateMaterials,
        forgeDancingSpear,
        forgeDancingSword,
      ],
    },
    {
      name: 'attack',
      techniques: [endlessShattering, replicateMaterials, hammerFoe, hammerFoe, fracturingHammer],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack',
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: '1',
      stance: 'setup',
    },
  ],
  drops: [],
  talismans: [metalShardTalismanIII],
  artefacts: [skyfallBow],
};
