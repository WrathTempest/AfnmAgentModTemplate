import { Character, CharacterEncounter } from '../../../types/character';
import { tutorialComplete } from '../../quests/questFlags';

// Art prompt: 1girl, solo, female focus, full body, standing, natural adult proportions, adult woman, very long silver hair, cloth hair tie, light gray floor-length robe, cross-collar, medium gray inner dress, layered shoulder mantle, mountain brooch, ornate belt buckle, wide curling sleeves, layered skirt panels, gray cloth shoes, arms at sides, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, simple background, white background
import image from '../../../assets/npc/nineMountainSectCultivatorFIII.png';
import { sectDiscipleVisuals } from '../../sect/sectDiscipleVisuals';

import offensiveImage from '../../../assets/npc/nineMountainSectCultivatorFIII-aggressive.png';
import hitImage from '../../../assets/npc/nineMountainSectCultivatorFIII-hit.png';

import {
  jiaoRestStopName,
  jingdiRiseName,
  nineMountainSectName,
  northernRoadName,
  shanluFoothillsName,
  thirdMountainName,
} from '../../locations/locationNames';
import { getNumericReward } from '../../../util/getNumericReward';
import { maLingzhu } from '../../monsters/qiCondensation/malingzhu';
import { regenPillPlusMap } from '../../items/pills/combatPills/regenPill';
import { meteorKick } from '../../techniques/fist/1/meteorKick';
import { spinningKick } from '../../techniques/fist/3/spinningKick';
import { caojing } from '../../monsters/qiCondensation/caojing';
import { geziKite } from '../../monsters/qiCondensation/geziKite';
import { craneStance } from '../../techniques/fist/1/craneStance';
import portraitAsset from '../../../assets/npc/nineMountainSectCultivatorFIIIPortrait.png';

const characterName = 'nineMountainSectCultivatorFIII';

const northernRoadEncounter: CharacterEncounter = {
  id: 'northernRoadEncounter',
  condition: '1',
  event: [
    {
      kind: 'text',
      text: 'You are gliding along the long northern road, when a faint rumbling sounds in the distance. Looking on ahead, you see a cloud of dust racing along the plain, followed closely by a faint figure riding a flying sword, periodically blazing with golden light before flinging it out in earth-shaking blasts.',
    },
    {
      kind: 'choice',
      choices: [
        {
          text: 'Ignore the disturbance',
          children: [
            {
              kind: 'text',
              text: 'Deciding not to get involved in whatever the cultivator is doing, you turn and soar off in the opposite direction.',
            },
            {
              kind: 'exit',
            },
          ],
        },
        {
          text: 'Head towards the battle',
          children: [],
        },
      ],
    },
    {
      kind: 'text',
      text: 'You hurry towards the battle, and quickly come closer. The dust is being thrown up by a herd of Ma Lingzhu, and the figure seems to be a beautiful female cultivator, clad in the uniform of the Nine Mountain Sect.',
    },
    {
      kind: 'speech',
      character: characterName,
      pose: 'shouting',
      text: `"Hey! Hey you!" She shouts, spotting you. "This herd is on a rampage, and they're heading for the Rest Stop! Help me stop them, or it'll be trampled into dust!"`,
    },
    {
      kind: 'combat',
      enemies: [maLingzhu, maLingzhu, maLingzhu],
      victory: [
        {
          kind: 'text',
          text: 'Together, you and the female cultivator meet the herd head-on, and they break before your combined might. Then the plain is quiet once more, save for the heavy breathing of you and the woman, standing amidst the fallen herd.',
        },

        {
          kind: 'speech',
          character: characterName,
          pose: 'bowing',
          text: '"Thank you. I couldn\'t have stopped them without your help," she says, gratitude shining in her eyes. "Please, take this as a token of my thanks, I crafted them myself."',
        },
        {
          kind: 'addItem',
          item: { name: regenPillPlusMap.qiCondensation.name },
          amount: '3',
        },
        {
          kind: 'reputation',
          amount: '1',
          name: nineMountainSectName,
          max: 'honoured',
        },
        {
          kind: 'text',
          text: 'With a wave to the female cultivator, you leave her to the grisly task of disposing of the bodies.',
        },
      ],
      defeat: [
        {
          kind: 'text',
          text: 'The onslaught of the herd proves far too much for you, forcing you to flee for your life, leaving the woman to her fate.',
        },
        {
          kind: 'exit',
        },
      ],
    },
  ],
  cooldown: {
    min: 3,
    max: 6,
  },
  locations: [northernRoadName],
};

