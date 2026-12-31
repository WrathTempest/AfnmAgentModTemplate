import { Character } from '../../../types';
import { fruitVMap } from '../../items/fruit/fruits';
import { starEssenceFruit } from '../../items/fruit/lifespanFruit';
import { marbledBone } from '../../items/material/bone';
import { marbledClaw } from '../../items/material/claw';
import { marbledFur } from '../../items/material/fur';
import { marbledHide } from '../../items/material/hide';
import { crushingEssenceCrystal } from '../../items/material/pressureEssenceCrystal';
import { marbledScale } from '../../items/material/scale';
import { spiritCoreMap } from '../../items/material/spiritCore';
import { stillnessThorn } from '../../items/material/stillnessThorn';
import { enhanceLeft } from '../../items/pillarShards/pc/channelling/craftable/enhanceLeft';
import { lifeFoundation } from '../../items/pillarShards/pc/absorbers/craftable/lifeFoundation';
import { mergeAverage } from '../../items/pillarShards/pc/channelling/craftable/mergeAverage';
import { tEnhance } from '../../items/pillarShards/pc/channelling/event/tEnhance';
import { ironskinPillSMap } from '../../items/pills/combatPills/ironskinPill';
import { pulseHealPillSMap } from '../../items/pills/combatPills/pulseHealPill';
import { heavenlySwordSectName } from '../../locations/locationNames';
import { gatherClouds } from '../../techniques/cloud/1/gatherClouds';
import { lightningStrike } from '../../techniques/cloud/1/lightningStrike';
import { soothingMist } from '../../techniques/cloud/1/soothingMist';
import { windWall } from '../../techniques/cloud/1/windWall';
import { galeShroud } from '../../techniques/cloud/2/galeShroud';
import { lingeringSpiritDew } from '../../techniques/cloud/2/lingeringSpiritDew';
import { suppressingGale } from '../../techniques/cloud/2/suppressingGale';
import { flashStorm } from '../../techniques/cloud/3/flashStorm';
import { hurricaneFury } from '../../techniques/cloud/3/hurricaneFury';
import { risingGale } from '../../techniques/cloud/3/risingGale';
import { supercellCyclone } from '../../techniques/cloud/3/supercellCyclone';
import { bottledStorm } from '../../techniques/cloud/4/bottledStorm';
import { howlingWall } from '../../techniques/cloud/4/howlingWall';
import { abundantDew } from '../../techniques/cloud/5/abundantDew';
import { fulguration } from '../../techniques/cloud/5/fulguration';
import { stormSurgeGenerator } from '../../techniques/cloud/5/stormSurgeGenerator';
// Art prompt: 1girl, solo, female focus, full body, standing, natural adult proportions, young woman, long silver hair, low ponytail, sword-shaped hairpin, light gray long robe, cross-collar, angular shoulder armor, silver throat clasp, wide belt, round belt seal, medium gray skirt panel, forearm guards, pale boots, left arm at side, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, holding sword, holding weapon, chinese sword, jian, straight sword, sword in right hand, visible blade, blade pointing down, simple background, white background
import icon from '../../../assets/npc/heavenlySwordSectCultivatorFV.png';
import heavenlySwordSectCultivatorFVBowingPose from '../../../assets/npc/heavenlySwordSectCultivatorFV-bowing.png';
import heavenlySwordSectCultivatorFVSadPose from '../../../assets/npc/heavenlySwordSectCultivatorFV-sad.png';
import heavenlySwordSectCultivatorFVSmilingPose from '../../../assets/npc/heavenlySwordSectCultivatorFV-smiling.png';
import hitImageAsset from '../../../assets/npc/heavenlySwordSectCultivatorFV-hit.png';
import offensiveImageAsset from '../../../assets/npc/heavenlySwordSectCultivatorFV-offensive.png';
import portraitAsset from '../../../assets/npc/heavenlySwordSectCultivatorFVPortrait.png';

const characterName = 'heavenlySwordSectCultivatorFV';

