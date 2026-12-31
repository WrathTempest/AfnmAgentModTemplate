import { Character } from '../../../types';
import { bottleneckBreakthroughPillPlusMap } from '../../items/breakthrough/bottleneck';
import { condensedQiElixirMap } from '../../items/elixir/condensedQiElixir';
import { fruitVMap } from '../../items/fruit/fruits';
import { marbledBone } from '../../items/material/bone';
import { marbledClaw } from '../../items/material/claw';
import { marbledFur } from '../../items/material/fur';
import { marbledHide } from '../../items/material/hide';
import { marbledScale } from '../../items/material/scale';
import { spiritCoreMap } from '../../items/material/spiritCore';
import { redirectLeft } from '../../items/pillarShards/pc/channelling/jadeMine/redirectLeft';
import { splitLeft } from '../../items/pillarShards/pc/channelling/jadeMine/splitLeft';
import { splitRight } from '../../items/pillarShards/pc/channelling/jadeMine/splitRight';
import { tSplitter } from '../../items/pillarShards/pc/channelling/jadeMine/tSplitter';
import {
  refinedPillarRemnantDantianPill,
  refinedPillarRemnantFleshPill,
} from '../../items/pills/consumablePills/refinedPillarRemnants';
import { upgradeJadeV } from '../../items/upgradeJade';
import { heavenlySwordSectName } from '../../locations/locationNames';
import { windCutter } from '../../techniques/cloud/1/windCutter';
import { windWall } from '../../techniques/cloud/1/windWall';
import { galeShroud } from '../../techniques/cloud/2/galeShroud';
import { flashStorm } from '../../techniques/cloud/3/flashStorm';
import { risingGale } from '../../techniques/cloud/3/risingGale';
import { bottledStorm } from '../../techniques/cloud/4/bottledStorm';
import { howlingWall } from '../../techniques/cloud/4/howlingWall';
// Art prompt: 1boy, solo, male focus, full body, standing, natural adult proportions, adult man, long black hair, swept-back hair, metal hair clasp, light gray long robe, cross-collar, heavy shoulder armor, angular pauldrons, silver throat clasp, wide belt, round belt seal, bracers, gray trousers, pale boots, left arm at side, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, holding sword, holding weapon, chinese sword, jian, straight sword, sword in right hand, visible blade, blade pointing down, simple background, white background
import icon from '../../../assets/npc/heavenlySwordSectCultivatorMV.png';
import heavenlySwordSectCultivatorMVBowingPose from '../../../assets/npc/heavenlySwordSectCultivatorMV-bowing.png';
import heavenlySwordSectCultivatorMVShoutingPose from '../../../assets/npc/heavenlySwordSectCultivatorMV-shouting.png';
import heavenlySwordSectCultivatorMVSmilingPose from '../../../assets/npc/heavenlySwordSectCultivatorMV-smiling.png';
import hitImageAsset from '../../../assets/npc/heavenlySwordSectCultivatorMV-hit.png';
import offensiveImageAsset from '../../../assets/npc/heavenlySwordSectCultivatorMV-offensive.png';
import portraitAsset from '../../../assets/npc/heavenlySwordSectCultivatorMVPortrait.png';

const characterName = 'heavenlySwordSectCultivatorMV';

