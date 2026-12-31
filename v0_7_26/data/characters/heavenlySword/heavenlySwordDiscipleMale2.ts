import { Character } from '../../../types';
import { condensedQiElixirMap } from '../../items/elixir/condensedQiElixir';
import { fruitVMap } from '../../items/fruit/fruits';
import { starEssenceFruit } from '../../items/fruit/lifespanFruit';
import { marbledBone } from '../../items/material/bone';
import { marbledClaw } from '../../items/material/claw';
import { marbledFur } from '../../items/material/fur';
import { marbledHide } from '../../items/material/hide';
import { pillarRemnantDantian, pillarRemnantMeridians } from '../../items/material/pillarRemnants';
import { marbledScale } from '../../items/material/scale';
import { spiritCoreMap } from '../../items/material/spiritCore';
import { witheringFiber } from '../../items/material/witheringFiber';
import { grandGemShard } from '../../items/pillarShards/pc/absorbers/fallenStar/grandCoreGem';
import { lifeFoundation } from '../../items/pillarShards/pc/absorbers/craftable/lifeFoundation';
import { soulReinforcer } from '../../items/pillarShards/pc/absorbers/jadeMine/soulReinforcer';
import { upgradeJadeV } from '../../items/upgradeJade';
import { heavenlySwordSectName } from '../../locations/locationNames';
import { moonrise } from '../../techniques/celestial/1/moonrise';
import { sunrise } from '../../techniques/celestial/1/sunrise';
import { eclipticBlast } from '../../techniques/celestial/2/eclipticBlast';
import { heavenlyBlast } from '../../techniques/celestial/2/heavenlyBlast';
import { guardianStar } from '../../techniques/celestial/3/guardianStar';
import { twilightFlare } from '../../techniques/celestial/3/twilightFlare';
import { blazingResurgance } from '../../techniques/celestial/4/blazingResurgance';
import { celestialAlignment } from '../../techniques/celestial/4/celestialAlignment';
import { heavenlyEnhancement } from '../../techniques/celestial/4/heavenlyEnhancement';
import { rotationOfTheHeavens } from '../../techniques/celestial/4/rotationOfTheHeavens';
import { astralConvergence } from '../../techniques/celestial/5/astralConvergence';
import { harmonicAnnihilation } from '../../techniques/celestial/5/harmonicAnnihilation';
import { harmonicAttunement } from '../../techniques/celestial/5/harmonicAttunement';
// Art prompt: 1boy, solo, male focus, full body, standing, natural adult proportions, adult man, long black hair, low ponytail, metal hairpin, light gray long robe, cross-collar, single shoulder guard, round throat clasp, wide belt, wide sleeves, gray trousers, pale boots, left hand open, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, holding sword, holding weapon, chinese sword, jian, straight sword, sword in right hand, visible blade, blade pointing down, simple background, white background
import icon from '../../../assets/npc/heavenlySwordSectCultivatorMV2.png';
import heavenlySwordSectCultivatorMV2BowingPose from '../../../assets/npc/heavenlySwordSectCultivatorMV2-bowing.png';
import heavenlySwordSectCultivatorMV2SmilingPose from '../../../assets/npc/heavenlySwordSectCultivatorMV2-smiling.png';
import heavenlySwordSectCultivatorMV2SternPose from '../../../assets/npc/heavenlySwordSectCultivatorMV2-stern.png';
import hitImageAsset from '../../../assets/npc/heavenlySwordSectCultivatorMV2-hit.png';
import offensiveImageAsset from '../../../assets/npc/heavenlySwordSectCultivatorMV2-offensive.png';
import portraitAsset from '../../../assets/npc/heavenlySwordSectCultivatorMV2Portrait.png';

const characterName = 'heavenlySwordSectCultivatorMV2';

export const heavenlySwordDiscipleMale2: Character = {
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
            qiDroplets: 1,
            stances: [
              {
                name: 'setup',
                techniques: [
                  rotationOfTheHeavens,
                  sunrise,
                  blazingResurgance,
                  moonrise,
                  heavenlyBlast,
                  heavenlyEnhancement,
                  astralConvergence,
                ],
              },
              {
                name: 'setup2',
                techniques: [
                  guardianStar,
                  heavenlyEnhancement,
                  celestialAlignment,
                  harmonicAttunement,
                  twilightFlare,
                  eclipticBlast,
                  harmonicAnnihilation,
                ],
              },
              {
                name: 'attack',
                techniques: [
                  guardianStar,
                  heavenlyEnhancement,
                  twilightFlare,
                  eclipticBlast,
                  eclipticBlast,
                  eclipticBlast,
                  harmonicAnnihilation,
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
                stance: `setup`,
                condition: `1`,
              },
              {
                kind: 'single',
                stance: `setup2`,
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
              text: `"Oh a spar? Here? You know what, let's do it. Its been a while, so I hope I don't embarass myself."`,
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
              text: `"Ahh, just as I expected, I really made a fool of myself."`,
            },
            {
              kind: 'speech',
              character: characterName,
              pose: 'smiling',
              text: `"Can't complain though, I figured out plenty of flaws to work on."`,
            },
          ],
          defeatSteps: [
            {
              kind: 'speech',
              character: characterName,
              text: `"I... won? I did not expect this result..."`,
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
              text: `"Oh, I do have something I've been needing, if you're willing."`,
            },
          ],
          requestItems: [
            {
              item: { name: fruitVMap.celestial.name },
              amount: 1,
            },
            {
              item: { name: fruitVMap.cloud.name },
              amount: 8,
            },
            {
              item: { name: starEssenceFruit.name },
              amount: 3,
            },
            {
              item: { name: upgradeJadeV.name },
              amount: 2,
            },
            {
              item: { name: condensedQiElixirMap.pillarCreation.name },
              amount: 5,
            },
            {
              item: { name: lifeFoundation.name },
              amount: 2,
            },
            {
              item: { name: grandGemShard.name },
              amount: 1,
            },
          ],
          availableItems: [
            {
              item: { name: soulReinforcer.name },
              amount: 1,
            },
            {
              item: { name: witheringFiber.name },
              amount: 3,
            },
            {
              item: { name: pillarRemnantDantian.name },
              amount: 1,
            },
            {
              item: { name: pillarRemnantMeridians.name },
              amount: 1,
            },
            {
              item: { name: spiritCoreMap.pillarCreation.name },
              amount: 1,
            },
            {
              item: { name: marbledBone.name },
              amount: 3,
            },
            {
              item: { name: marbledClaw.name },
              amount: 7,
            },
            {
              item: { name: marbledFur.name },
              amount: 2,
            },
            {
              item: { name: marbledHide.name },
              amount: 8,
            },
            {
              item: { name: marbledScale.name },
              amount: 6,
            },
          ],
          acceptSteps: [
            {
              kind: 'speech',
              character: characterName,
              pose: 'smiling',
              text: `"Perfect, just what I was needing. Many thanks {sir/ma'am}."`,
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
              text: `"No worries, it wasn't fated."`,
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
                min: 4,
                max: 6,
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
    bowing: heavenlySwordSectCultivatorMV2BowingPose,
    smiling: heavenlySwordSectCultivatorMV2SmilingPose,
    stern: heavenlySwordSectCultivatorMV2SternPose,
  },
  portrait: portraitAsset,

  hitImage: { image: hitImageAsset, scale: 1 },
  offensiveImage: { image: offensiveImageAsset, scale: 1 },
};
