import { Character } from '../../../types';
import { fruitVMap } from '../../items/fruit/fruits';
import { starEssenceFruit } from '../../items/fruit/lifespanFruit';
import { marbledBone } from '../../items/material/bone';
import { marbledClaw } from '../../items/material/claw';
import { marbledFur } from '../../items/material/fur';
import { marbledHide } from '../../items/material/hide';
import { marbledScale } from '../../items/material/scale';
import { spiritCoreMap } from '../../items/material/spiritCore';
import { enhanceLeft } from '../../items/pillarShards/pc/channelling/craftable/enhanceLeft';
import { mergeAverageOpposing } from '../../items/pillarShards/pc/channelling/craftable/mergeAverageOpposing';
import { redirectLeft } from '../../items/pillarShards/pc/channelling/jadeMine/redirectLeft';
import { redirectRight } from '../../items/pillarShards/pc/channelling/jadeMine/redirectRight';
import { spreadOut } from '../../items/pillarShards/pc/channelling/jadeMine/spreadOut';
import { pulseHealPillSMap } from '../../items/pills/combatPills/pulseHealPill';
import { mysticControlPillMap } from '../../items/pills/craftingPills/controlPill';
import { stabilityJadesMap } from '../../items/pills/craftingPills/stabilityJade';
import { heavenlySwordSectName } from '../../locations/locationNames';
import { easternLuYuShanPass } from '../../locations/pillarCreation/luYuShanLocations/easternLuYuShanPass';
import { luYuShanCenter1 } from '../../locations/pillarCreation/luYuShanLocations/luYuShanCenter1';
import { luYuShanEast2 } from '../../locations/pillarCreation/luYuShanLocations/luYuShanEast2';
import { luYuShanWest1 } from '../../locations/pillarCreation/luYuShanLocations/luYuShanWest1';
import { westernLuYuShanPass } from '../../locations/pillarCreation/luYuShanLocations/westernLuYuShanPass';
import { gatherClouds } from '../../techniques/cloud/1/gatherClouds';
import { lightningStrike } from '../../techniques/cloud/1/lightningStrike';
import { ballLightning } from '../../techniques/cloud/2/ballLightning';
import { cracklingShield } from '../../techniques/cloud/2/cracklingShield';
import { crushingDownpour } from '../../techniques/cloud/3/crushingDownpour';
import { flashStorm } from '../../techniques/cloud/3/flashStorm';
import { megavolt } from '../../techniques/cloud/3/megavolt';
import { bottledStorm } from '../../techniques/cloud/4/bottledStorm';
import { bitterCold } from '../../techniques/cloud/5/bitterCold';
import { creepingFrost } from '../../techniques/cloud/5/creepingFrost';
import { deluge } from '../../techniques/cloud/5/deluge';
// Art prompt: 1boy, solo, male focus, full body, standing, natural adult proportions, adult man, long black hair, high ponytail, cloth hair tie, light gray long robe, cross-collar, compact shoulder armor, silver chest clasp, belt seal, split sleeves, gray trousers, pale boots, left arm at side, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, holding sword, holding weapon, chinese sword, jian, straight sword, sword in right hand, visible blade, blade pointing down, simple background, white background
import icon from '../../../assets/npc/heavenlySwordSectCultivatorMV3.png';
import heavenlySwordSectCultivatorMV3SmilingPose from '../../../assets/npc/heavenlySwordSectCultivatorMV3-smiling.png';
import hitImageAsset from '../../../assets/npc/heavenlySwordSectCultivatorMV3-hit.png';
import offensiveImageAsset from '../../../assets/npc/heavenlySwordSectCultivatorMV3-offensive.png';
import portraitAsset from '../../../assets/npc/heavenlySwordSectCultivatorMV3Portrait.png';

const characterName = 'heavenlySwordSectCultivatorMV3';

export const heavenlySwordDiscipleMale3: Character = {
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
                  bottledStorm,
                  bitterCold,
                  gatherClouds,
                  creepingFrost,
                  crushingDownpour,
                  gatherClouds,
                  deluge,
                ],
              },
              {
                name: 'attack',
                techniques: [
                  flashStorm,
                  gatherClouds,
                  ballLightning,
                  cracklingShield,
                  lightningStrike,
                  gatherClouds,
                  megavolt,
                ],
              },
            ],
            stanceRotation: [
              {
                kind: 'single',
                stance: `attack`,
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
                      text: `He steps out of a stance when he sees you approaching, hands dropping to his sides. "Senior." He dips his head. "I'm ready."`,
                    },
                  ],
                },
                {
                  condition: 'realm >= pillarCreation',
                  children: [
                    {
                      kind: 'speech',
                      character: characterName,
                      pose: 'smiling',
                      text: `"A spar? Sure, a proper match beats drilling on your own any day."`,
                    },
                  ],
                },
                {
                  condition: '1',
                  children: [
                    {
                      kind: 'speech',
                      character: characterName,
                      text: `"A spar? Sure, its a good chance to practice a bit."`,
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
              text: `"Wow, I've never seen some of those techniques! Your style is quite intriguing."`,
            },
            {
              kind: 'speech',
              character: characterName,
              pose: 'smiling',
              text: `"I hope next time I can surprise you just the same!"`,
            },
          ],
          defeatSteps: [
            {
              kind: 'speech',
              character: characterName,
              pose: 'smiling',
              text: `"That was a good bout, next time I hope you make me break a sweat."`,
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
              text: `"If you're up for it, I do have something I need."`,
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
              amount: 5,
            },
            {
              item: { name: mysticControlPillMap.pillarCreation.name },
              amount: 4,
            },
            {
              item: { name: pulseHealPillSMap.pillarCreation.name },
              amount: 10,
            },
            {
              item: { name: stabilityJadesMap.pillarCreation.name },
              amount: 3,
            },
          ],
          availableItems: [
            {
              item: { name: enhanceLeft.name },
              amount: 1,
            },
            {
              item: { name: redirectLeft.name },
              amount: 3,
            },
            {
              item: { name: redirectRight.name },
              amount: 4,
            },
            {
              item: { name: spreadOut.name },
              amount: 2,
            },
            {
              item: { name: spiritCoreMap.pillarCreation.name },
              amount: 3,
            },
            {
              item: { name: mergeAverageOpposing.name },
              amount: 2,
            },
            {
              item: { name: marbledBone.name },
              amount: 8,
            },
            {
              item: { name: marbledClaw.name },
              amount: 4,
            },
            {
              item: { name: marbledFur.name },
              amount: 6,
            },
            {
              item: { name: marbledHide.name },
              amount: 3,
            },
            {
              item: { name: marbledScale.name },
              amount: 7,
            },
          ],
          acceptSteps: [
            {
              kind: 'speech',
              character: characterName,
              pose: 'smiling',
              text: `"What a welcome landfall. This will assist me greatly, thank you."`,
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
              text: `"No problem, thanks anyway."`,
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
              location: luYuShanWest1.name,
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
              location: luYuShanCenter1.name,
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
    smiling: heavenlySwordSectCultivatorMV3SmilingPose,
  },
  portrait: portraitAsset,

  hitImage: { image: hitImageAsset, scale: 1 },
  offensiveImage: { image: offensiveImageAsset, scale: 1 },
};
