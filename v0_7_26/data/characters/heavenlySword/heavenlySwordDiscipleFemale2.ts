import { Character } from '../../../types';
import { fruitVMap } from '../../items/fruit/fruits';
import { starEssenceFruit } from '../../items/fruit/lifespanFruit';
import { marbledBone } from '../../items/material/bone';
import { marbledClaw } from '../../items/material/claw';
import { eonGlass } from '../../items/material/eonGlass';
import { marbledFur } from '../../items/material/fur';
import { marbledHide } from '../../items/material/hide';
import { marbledScale } from '../../items/material/scale';
import { spiritCoreMap } from '../../items/material/spiritCore';
import { whisperfrost } from '../../items/material/whisperfrost';
import { compressedZongshiIngot } from '../../items/material/zongshiIngot';
import { pillarStabilizer } from '../../items/pillarShards/pc/absorbers/jadeMine/pillarStabilizer';
import { redirectLeft } from '../../items/pillarShards/pc/channelling/jadeMine/redirectLeft';
import { redirectRight } from '../../items/pillarShards/pc/channelling/jadeMine/redirectRight';
import { soulReinforcer } from '../../items/pillarShards/pc/absorbers/jadeMine/soulReinforcer';
import { tCombine } from '../../items/pillarShards/pc/channelling/craftable/tCombine';
import { heavenlySwordSectName } from '../../locations/locationNames';
import { deepenShadows } from '../../techniques/celestial/1/deepenShadows';
import { sunrise } from '../../techniques/celestial/1/sunrise';
import { heavenlyBlast } from '../../techniques/celestial/2/heavenlyBlast';
import { intensifyLight } from '../../techniques/celestial/2/intensifyLight';
import { guardianStar } from '../../techniques/celestial/3/guardianStar';
import { twilightFlare } from '../../techniques/celestial/3/twilightFlare';
import { nightfall } from '../../techniques/celestial/4/nightfall';
import { rotationOfTheHeavens } from '../../techniques/celestial/4/rotationOfTheHeavens';
import { moonBlast } from '../../techniques/celestial/5/moonBlast';
import { soothingMoonlight } from '../../techniques/celestial/5/soothingMoonlight';
import { sunBlast } from '../../techniques/celestial/5/sunBlast';
// Art prompt: 1girl, solo, female focus, full body, standing, natural adult proportions, adult woman, very long silver hair, tied hair, silver hair comb, light gray long robe, layered shoulder armor, round throat clasp, belt medallion, wide sleeves, divided skirt panels, pale boots, left arm at side, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, holding sword, holding weapon, chinese sword, jian, straight sword, sword in right hand, visible blade, blade pointing down, simple background, white background
import icon from '../../../assets/npc/heavenlySwordSectCultivatorFV2.png';
import heavenlySwordSectCultivatorFV2BowingPose from '../../../assets/npc/heavenlySwordSectCultivatorFV2-bowing.png';
import heavenlySwordSectCultivatorFV2SadPose from '../../../assets/npc/heavenlySwordSectCultivatorFV2-sad.png';
import heavenlySwordSectCultivatorFV2SmilingPose from '../../../assets/npc/heavenlySwordSectCultivatorFV2-smiling.png';
import hitImageAsset from '../../../assets/npc/heavenlySwordSectCultivatorFV2-hit.png';
import offensiveImageAsset from '../../../assets/npc/heavenlySwordSectCultivatorFV2-offensive.png';
import portraitAsset from '../../../assets/npc/heavenlySwordSectCultivatorFV2Portrait.png';

const characterName = 'heavenlySwordSectCultivatorFV2';