export const heavenlySwordDiscipleFemale: Character = {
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
                  gatherClouds,
                  windWall,
                  soothingMist,
                  galeShroud,
                  lingeringSpiritDew,
                  supercellCyclone,
                ],
              },
              {
                name: 'rotation1',
                techniques: [
                  hurricaneFury,
                  abundantDew,
                  gatherClouds,
                  suppressingGale,
                  risingGale,
                  gatherClouds,
                  howlingWall,
                ],
              },
              {
                name: 'rotation2',
                techniques: [
                  flashStorm,
                  gatherClouds,
                  fulguration,
                  stormSurgeGenerator,
                  gatherClouds,
                  lightningStrike,
                  supercellCyclone,
                ],
              },
            ],
            stanceRotation: [
              {
                kind: 'single',
                stance: 'rotation1',
              },
              {
                kind: 'single',
                stance: 'rotation2',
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
                      text: `She gets to her feet when she sees you approaching, one hand still raised from a stretch. "Senior." She drops her arm and bows her head. "I am ready whenever you are."`,
                    },
                  ],
                },
                {
                  condition: 'realm >= pillarCreation',
                  children: [
                    {
                      kind: 'speech',
                      character: characterName,
                      pose: 'bowing',
                      text: `"Oh a spar? Sure, I just finished resting so I'm ready. Haven't had a proper exchange in a while."`,
                    },
                  ],
                },
                {
                  condition: '1',
                  children: [
                    {
                      kind: 'speech',
                      character: characterName,
                      text: `"Oh a spar? Sure, I just finished resting, so I was needing to stretch."`,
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
              pose: 'smiling',
              text: `"Wow! The Nine Mountain Sect has incredible heritage! Oh, and you have practiced hard as well of course!"`,
            },
            {
              kind: 'speech',
              character: characterName,
              pose: 'smiling',
              text: `"Next time won't be as easy, I'll be training in the meantime!"`,
            },
          ],
          defeatSteps: [
            {
              kind: 'speech',
              character: characterName,
              pose: 'smiling',
              text: `"That was a pretty good warmup, thanks for the help."`,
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
              text: `"A trade? Yes please! I've had something on my mind for months!"`,
            },
          ],
          requestItems: [
            {
              item: { name: fruitVMap.celestial.name },
              amount: 6,
            },
            {
              item: { name: fruitVMap.cloud.name },
              amount: 3,
            },
            {
              item: { name: starEssenceFruit.name },
              amount: 10,
            },
            {
              item: { name: enhanceLeft.name },
              amount: 1,
            },
            {
              item: { name: tEnhance.name },
              amount: 1,
            },
            {
              item: { name: lifeFoundation.name },
              amount: 2,
            },
          ],
          availableItems: [
            {
              item: { name: ironskinPillSMap.pillarCreation.name },
              amount: 9,
            },
            {
              item: { name: pulseHealPillSMap.pillarCreation.name },
              amount: 12,
            },
            {
              item: { name: mergeAverage.name },
              amount: 3,
            },
            {
              item: { name: stillnessThorn.name },
              amount: 4,
            },
            {
              item: { name: spiritCoreMap.pillarCreation.name },
              amount: 4,
            },
            {
              item: { name: crushingEssenceCrystal.name },
              amount: 5,
            },
            {
              item: { name: marbledBone.name },
              amount: 11,
            },
            {
              item: { name: marbledClaw.name },
              amount: 9,
            },
            {
              item: { name: marbledFur.name },
              amount: 13,
            },
            {
              item: { name: marbledHide.name },
              amount: 6,
            },
            {
              item: { name: marbledScale.name },
              amount: 17,
            },
          ],
          acceptSteps: [
            {
              kind: 'speech',
              character: characterName,
              pose: 'smiling',
              text: `"You are a life saver! I thought I'd never find this!"`,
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
              pose: 'smiling',
              text: `"That's alright! I'll get it eventually..."`,
            },
            {
              kind: 'exit',
            },
          ],
          cooldown: 5,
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
    bowing: heavenlySwordSectCultivatorFVBowingPose,
    sad: heavenlySwordSectCultivatorFVSadPose,
    smiling: heavenlySwordSectCultivatorFVSmilingPose,
  },
  portrait: portraitAsset,

  hitImage: { image: hitImageAsset, scale: 1 },
  offensiveImage: { image: offensiveImageAsset, scale: 1 },
};