const shanluFoothillsEncounter: CharacterEncounter = {
  id: 'shanluFoothillsEncounter',
  condition: '1',
  event: [
    {
      kind: 'text',
      text: 'A reverberating chorus of rumbles split the still peace of the foothills, punctuated with feminine cries and the exploding thrums of techniques being unleashed. Their is evidently a fierce battle raging beyond the next hill.',
    },
    {
      kind: 'choice',
      choices: [
        {
          text: 'Ignore the battle',
          children: [
            {
              kind: 'text',
              text: 'Deciding not to get involved in whatever is causing the rucus, you turn and hurry off in the opposite direction.',
            },
            {
              kind: 'exit',
            },
          ],
        },
        {
          text: 'Head towards the battle',
          children: [],
        },
      ],
    },

    {
      kind: 'text',
      text: 'As you crest the hill the battle finally comes into view. A female cultivator, dressed like an Outer Disciple of the Nine Mountain Sect, is being pressed hard by a pack of Caojing. Energy flickers around her as she attacks, but the pack keep pressing in further. If left alone much longer, she will fall.',
    },
    {
      kind: 'combat',
      enemies: [caojing, caojing, caojing],
      victory: [
        {
          kind: 'text',
          text: 'Together, you and the female cultivator manage to overpower the Caojing, slaughtering the pack to its very last member. When they all lie still, the cultivator turns towards you, gratitude evident in her eyes.',
        },
        {
          kind: 'speech',
          character: characterName,
          pose: 'worried',
          text: '"Thank you, fellow disciple. Your timely aid saved me from a grave fate. I may not have much to offer in return, but please accept this token of my gratitude." She hands you a blood-stained pouch with one shaking hand.',
        },
        {
          kind: 'money',
          amount: '' + getNumericReward(500, 'qiCondensation', 'Middle'),
        },
        {
          kind: 'reputation',
          amount: '1',
          name: nineMountainSectName,
          max: 'honoured',
        },
        {
          kind: 'text',
          text: 'Then, with a faint smile, she staggers off towards the south, and the shelter of the Jiao Rest Stop.',
        },
      ],
      defeat: [
        {
          kind: 'text',
          text: 'The onslaught of the pack proves far too much for you, forcing you to flee for your life, leaving the woman to her fate.',
        },
        {
          kind: 'exit',
        },
      ],
    },
  ],
  cooldown: {
    min: 3,
    max: 6,
  },
  locations: [shanluFoothillsName],
};

const jingdiRiseEncounter: CharacterEncounter = {
  id: 'jingdiRiseEncounter',
  condition: '1',
  event: [
    {
      kind: 'text',
      text: 'As you traverse the rocky terrain near Jingdi Rise, the distant sound of clashing qi techniques catches your attention. Upon moving closer, you spot a young female outer disciple of the Nine Mountain Sect surrounded by a flock of Gezi Kite, their razor-sharp feathers glinting in the sunlight.',
    },
    {
      kind: 'choice',
      choices: [
        {
          text: 'Ignore the battle',
          children: [
            {
              kind: 'text',
              text: 'Deciding not to get involved in whatever the cultivator is doing, you turn and hurry off in the opposite direction.',
            },
            {
              kind: 'exit',
            },
          ],
        },
        {
          text: 'Approach the battleground',
          children: [],
        },
      ],
    },
    {
      kind: 'text',
      text: "You cautiously move closer, noticing the outer disciple's Fist techniques barely keeping the spirit beasts at bay. However, time seems to be against her, as the Gezi Kite relentlessly press on. Without your aid, she will fall.",
    },
    {
      kind: 'speech',
      character: characterName,
      pose: 'shouting',
      text: '"Fellow disciple! Aid me or flee!" She screams, before unleashing another earth-shaking blast of energy.',
    },
    {
      kind: 'choice',
      choices: [
        {
          text: 'Flee',
          children: [
            {
              kind: 'text',
              text: 'Deciding not to get involved in whatever the cultivator is doing, you turn and hurry off in the opposite direction.',
            },
            {
              kind: 'exit',
            },
          ],
        },
        {
          text: 'Aid the disciple',
          children: [],
        },
      ],
    },
    {
      kind: 'text',
      text: 'With determination, you engage the Gezi Kite alongside the outer disciple. Together, your combined efforts start to turn the battle in your favor.',
    },
    {
      kind: 'combat',
      enemies: [geziKite, geziKite, geziKite],
      victory: [
        {
          kind: 'text',
          text: "After a fierce struggle, you and the outer disciple manage to defeat the last of the Gezi Kite. The woman's face is streaked with sweat, but her eyes hold gratitude.",
        },
        {
          kind: 'speech',
          character: characterName,
          pose: 'bowing',
          text: '"Thank you for your assistance, {brother/sister}. The Kite are unusually aggressive as of late, and I fear without your intervention my journey would have come to an end. Is there any boon I can grant you as thanks?"',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Ask for wealth',
              children: [
                {
                  kind: 'speech',
                  character: characterName,
                  pose: 'offering',
                  text: '"Of course. Here, I hope this is enough." She hands you a pouch of Spirit Stones.',
                },
                {
                  kind: 'money',
                  amount: '' + getNumericReward(5000, 'qiCondensation', 'Middle'),
                },
              ],
            },
            {
              text: 'Ask for knowledge',
              children: [
                {
                  kind: 'speech',
                  character: characterName,
                  pose: 'smiling',
                  text: '"I can sure do that. Pill crafting is a particular fascination of mine. Here, let me see if I can teach you anything."',
                },
                {
                  kind: 'craftSkill',
                  amount: '1',
                  realm: 'qiCondensation',
                  realmProgress: 'Early',
                },
              ],
            },
          ],
        },
        {
          kind: 'reputation',
          amount: '1',
          name: nineMountainSectName,
          max: 'honoured',
        },
        {
          kind: 'speech',
          character: characterName,
          pose: 'smiling',
          text: '"Well then, I had best be going. Thank you for your help once again, {brother/sister}. May our paths cross once more." She says with a smile, before giving a quick wave and hurrying off.',
        },
      ],
      defeat: [
        {
          kind: 'text',
          text: 'The onslaught of the flock proves far too much for you, forcing you to flee for your life, leaving the woman to her fate.',
        },
        {
          kind: 'exit',
        },
      ],
    },
  ],
  cooldown: {
    min: 3,
    max: 6,
  },
  locations: [jingdiRiseName],
};

