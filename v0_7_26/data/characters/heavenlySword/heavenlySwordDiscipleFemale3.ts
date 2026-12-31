import { Character } from '../../../types';
import { condensedQiElixirMap } from '../../items/elixir/condensedQiElixir';
import { tinglingPowderJadeElixirMap } from '../../items/elixir/tinglingPowderJade';
import { fruitVMap } from '../../items/fruit/fruits';
import { starEssenceFruit } from '../../items/fruit/lifespanFruit';
import { marbledBone } from '../../items/material/bone';
import { marbledClaw } from '../../items/material/claw';
import { marbledFur } from '../../items/material/fur';
import { marbledHide } from '../../items/material/hide';
import { orichalcumIngot } from '../../items/material/orichalcumIngot';
import { primordialVoidSeed } from '../../items/material/primordialVoidSeed';
import { marbledScale } from '../../items/material/scale';
import { spiritCoreMap } from '../../items/material/spiritCore';
import { mergeShard } from '../../items/pillarShards/pc/channelling/jadeMine/mergeShard';
import { pillarStabilizer } from '../../items/pillarShards/pc/absorbers/jadeMine/pillarStabilizer';
import { stablizerSplitter } from '../../items/pillarShards/pc/channelling/fallenStar/stablizerSplitter';
import { upgradeJadeV } from '../../items/upgradeJade';
import { heavenlySwordSectName } from '../../locations/locationNames';
import { easternLuYuShanPass } from '../../locations/pillarCreation/luYuShanLocations/easternLuYuShanPass';
import { luYuShanCenter1 } from '../../locations/pillarCreation/luYuShanLocations/luYuShanCenter1';
import { luYuShanEast1 } from '../../locations/pillarCreation/luYuShanLocations/luYuShanEast1';
import { luYuShanWest1 } from '../../locations/pillarCreation/luYuShanLocations/luYuShanWest1';
import { westernLuYuShanPass } from '../../locations/pillarCreation/luYuShanLocations/westernLuYuShanPass';
import { gatherClouds } from '../../techniques/cloud/1/gatherClouds';
import { lightningStrike } from '../../techniques/cloud/1/lightningStrike';
import { soothingMist } from '../../techniques/cloud/1/soothingMist';
import { controlledTempest } from '../../techniques/cloud/2/controlledTempest';
import { cracklingShield } from '../../techniques/cloud/2/cracklingShield';
import { chokingFog } from '../../techniques/cloud/3/chokingFog';
import { megavolt } from '../../techniques/cloud/3/megavolt';
import { bottledStorm } from '../../techniques/cloud/4/bottledStorm';
import { headwind } from '../../techniques/cloud/4/headwind';
import { abundantDew } from '../../techniques/cloud/5/abundantDew';
import { fulguration } from '../../techniques/cloud/5/fulguration';
import { stormSurgeGenerator } from '../../techniques/cloud/5/stormSurgeGenerator';
// Art prompt: 1girl, solo, female focus, full body, standing, natural adult proportions, adult woman, long silver hair, silver hairpin, light gray floor-length robe, cross-collar, compact shoulder guards, round throat clasp, belt seal, split sleeves, divided skirt panels, pale cloth boots, left arm at side, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, holding sword, holding weapon, chinese sword, jian, straight sword, sword in right hand, visible blade, blade pointing down, simple background, white background
import icon from '../../../assets/npc/heavenlySwordSectCultivatorFV3.png';
import heavenlySwordSectCultivatorFV3SternPose from '../../../assets/npc/heavenlySwordSectCultivatorFV3-stern.png';
import heavenlySwordSectCultivatorFV3SmilingPose from '../../../assets/npc/heavenlySwordSectCultivatorFV3-smiling.png';
import hitImageAsset from '../../../assets/npc/heavenlySwordSectCultivatorFV3-hit.png';
import offensiveImageAsset from '../../../assets/npc/heavenlySwordSectCultivatorFV3-offensive.png';
import portraitAsset from '../../../assets/npc/heavenlySwordSectCultivatorFV3Portrait.png';

const characterName = 'heavenlySwordSectCultivatorFV3';

export const heavenlySwordDiscipleFemale3: Character = {
  gender: 'female',
  name: characterName,
  isGeneric: true,
  displayName: 'Core Disciple',
  allegiance: 'Heavenly Sword',
  bio: 'A female disciple of the Heavenly Sword Sect. Guided by the elders of her sect, she strives to supply back to the sect what they have rendered her.',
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
                name: 'attack',
                techniques: [
                  headwind,
                  fulguration,
                  stormSurgeGenerator,
                  cracklingShield,
                  soothingMist,
                  lightningStrike,
                  megavolt,
                ],
              },
              {
                name: 'heal',
                techniques: [
                  bottledStorm,
                  chokingFog,
                  gatherClouds,
                  controlledTempest,
                  abundantDew,
                  gatherClouds,
                  controlledTempest,
                ],
              },
            ],
            stanceRotation: [
              {
                kind: 'single',
                stance: 'heal',
              },
              {
                kind: 'single',
                stance: 'attack',
              },
            ],
            rotationOverrides: [],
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
              text: `"A spar? Excellent, I've always wondered how a Nine Mountain disciple fights."`,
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
              text: `"Incredible! You wouldn't be one of the great sects otherwise I suppose!"`,
            },
            {
              kind: 'speech',
              character: characterName,
              pose: 'smiling',
              text: `"Next time I won't lose, so be prepared!"`,
            },
          ],
          defeatSteps: [
            {
              kind: 'speech',
              character: characterName,
              pose: 'smiling',
              text: `"I win this time! You'll have to train harder to compare."`,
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
              text: `"Oh, perfect! None of my fellow disciples have what I want."`,
            },
          ],
          requestItems: [
            {
              item: { name: fruitVMap.celestial.name },
              amount: 2,
            },
            {
              item: { name: fruitVMap.cloud.name },
              amount: 3,
            },
            {
              item: { name: starEssenceFruit.name },
              amount: 1,
            },
            {
              item: { name: tinglingPowderJadeElixirMap.pillarCreation.name },
              amount: 2,
            },
            {
              item: { name: condensedQiElixirMap.pillarCreation.name },
              amount: 4,
            },
            {
              item: { name: upgradeJadeV.name },
              amount: 1,
            },
          ],
          availableItems: [
            {
              item: { name: stablizerSplitter.name },
              amount: 1,
            },
            {
              item: { name: pillarStabilizer.name },
              amount: 3,
            },
            {
              item: { name: mergeShard.name },
              amount: 2,
            },
            {
              item: { name: primordialVoidSeed.name },
              amount: 4,
            },
            {
              item: { name: spiritCoreMap.pillarCreation.name },
              amount: 3,
            },
            {
              item: { name: orichalcumIngot.name },
              amount: 3,
            },
            {
              item: { name: marbledBone.name },
              amount: 7,
            },
            {
              item: { name: marbledClaw.name },
              amount: 4,
            },
            {
              item: { name: marbledFur.name },
              amount: 3,
            },
            {
              item: { name: marbledHide.name },
              amount: 6,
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
              text: `"Yes finally! I've been searching forever! Thank you so much!"`,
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
              text: `"Oh, you as well, huh?"`,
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
              location: luYuShanEast1.name,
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
    smiling: heavenlySwordSectCultivatorFV3SmilingPose,
    stern: heavenlySwordSectCultivatorFV3SternPose,
  },
  portrait: portraitAsset,

  hitImage: { image: hitImageAsset, scale: 1 },
  offensiveImage: { image: offensiveImageAsset, scale: 1 },
};
