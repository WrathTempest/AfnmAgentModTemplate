import { Character } from '../../../types/character';

// Art prompt: 1boy, solo, male focus, full body, standing, natural adult proportions, adult man, deep pointed hood, medium gray cross-collar robe, ragged shoulder mantle, silver brooch, round metal seals, wide sleeves, fitted bracers, torn split hem, gray trousers, gray boots, narrow ribbon tails, gloves, arms at sides, spread fingers, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, simple background, white background
import image from '../../../assets/npc/demonicCultivator1.png';
import demonicCultivator1AfraidPose from '../../../assets/npc/demonicCultivator1-afraid.png';
import portrait from '../../../assets/npc/demonicCultivator1Portrait.png';

import offensiveImage from '../../../assets/npc/demonicCultivator1-offensive.png';
import hitImage from '../../../assets/npc/demonicCultivator1-hit.png';

import {
  jingdiRiseName,
  jingdiRoostName,
  shanluFoothillsName,
} from '../../locations/locationNames';
import { getNumericReward } from '../../../util/getNumericReward';
import { enhancementDust } from '../../items/technique/dust';
import { exsanguinate } from '../../techniques/blood/2/exsanguinate';
import { getRealmQi } from '../../../util/getMaxQi';
import { riseFormationDestroyed } from '../../quests/questFlags';
import { consumeCorruption } from '../../techniques/blood/1/consumeCorruption';
import { healingPillMap } from '../../items/pills/combatPills/healingPill';
import { ironskinPillMap } from '../../items/pills/combatPills/ironskinPill';
import { formationBlade } from '../../items/combatConsumables/formationParts/formationBlade';
import { hardBone } from '../../items/material/bone';
import { hardClaw } from '../../items/material/claw';
import { surgingCorruption } from '../../techniques/blood/3/surgingCorruption';
import { congeal } from '../../techniques/blood/1/congeal';

const createCharacter = (characterName: string, condition: string): Character => ({
  name: characterName,
  gender: 'neutral',
  displayName: 'Demonic Acolyte',
  bio: 'A cultivator who has turned to arts that corrupt the soul, all in the desperate pursuit of power. The resulting internal damage has driven them mad, and they are willing to sacrifice anything to sate the unquenchable lust for advancement that rages within.',
  allegiance: undefined,
  condition: condition,
  definitions: [
    {
      condition: '1',
      kind: 'enemy',
      realm: 'qiCondensation',
      realmProgress: 'Middle',
      stats: [
        {
          condition: '1',
          stats: {
            difficulty: 'hard',
            battleLength: 'long',
            stances: [
              {
                name: 'attack',
                techniques: [
                  surgingCorruption,
                  exsanguinate,
                  congeal,
                  exsanguinate,
                  consumeCorruption,
                ],
              },
            ],
            stanceRotation: [
              {
                kind: 'single',
                stance: 'attack',
              },
            ],
            rotationOverrides: [],
            drops: [
              {
                item: healingPillMap.qiCondensation,
                chance: 0.5,
                amount: 2,
              },
              {
                item: ironskinPillMap.qiCondensation,
                chance: 0.3,
                amount: 1,
              },
              {
                item: formationBlade,
                chance: 0.3,
                amount: 1,
              },
              {
                item: hardBone,
                chance: 0.5,
                amount: 2,
              },
              {
                item: hardClaw,
                chance: 0.5,
                amount: 2,
              },
            ],
          },
        },
      ],
      attackEvent: [
        {
          condition: '1',
          event: [
            {
              kind: 'text',
              text: 'As you approach the demonic cultivator you can sense the corrupt qi within it washing over you in sickening waves. Such corruption can only be achieved through unspeakable acts in the pursuit of easy power. Such evil cannot be allowed to flourish.',
            },
            {
              kind: 'conditional',
              branches: [
                {
                  condition: 'realm >= coreFormation',
                  children: [
                    {
                      kind: 'speech',
                      character: characterName,
                      pose: 'afraid',
                      text: `The demonic cultivator stumbles back from you. "Your qi... You're a whole realm above me. The retribution has come. Please, spare me!"`,
                    },
                  ],
                },
                {
                  condition: '1',
                  children: [
                    {
                      kind: 'speech',
                      character: characterName,
                      text: `"Ah, another sorry disciple, eager to become an eternal furnace for my advancement along the true way. Surrender, {boy/girl}, and I'll make it quick."`,
                    },
                  ],
                },
              ],
            },
            {
              kind: 'fightCharacter',
              character: characterName,
              victory: [
                {
                  kind: 'qi',
                  amount: '' + Math.floor(getRealmQi('qiCondensation', 'Middle') * 0.5),
                },
                {
                  kind: 'markBeatCharacter',
                  character: characterName,
                },
                {
                  kind: 'speech',
                  character: characterName,
                  pose: 'afraid',
                  text: `"Nooo! I worked so hard to get here, how could I... Progenitor... willed..."`,
                },
                {
                  kind: 'text',
                  text: 'Then, with a final gasp, the cultivator slumps over dead, the corrupt qi in their body rampaging free and tearing them to shreds. You walk over and rifle through their clothing, taking anything of value.',
                },
                {
                  kind: 'money',
                  amount: '' + getNumericReward(500, 'qiCondensation', 'Middle'),
                },
                {
                  kind: 'addItem',
                  item: { name: enhancementDust.name },
                  amount: '10',
                },
                {
                  kind: 'text',
                  text: 'Standing, you leave the remains of the body behind. Spirit beasts will consume it within hours.',
                },
              ],
              defeat: [
                {
                  kind: 'text',
                  text: 'The demonic cultivator proves too strong for you, and you barely escape with your life.',
                },
                {
                  kind: 'exit',
                },
              ],
            },
          ],
        },
      ],
      encounters: [],
      locations: [
        {
          condition: '1',
          kind: 'random',
          locations: [
            {
              location: '',
              duration: { min: 0, max: 3 },
            },
            {
              location: '',
              duration: { min: 0, max: 3 },
            },
            {
              location: '',
              duration: { min: 0, max: 3 },
            },
            {
              location: shanluFoothillsName,
              duration: { min: 0, max: 2 },
            },
            {
              location: jingdiRiseName,
              duration: { min: 0, max: 2 },
            },
            {
              location: jingdiRoostName,
              duration: { min: 0, max: 2 },
            },
          ],
        },
      ],
      beatenResetMonths: 6,
    },
  ],
  image: image,
  poses: {
    afraid: demonicCultivator1AfraidPose,
  },
  portrait: portrait,
  hitImage: { image: hitImage, scale: 1 },
  offensiveImage: { image: offensiveImage, scale: 1 },
  aggressiveImage: { image: offensiveImage, scale: 1 },
  supportImage: { image: offensiveImage, scale: 1 },
  defensiveImage: { image: offensiveImage, scale: 1 },
  utilityImage: { image: offensiveImage, scale: 1 },
});

const characterName = 'demonicCultivatorIIIMid';
export const demonicCultivatorsIIIMid = [
  createCharacter(characterName, `${riseFormationDestroyed} == 0`),
  createCharacter(characterName + '1', 'realm == 3'),
  createCharacter(characterName + '2', 'realm == 3'),
];