const nineMountainSectCultivatorFIII: Character = {
  gender: 'female',
  name: characterName,
  isGeneric: true,
  displayName: 'Inner Disciple',
  allegiance: 'Nine Mountains',
  bio: 'A young female outer disciple of the Nine Mountain Sect. Driven to succeed by the harsh conditions of the sect, she strives to advance and to live up to the lofty expectations laid upon her.',
  condition: tutorialComplete,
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
            difficulty: 'hard',
            battleLength: 'long',
            stances: [
              {
                name: 'attack',
                techniques: [craneStance, craneStance, spinningKick, spinningKick, meteorKick],
              },
            ],
            stanceRotation: [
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
              text: "You approach the cultivator, offering a spar to aid each other's training.",
            },
            {
              kind: 'conditional',
              branches: [
                {
                  condition: 'realm >= pillarCreation',
                  children: [
                    {
                      kind: 'rankReactiveDialogue',
                      playerAbove: [
                        {
                          kind: 'speech',
                          character: characterName,
                          pose: 'bowing',
                          text: `She looks at you for a moment, then closes the distance with a deliberate step and bows, fists clasped. "I know I'll lose." Her chin comes up when she straightens. "But I'll learn more from three exchanges with you than a year of sect practice."`,
                        },
                      ],
                      playerEqual: [
                        {
                          kind: 'speech',
                          character: characterName,
                          pose: 'bowing',
                          text: `She looks at you for a moment, then closes the distance with a deliberate step and rolls one shoulder. "Fellow disciple, your cultivation has pulled ahead of mine. Give me three exchanges, and I will find the gap in your form."`,
                        },
                      ],
                      playerBelow: [
                        {
                          kind: 'speech',
                          character: characterName,
                          pose: 'bowing',
                          text: `She looks at you for a moment, then closes the distance with a deliberate step and rolls one shoulder. "Junior disciple, your cultivation may be higher, but you still have a senior's eye on you. Give me three exchanges, and I will find the gap in your form."`,
                        },
                      ],
                    },
                  ],
                },
                {
                  condition: 'realm >= coreFormation',
                  children: [
                    {
                      kind: 'rankReactiveDialogue',
                      playerAbove: [
                        {
                          kind: 'speech',
                          character: characterName,
                          pose: 'bowing',
                          text: `She gives a clean salute, head inclining. "Senior cultivator. Tell me where I'm weak." She settles into her stance without waiting for a reply.`,
                        },
                      ],
                      playerEqual: [
                        {
                          kind: 'speech',
                          character: characterName,
                          pose: 'bowing',
                          text: `She gives a clean salute, head inclining. "Fellow disciple. At Core Formation, a flaw survives only if we refuse to name it. Tell me where I'm weak, and I will do the same for you." She settles into her stance without waiting for a reply.`,
                        },
                      ],
                      playerBelow: [
                        {
                          kind: 'speech',
                          character: characterName,
                          pose: 'bowing',
                          text: `She gives a clean salute, head inclining. "Junior disciple, Core Formation will not excuse a weak foundation. Show me where you are weak, and I will tell you how to fix it." She settles into her stance without waiting for a reply.`,
                        },
                      ],
                    },
                  ],
                },
                {
                  condition: '1',
                  children: [
                    {
                      kind: 'rankReactiveDialogue',
                      playerAbove: [
                        {
                          kind: 'speech',
                          character: characterName,
                          pose: 'bowing',
                          text: `She gives you a deep bow before dropping into a combat stance. "Good day, Senior. I know I am outmatched. Give me enough time to learn something before you put me on the ground."`,
                        },
                      ],
                      playerEqual: [
                        {
                          kind: 'speech',
                          character: characterName,
                          pose: 'bowing',
                          text: `She gives you a deep bow before dropping into a combat stance. "Good day {brother/sister}. An exchange of pointers would be most welcome. Please take care of me."`,
                        },
                      ],
                      playerBelow: [
                        {
                          kind: 'speech',
                          character: characterName,
                          pose: 'bowing',
                          text: `She gives you a deep bow before dropping into a combat stance. "Good day, junior disciple. Take the first step. I want to see whether your guard is as uncertain as your rank suggests."`,
                        },
                      ],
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
              name: nineMountainSectName,
              max: 'honoured',
            },
            {
              kind: 'speech',
              character: characterName,
              pose: 'smiling',
              text: `"Ah! You're a formidable opponent! I see I have much to meditate upon."`,
            },
            {
              kind: 'speech',
              character: characterName,
              pose: 'smiling',
              text: `"Next time I will be the victor!"`,
            },
          ],
          defeatSteps: [
            {
              kind: 'speech',
              character: characterName,
              pose: 'smiling',
              text: `"A good fight! Yet, I feel you let your guard down at the end. Maybe next time you'll emerge victorious."`,
            },
          ],
          cooldown: 3,
        },
      ],
      encounters: [northernRoadEncounter, shanluFoothillsEncounter, jingdiRiseEncounter],
      locations: [
        {
          condition: '1',
          kind: 'random',
          locations: [
            {
              location: thirdMountainName,
              duration: { min: 1, max: 1 },
            },
            {
              location: thirdMountainName,
              duration: { min: 1, max: 1 },
            },
            {
              location: thirdMountainName,
              duration: { min: 1, max: 1 },
            },
            {
              location: thirdMountainName,
              duration: { min: 1, max: 1 },
            },
            {
              location: thirdMountainName,
              duration: { min: 1, max: 1 },
            },
            {
              location: '',
              duration: { min: 1, max: 1 },
            },
            {
              location: '',
              duration: { min: 1, max: 1 },
            },
            {
              location: '',
              duration: { min: 1, max: 1 },
            },
            {
              location: northernRoadName,
              duration: { min: 1, max: 1 },
            },
            {
              location: jiaoRestStopName,
              duration: { min: 1, max: 1 },
            },
            {
              location: jingdiRiseName,
              duration: { min: 1, max: 1 },
            },
            {
              location: '',
              duration: { min: 1, max: 1 },
            },
            {
              location: shanluFoothillsName,
              duration: { min: 1, max: 1 },
            },
            {
              location: shanluFoothillsName,
              duration: { min: 1, max: 1 },
            },
            {
              location: jiaoRestStopName,
              duration: { min: 1, max: 1 },
            },
            {
              location: northernRoadName,
              duration: { min: 1, max: 1 },
            },
          ],
        },
      ],
    },
  ],
  image: image,
  poses: sectDiscipleVisuals.femaleIII.poses,
  portrait: portraitAsset,

  hitImage: { image: hitImage, scale: 1 },
  aggressiveImage: { image: offensiveImage, scale: 1 },
};

export const nineMountainSectCultivatorsFIII = [
  nineMountainSectCultivatorFIII,
  {
    ...nineMountainSectCultivatorFIII,
    name: characterName + 1,
    condition: `realm == 3 && ${tutorialComplete} == 1`,
  },
  {
    ...nineMountainSectCultivatorFIII,
    name: characterName + 2,
    condition: `realm == 3 && ${tutorialComplete} == 1`,
  },
];
