import { Character } from '../../../types';
import { fruitVMap } from '../../items/fruit/fruits';
import { starEssenceFruit } from '../../items/fruit/lifespanFruit';
import { aegisLeaf } from '../../items/material/aegisLeaf';
import { marbledBone } from '../../items/material/bone';
import { marbledClaw } from '../../items/material/claw';
import { divineFuryLotus } from '../../items/material/divineFuryLotus';
import { marbledFur } from '../../items/material/fur';
import { marbledHide } from '../../items/material/hide';
import { marbledScale } from '../../items/material/scale';
import { spiritCoreMap } from '../../items/material/spiritCore';
import { diandengShard } from '../../items/pillarShards/pc/channelling/fallenStar/diandengShard';
import { enhanceRight } from '../../items/pillarShards/pc/channelling/craftable/enhanceRight';
import { grandGemShard } from '../../items/pillarShards/pc/absorbers/fallenStar/grandCoreGem';
import { regenPillSMap } from '../../items/pills/combatPills/regenPill';
import { mysticIntensityPillMap } from '../../items/pills/craftingPills/intensityPill';
import { poolRegenPillSMap } from '../../items/pills/craftingPills/poolRegenPill';
import { heavenlySwordSectName } from '../../locations/locationNames';
import { easternLuYuShanPass } from '../../locations/pillarCreation/luYuShanLocations/easternLuYuShanPass';
import { luYuShanCenter2 } from '../../locations/pillarCreation/luYuShanLocations/luYuShanCenter2';
import { luYuShanEast2 } from '../../locations/pillarCreation/luYuShanLocations/luYuShanEast2';
import { luYuShanWest2 } from '../../locations/pillarCreation/luYuShanLocations/luYuShanWest2';
import { westernLuYuShanPass } from '../../locations/pillarCreation/luYuShanLocations/westernLuYuShanPass';
// Art prompt: 1boy, solo, male focus, full body, standing, natural adult proportions, adult man, long black hair, metal hair clasp, light gray long robe, cross-collar, broad shoulder armor, angular pauldrons, round silver clasp, wide belt, layered sleeves, gray trousers, pale boots, left arm at side, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, holding sword, holding weapon, chinese sword, jian, straight sword, sword in right hand, visible blade, blade pointing down, simple background, white background
import icon from '../../../assets/npc/heavenlySwordSectCultivatorMV4.png';
import heavenlySwordSectCultivatorMV4BowingPose from '../../../assets/npc/heavenlySwordSectCultivatorMV4-bowing.png';
import heavenlySwordSectCultivatorMV4LaughingPose from '../../../assets/npc/heavenlySwordSectCultivatorMV4-laughing.png';
import heavenlySwordSectCultivatorMV4OfferingPose from '../../../assets/npc/heavenlySwordSectCultivatorMV4-offering.png';
import heavenlySwordSectCultivatorMV4SmilingPose from '../../../assets/npc/heavenlySwordSectCultivatorMV4-smiling.png';
import heavenlySwordSectCultivatorMV4SternPose from '../../../assets/npc/heavenlySwordSectCultivatorMV4-stern.png';
import heavenlySwordSectCultivatorMV4WearyPose from '../../../assets/npc/heavenlySwordSectCultivatorMV4-weary.png';
import { sunlight } from '../../techniques/celestial/celestial';
import { dayspring } from '../../techniques/celestial/3/dayspring';
import { intensifyLight } from '../../techniques/celestial/2/intensifyLight';
import { shieldingSunlight } from '../../techniques/celestial/5/shieldingSunlight';
import { dawnFlash } from '../../techniques/celestial/3/dawnFlash';
import { heavenlyEnhancement } from '../../techniques/celestial/4/heavenlyEnhancement';
import { guardianStar } from '../../techniques/celestial/3/guardianStar';
import portraitAsset from '../../../assets/npc/heavenlySwordSectCultivatorMV4Portrait.png';
import heavenlySwordSectCultivatorMV4OffensiveImageAsset from '../../../assets/npc/heavenlySwordSectCultivatorMV4-offensive.png';
import heavenlySwordSectCultivatorMV4HitImageAsset from '../../../assets/npc/heavenlySwordSectCultivatorMV4-hit.png';

const characterName = 'heavenlySwordSectCultivatorMV4';