export const heavenlySwordDiscipleMale: Character = {
  gender: 'male',
  name: characterName,
  isGeneric: true,
  displayName: 'Inner Disciple',
  allegiance: 'Heavenly Sword',
  bio: 'A male disciple of the Heavenly Sword Sect. Guided by the elders of his sect, he strives to supply back to the sect what they have rendered him.',
  condition: '1',
  definitions: [
    {
      kind: 'neutral',
      condition: '1',
      realm: 'pillarCreation',
      realmProgress: 'Early',
      stats: [
        {
          condition: '1',
          stats: {
            difficulty: 'hard',
            battleLength: 'long',
            isCharacter: true,
            stances: [
              {
                name: 'setup',
                techniques: [
                  bottledStorm,
                  windWall,
                  windWall,
                  windWall,
                  galeShroud,
                  risingGale,
                  howlingWall,
                ],
              },
              {
                name: 'turtle',
                techniques: [
                  flashStorm,
                  bottledStorm,
                  windWall,
                  windCutter,
                  windCutter,
                  windWall,
                  howlingWall,
                ],
              },
            ],
            stanceRotation: [
              {
                kind: 'single',
                stance: `turtle`,
              },
            ],
            rotationOverrides: [
              {
                kind: 'single',
                stance: `setup`,
                condition: `1`,
              },
            ],
            drops: [],
          },
        },
      ],
      sparInteraction: [
        {
          condition: '1',
          introSteps: [
            {
              kind: 'text',
              text: 'You approach the cultivator, offering a spar to exchange pointers.',
            },
            {
              kind: 'speech',
              character: characterName,
              pose: 'smiling',
              text: `"Aha! Perfect, I just comprehended a new technique, you will be a perfect practice dummy!"`,
            },
          ],
          victorySteps: [
            {
              kind: 'reputation',
              amount: '1',
              name: heavenlySwordSectName,
              max: 'honoured',
            },
            {
              kind: 'speech',
              character: characterName,
              text: `"You were supposed to be a simple training dummy, how are you so strong..."`,
            },
            {
              kind: 'speech',
              character: characterName,
              pose: 'bowing',
              text: `"At least I learned my technique is far too rigid..."`,
            },
          ],
          defeatSteps: [
            {
              kind: 'speech',
              character: characterName,
              pose: 'smiling',
              text: `"Just as expected, this technique will make my name resound around the world!"`,
            },
          ],
          cooldown: 3,
        },
      ],
      tradeInteraction: [
        {
          introSteps: [
            {
              kind: 'speech',
              character: characterName,
              text: `"What, a trade? Now? Yeah let me think..."`,
            },
          ],
          requestItems: [
            {
              item: { name: fruitVMap.celestial.name },
              amount: 4,
            },
            {
              item: { name: fruitVMap.cloud.name },
              amount: 3,
            },
            {
              item: { name: upgradeJadeV.name },
              amount: 3,
            },
            {
              item: { name: condensedQiElixirMap.pillarCreation.name },
              amount: 6,
            },
            {
              item: { name: refinedPillarRemnantDantianPill.name },
              amount: 1,
            },
            {
              item: { name: refinedPillarRemnantFleshPill.name },
              amount: 1,
            },
            {
              item: { name: bottleneckBreakthroughPillPlusMap.pillarCreation.name },
              amount: 2,
            },
          ],
          availableItems: [
            {
              item: { name: tSplitter.name },
              amount: 3,
            },
            {
              item: { name: splitLeft.name },
              amount: 3,
            },
            {
              item: { name: splitRight.name },
              amount: 3,
            },
            {
              item: { name: redirectLeft.name },
              amount: 2,
            },
            {
              item: { name: spiritCoreMap.pillarCreation.name },
              amount: 2,
            },
            {
              item: { name: marbledBone.name },
              amount: 5,
            },
            {
              item: { name: marbledClaw.name },
              amount: 8,
            },
            {
              item: { name: marbledFur.name },
              amount: 11,
            },
            {
              item: { name: marbledHide.name },
              amount: 15,
            },
            {
              item: { name: marbledScale.name },
              amount: 14,
            },
          ],
          acceptSteps: [
            {
              kind: 'speech',
              character: characterName,
              pose: 'smiling',
              text: `"I appreciate that, saved me a lot of trouble."`,
            },
            {
              kind: 'reputation',
              name: heavenlySwordSectName,
              amount: '1',
              max: `revered`,
            },
          ],
          declineSteps: [
            {
              kind: 'speech',
              character: characterName,
              text: `"No worries, I can just make a trip for it sometime instead."`,
            },
            {
              kind: 'exit',
            },
          ],
          cooldown: 1,
          condition: '1',
        },
      ],
      encounters: [],
      locations: [
        {
          condition: '1',
          kind: 'random',
          locations: [
            {
              location: heavenlySwordSectName,
              duration: {
                min: 2,
                max: 7,
              },
            },
            {
              location: ``,
              duration: {
                min: 2,
                max: 5,
              },
            },
          ],
        },
      ],
    },
  ],
  image: icon,
  poses: {
    bowing: heavenlySwordSectCultivatorMVBowingPose,
    shouting: heavenlySwordSectCultivatorMVShoutingPose,
    smiling: heavenlySwordSectCultivatorMVSmilingPose,
  },
  portrait: portraitAsset,

  hitImage: { image: hitImageAsset, scale: 1 },
  offensiveImage: { image: offensiveImageAsset, scale: 1.1618 },
};