export const heavenlySwordDiscipleFemale2: Character = {
  gender: 'female',
  name: characterName,
  isGeneric: true,
  displayName: 'Inner Disciple',
  allegiance: 'Heavenly Sword',
  bio: 'A female disciple of the Heavenly Sword Sect. Guided by the elders of her sect, she strives to supply back to the sect what they have rendered her.',
  condition: '1',
  definitions: [
    {
      kind: 'neutral',
      condition: '1',
      realm: 'pillarCreation',
      realmProgress: 'Middle',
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
                  guardianStar,
                  sunrise,
                  intensifyLight,
                  heavenlyBlast,
                  deepenShadows,
                  twilightFlare,
                  nightfall,
                ],
              },
              {
                name: 'attack',
                techniques: [
                  rotationOfTheHeavens,
                  moonBlast,
                  sunBlast,
                  soothingMoonlight,
                  moonBlast,
                  sunBlast,
                  nightfall,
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
                stance: 'setup',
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
              kind: 'conditional',
              branches: [
                {
                  condition: 'realm >= lifeFlourishing',
                  children: [
                    {
                      kind: 'speech',
                      character: characterName,
                      pose: 'bowing',
                      text: `She breaks out of a form when she sees you approaching, hands dropping to her sides. "Senior." She dips her head in a bow. "I hope you will show me something I haven't seen before."`,
                    },
                  ],
                },
                {
                  condition: 'realm >= pillarCreation',
                  children: [
                    {
                      kind: 'speech',
                      character: characterName,
                      text: `"A spar? Good timing. I've been working on some new techniques, and I could use a real exchange to test them."`,
                    },
                  ],
                },
                {
                  condition: '1',
                  children: [
                    {
                      kind: 'speech',
                      character: characterName,
                      pose: 'bowing',
                      text: `"You'd like to spar? Sure, I've been wanting to practice some new techniques."`,
                    },
                  ],
                },
              ],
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
              text: `"Seriously? You practice such weird styles, you win!"`,
            },
            {
              kind: 'speech',
              character: characterName,
              pose: 'smiling',
              text: `"I'll be more prepared next time, so be ready!"`,
            },
          ],
          defeatSteps: [
            {
              kind: 'speech',
              character: characterName,
              pose: 'smiling',
              text: `"Nice, they worked just like I imagined! Thank you for the good spar."`,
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
              pose: 'smiling',
              text: `"Oh, I would love to trade! I've been searching all over for someone who might have what I need."`,
            },
          ],
          requestItems: [
            {
              item: { name: fruitVMap.celestial.name },
              amount: 1,
            },
            {
              item: { name: fruitVMap.cloud.name },
              amount: 5,
            },
            {
              item: { name: starEssenceFruit.name },
              amount: 3,
            },
            {
              item: { name: redirectLeft.name },
              amount: 3,
            },
            {
              item: { name: redirectRight.name },
              amount: 1,
            },
            {
              item: { name: tCombine.name },
              amount: 2,
            },
          ],
          availableItems: [
            {
              item: { name: soulReinforcer.name },
              amount: 1,
            },
            {
              item: { name: pillarStabilizer.name },
              amount: 2,
            },
            {
              item: { name: compressedZongshiIngot.name },
              amount: 7,
            },
            {
              item: { name: whisperfrost.name },
              amount: 4,
            },
            {
              item: { name: spiritCoreMap.pillarCreation.name },
              amount: 2,
            },
            {
              item: { name: eonGlass.name },
              amount: 3,
            },
            {
              item: { name: marbledBone.name },
              amount: 6,
            },
            {
              item: { name: marbledClaw.name },
              amount: 2,
            },
            {
              item: { name: marbledFur.name },
              amount: 5,
            },
            {
              item: { name: marbledHide.name },
              amount: 3,
            },
            {
              item: { name: marbledScale.name },
              amount: 9,
            },
          ],
          acceptSteps: [
            {
              kind: 'speech',
              character: characterName,
              pose: 'smiling',
              text: `"Thank you so much! I'd been searching for such a long time, I nearly gave up!"`,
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
              text: `"I suppose the search will continue..."`,
            },
            {
              kind: 'exit',
            },
          ],
          cooldown: 4,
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
              location: ``,
              duration: {
                min: 3,
                max: 5,
              },
            },
            {
              location: heavenlySwordSectName,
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
    bowing: heavenlySwordSectCultivatorFV2BowingPose,
    sad: heavenlySwordSectCultivatorFV2SadPose,
    smiling: heavenlySwordSectCultivatorFV2SmilingPose,
  },
  portrait: portraitAsset,

  hitImage: { image: hitImageAsset, scale: 1 },
  offensiveImage: { image: offensiveImageAsset, scale: 1 },
};