export const heavenlySwordDiscipleMale4: Character = {
  gender: 'male',
  name: characterName,
  isGeneric: true,
  displayName: 'Core Disciple',
  allegiance: 'Heavenly Sword',
  bio: 'A male disciple of the Heavenly Sword Sect. Guided by the elders of his sect, he strives to supply back to the sect what they have rendered him.',
  condition: '1',
  definitions: [
    {
      kind: 'neutral',
      condition: '1',
      realm: 'pillarCreation',
      realmProgress: 'Late',
      stats: [
        {
          condition: '1',
          stats: {
            difficulty: 'hard',
            battleLength: 'long',
            isCharacter: true,
            stances: [
              {
                name: 'one',
                techniques: [
                  dayspring,
                  intensifyLight,
                  shieldingSunlight,
                  intensifyLight,
                  shieldingSunlight,
                  intensifyLight,
                  dawnFlash,
                ],
              },
              {
                name: 'two',
                techniques: [
                  guardianStar,
                  heavenlyEnhancement,
                  intensifyLight,
                  intensifyLight,
                  shieldingSunlight,
                  intensifyLight,
                  dawnFlash,
                ],
              },
            ],
            stanceRotation: [
              {
                kind: 'random',
                stances: ['one', 'two'],
              },
            ],
            rotationOverrides: [],
            spawnCondition: {
              hpMult: 1,
              buffs: [{ ...sunlight, stacks: 5 }],
            },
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
              text: `"Ah, of course, I need to practice combat against more than just beasts."`,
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
              text: `"Hmm. Well, a loss is a loss, can't dwell on it."`,
            },
            {
              kind: 'speech',
              character: characterName,
              pose: 'smiling',
              text: `"I will not be so easy next time, look forward to it."`,
            },
          ],
          defeatSteps: [
            {
              kind: 'speech',
              character: characterName,
              pose: 'smiling',
              text: `"Hows that? You're trickier than a beast, but far less enduring."`,
            },
          ],
          cooldown: 3,
        },
      ],
      encounters: [],
      tradeInteraction: [
        {
          introSteps: [
            {
              kind: 'speech',
              character: characterName,
              text: `"I wouldn't mind a trade. Do you even have what I need though?"`,
            },
          ],
          requestItems: [
            {
              item: { name: fruitVMap.celestial.name },
              amount: 2,
            },
            {
              item: { name: fruitVMap.cloud.name },
              amount: 7,
            },
            {
              item: { name: starEssenceFruit.name },
              amount: 2,
            },
            {
              item: { name: enhanceRight.name },
              amount: 2,
            },
            {
              item: { name: grandGemShard.name },
              amount: 1,
            },
            {
              item: { name: diandengShard.name },
              amount: 1,
            },
          ],
          availableItems: [
            {
              item: { name: mysticIntensityPillMap.pillarCreation.name },
              amount: 6,
            },
            {
              item: { name: poolRegenPillSMap.pillarCreation.name },
              amount: 3,
            },
            {
              item: { name: regenPillSMap.pillarCreation.name },
              amount: 7,
            },
            {
              item: { name: divineFuryLotus.name },
              amount: 5,
            },
            {
              item: { name: spiritCoreMap.pillarCreation.name },
              amount: 2,
            },
            {
              item: { name: aegisLeaf.name },
              amount: 9,
            },
            {
              item: { name: marbledBone.name },
              amount: 13,
            },
            {
              item: { name: marbledClaw.name },
              amount: 10,
            },
            {
              item: { name: marbledFur.name },
              amount: 11,
            },
            {
              item: { name: marbledHide.name },
              amount: 14,
            },
            {
              item: { name: marbledScale.name },
              amount: 11,
            },
          ],
          acceptSteps: [
            {
              kind: 'speech',
              character: characterName,
              pose: 'smiling',
              text: `"I can't thank you enough, you have helped me immensely."`,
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
              text: `"I should've figured."`,
            },
            {
              kind: 'exit',
            },
          ],
          cooldown: 1,
          condition: '1',
        },
      ],
      locations: [
        {
          condition: '1',
          kind: 'random',
          locations: [
            {
              location: luYuShanWest2.name,
              duration: {
                min: 1,
                max: 3,
              },
            },
            {
              location: ``,
              duration: {
                min: 1,
                max: 3,
              },
            },
            {
              location: westernLuYuShanPass.name,
              duration: {
                min: 1,
                max: 3,
              },
            },
            {
              location: ``,
              duration: {
                min: 1,
                max: 3,
              },
            },
            {
              location: heavenlySwordSectName,
              duration: {
                min: 1,
                max: 3,
              },
            },
            {
              location: ``,
              duration: {
                min: 1,
                max: 3,
              },
            },
            {
              location: easternLuYuShanPass.name,
              duration: {
                min: 1,
                max: 3,
              },
            },
            {
              location: ``,
              duration: {
                min: 1,
                max: 3,
              },
            },
            {
              location: luYuShanEast2.name,
              duration: {
                min: 1,
                max: 3,
              },
            },
            {
              location: ``,
              duration: {
                min: 1,
                max: 3,
              },
            },
            {
              location: luYuShanCenter2.name,
              duration: {
                min: 1,
                max: 3,
              },
            },
            {
              location: ``,
              duration: {
                min: 1,
                max: 3,
              },
            },
          ],
        },
      ],
    },
  ],
  image: icon,
  poses: {
    bowing: heavenlySwordSectCultivatorMV4BowingPose,
    laughing: heavenlySwordSectCultivatorMV4LaughingPose,
    offering: heavenlySwordSectCultivatorMV4OfferingPose,
    smiling: heavenlySwordSectCultivatorMV4SmilingPose,
    stern: heavenlySwordSectCultivatorMV4SternPose,
    weary: heavenlySwordSectCultivatorMV4WearyPose,
  },
  hitImage: { image: heavenlySwordSectCultivatorMV4HitImageAsset, scale: 1.0874 },
  offensiveImage: { image: heavenlySwordSectCultivatorMV4OffensiveImageAsset, scale: 1.1097 },
  portrait: portraitAsset,
};
