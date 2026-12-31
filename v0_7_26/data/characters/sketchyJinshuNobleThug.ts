import { Character } from '../../types/character';

// Art prompt: 1man, male character, solo, only one person, adult faceless xianxia operative, full body, natural adult proportions, black charcoal and steel-grey palette, face replaced by a completely empty black void inside a deep pointed hood, standing facing forward, heavy grounded idle stance with both hands lowered, long charcoal hooded robe, layered black shoulder cape, silver chain crossing the chest, large round silver skull medallion at the belt, oversized hanging sleeves, split grey front panel over dark trousers, pale wrapped boots, no visible skin, no weapon, no aura, no halo, no floating ornaments, no spell effects
import image from '../../assets/npc/faceless1.png';
import faceless1AngryPose from '../../assets/npc/faceless1-angry.png';
import portrait from '../../assets/npc/faceless1Portrait.png';

import offensiveImage from '../../assets/npc/faceless1-offensive.png';
import hitImage from '../../assets/npc/faceless1-hit.png';

import { skyfallBow } from '../items/artefacts/skyfallBow';
import { forgeDancingSword } from '../techniques/weapon/1/forgeDancingSword';
import { hammerFoe } from '../techniques/weapon/1/hammerFoe';
import { spinGrinder } from '../techniques/weapon/2/spinGrinder';
import { endlessShattering } from '../techniques/weapon/3/endlessShattering';
import { forgeDancingSpear } from '../techniques/weapon/3/forgeDancingSpear';
import { fracturingHammer } from '../techniques/weapon/3/fracturingHammer';
import { replicateMaterials } from '../techniques/weapon/3/replicateMaterials';
import { metalShardTalismanIII } from '../items/talisman/metalShardTalisman';

export const sketchyJinshuNobleThug: Character = {
  gender: 'neutral',
  name: 'Sketchy Thug',
  displayName: 'Sketchy Thug',
  allegiance: undefined,
  bio: 'A sketchy cultivator practicing weapon techniques. Theyre hiding most discernable features, and cant be identified.',
  condition: '0',
  definitions: [
    {
      kind: 'neutral',
      condition: '1',
      realm: 'qiCondensation',
      realmProgress: 'Middle',
      stats: [
        {
          condition: '1',
          stats: {
            difficulty: 'medium',
            battleLength: 'long',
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
                techniques: [
                  endlessShattering,
                  replicateMaterials,
                  hammerFoe,
                  hammerFoe,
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
            talismans: [metalShardTalismanIII],
            artefacts: [skyfallBow],
          },
        },
      ],
      locations: [],
      encounters: [],
    },
  ],
  portrait: portrait,
  image: image,
  poses: {
    angry: faceless1AngryPose,
  },
  imageScale: 1,
  hitImage: { image: hitImage, scale: 1 },
  offensiveImage: { image: offensiveImage, scale: 1 },
  aggressiveImage: { image: offensiveImage, scale: 1 },
  supportImage: { image: offensiveImage, scale: 1 },
  defensiveImage: { image: offensiveImage, scale: 1 },
  utilityImage: { image: offensiveImage, scale: 1 },
};
