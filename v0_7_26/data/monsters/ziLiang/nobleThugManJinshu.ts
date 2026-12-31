import { EnemyEntity } from '../../../types/entity';

import image from '../../../assets/npc/faceless2.png';

import offensiveImage from '../../../assets/npc/faceless2-offensive.png';
import hitImage from '../../../assets/npc/faceless2-hit.png';

import { metalShardTalismanII } from '../../items/talisman/metalShardTalisman';
import { armourUp } from '../../techniques/weapon/2/armourUp';
import { forgeDancingSword } from '../../techniques/weapon/1/forgeDancingSword';
import { forgeFleetingShield } from '../../techniques/weapon/1/forgeFleetingShield';
import { spinGrinder } from '../../techniques/weapon/2/spinGrinder';
import { endlessShattering } from '../../techniques/weapon/3/endlessShattering';
import { forgeDancingSpear } from '../../techniques/weapon/3/forgeDancingSpear';
import { fracturingHammer } from '../../techniques/weapon/3/fracturingHammer';
import { replicateMaterials } from '../../techniques/weapon/3/replicateMaterials';
import { skyfallBow } from '../../items/artefacts/skyfallBow';

export const sketchyNobleThugJinshu: EnemyEntity = {
  name: 'Sketchy Thug',
  image: image,
  hitImage: { image: hitImage },
  offensiveImage: { image: offensiveImage },
  imageScale: 1,
  realm: 'qiCondensation',
  realmProgress: 'Middle',
  difficulty: 'mediumEasy',
  battleLength: 'long',
  isCharacter: true,
  stances: [
    {
      name: 'setup',
      techniques: [
        endlessShattering,
        spinGrinder,
        forgeDancingSpear,
        forgeDancingSword,
        fracturingHammer,
      ],
    },
    {
      name: 'attack',
      techniques: [
        endlessShattering,
        forgeFleetingShield,
        replicateMaterials,
        armourUp,
        fracturingHammer,
      ],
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
  artefacts: [skyfallBow],
  talismans: [metalShardTalismanII],
};
