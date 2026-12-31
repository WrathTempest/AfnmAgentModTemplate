import { Character, CharacterEncounter } from '../../../types/character';
import { tutorialComplete } from '../../quests/questFlags';

// Art prompt: 1boy, solo, male focus, full body, standing, natural adult proportions, adult man, very long black hair, tied hair, metal hair clasp, light gray long robe, cross-collar, medium gray inner tunic, pointed shoulder armor, mountain brooch, wide belt, belt seal, wide gray sleeves, split robe, gray trousers, cloth boots, hands at sides, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, simple background, white background
import image from '../../../assets/npc/nineMountainSectCultivatorMII.png';
import { sectDiscipleVisuals } from '../../sect/sectDiscipleVisuals';

import offensiveImage from '../../../assets/npc/nineMountainSectCultivatorMII-aggressive.png';
import hitImage from '../../../assets/npc/nineMountainSectCultivatorMII-hit.png';

import {
  crystalShoreName,
  fallingStarObservatoryName,
  feitengLakeName,
  gaoyuPlateauName,
  nineMountainSectName,
  thirdMountainName,
  starDrapedPeakName,
  theAscentName,
} from '../../locations/locationNames';
import { houlu } from '../../monsters/meridianOpening/houlu';
import { shanwonui } from '../../monsters/meridianOpening/shanwonui';
import { shanwonuiShell } from '../../items/treasure/shanwonuiShell';
import { fuyun } from '../../monsters/meridianOpening/fuyun';
import { livingMeteor } from '../../items/material/livingMeteor';
import { taoheti } from '../../monsters/meridianOpening/taoheti';
import { craneStance } from '../../techniques/fist/1/craneStance';
import { flashingFootwork } from '../../techniques/fist/2/flashingFootwork';
import { crashingMountain } from '../../techniques/fist/2/crashingMountain';
import { condensedQiElixirMap } from '../../items/elixir/condensedQiElixir';
import { healingPillPlusMap } from '../../items/pills/combatPills/healingPill';
import portraitAsset from '../../../assets/npc/nineMountainSectCultivatorMIIPortrait.png';

const characterName = 'nineMountainSectCultivatorMII';

const gaoyuPlateauEncounter: CharacterEncounter = {
  id: 'gaoyuPlateauEncounter',
  condition: '1',
  event: [
    {
      kind: 'text',
      text: 'As you traverse the windswept expanse of the plateau, the sound of crashing rock and guttural roars echo through the air. Running forward, you come upon a wide flattened opening and witness a fierce battle between a male cultivator and a hulking Houlu, its massive form wreathed in flames.',
    },
    {
      kind: 'choice',
      choices: [
        {
          text: 'Turn away from the fight',
          children: [
            {
              kind: 'text',
              text: 'Preferring not to intervene, you turn and hurry off in the opposite direction.',
            },
            {
              kind: 'exit',
            },
          ],
        },
        {
          text: 'Join the fight',
          children: [],
        },
      ],
    },
    {
      kind: 'combat',
      enemies: [houlu],
      victory: [
        {
          kind: 'text',
          text: 'With a final, decisive strike, you bring the mighty Houlu to its knees, its fiery form sputtering out until nothing remains but a broken corpse.',
        },
        {
          kind: 'text',
          text: 'The male cultivator, bloodied but unbowed, nods his thanks, his eyes filled with gratitude.',
        },
        {
          kind: 'speech',
          character: characterName,
          pose: 'bowing',
          text: `"You fought valiantly, {brother/sister}. May our paths cross again under brighter skies. Here, take this token of my gratitude."`,
        },
        {
          kind: 'addItem',
          item: { name: healingPillPlusMap.meridianOpening.name },
          amount: '3',
        },
        {
          kind: 'reputation',
          amount: '1',
          name: nineMountainSectName,
          max: 'respected',
        },
        {
          kind: 'text',
          text: 'With a mutual respect forged in battle, you and the male cultivator part ways, each continuing on your respective journeys.',
        },
      ],
      defeat: [
        {
          kind: 'text',
          text: 'Despite your best efforts, the strength of the Houlu proves overwhelming, driving you back with wounds both physical and spiritual.',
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
  locations: [gaoyuPlateauName],
};

const theAscentEncounter: CharacterEncounter = {
  id: 'theAscentEncounter',
  condition: '1',
  event: [
    {
      kind: 'text',
      text: 'The path up the Ascent narrows and narrows, until you can only advance by shuffling slowly along, back pressed against the rock. Then, suddenly, the way ahead is blocked by a wall of shells. The clash of battle emanates from beyond that wall, and you can just barely make out the figure of a male cultivator clad in the uniform of an outer disciple of the Nine Mountain Sect battling the herd of Shanwonui. If left alone, they will surely overwhelm him.',
    },
    {
      kind: 'choice',
      choices: [
        {
          text: 'Leave him to his battle',
          children: [
            {
              kind: 'text',
              text: 'You turn and hurry back down the path, leaving the male cultivator to his fate.',
            },
            {
              kind: 'exit',
            },
          ],
        },
        {
          text: 'Help him',
          children: [],
        },
      ],
    },
    {
      kind: 'combat',
      enemies: [shanwonui, shanwonui, shanwonui],
      victory: [
        {
          kind: 'text',
          text: 'With swift and decisive strikes, you drive back the pack of Shanwonui, their snarls fading into silence as those left alive clamber off down the cliff out of sight.',
        },
        {
          kind: 'text',
          text: 'The male cultivator, visibly relieved, approaches you with gratitude shining in his eyes.',
        },
        {
          kind: 'speech',
          character: characterName,
          pose: 'bowing',
          text: `"Thank you, I thought this place would finally be my end. Please, take what you like from the bodies, you've earned it more than I."`,
        },
        {
          kind: 'addItem',
          item: { name: shanwonuiShell.name },
          amount: '3',
        },
        {
          kind: 'reputation',
          amount: '1',
          name: nineMountainSectName,
          max: 'respected',
        },
        {
          kind: 'speech',
          character: characterName,
          pose: 'bowing',
          text: `"Now I will take my leave. Thank you again, {brother/sister}."`,
        },
      ],
      defeat: [
        {
          kind: 'text',
          text: 'Despite your valiant efforts, the relentless onslaught of the Shanwonui overwhelms you, forcing you to retreat with the trapped cultivator still in peril.',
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
  locations: [theAscentName],
};

const feitengLakeEncounter: CharacterEncounter = {
  id: 'feitengLakeEncounter',
  condition: '1',
  event: [
    {
      kind: 'text',
      text: "As you explore the boiling waters of the lake, you spot a male cultivator struggling with a massive net. Upon closer inspection, you see that it's filled with thrashing Taoheti, their scales shimmering in the sunlight. Spotting you, the male cultivator waves you over.",
    },
    {
      kind: 'speech',
      character: characterName,
      pose: 'smiling',
      text: `"Greetings {brother/sister}! As you can see I've manage to get quite the haul here! However, this number is proving a challenge for me to deal with. With your assistance, however, we can swiftly dispatch them and claim their essence for our cultivation. What do you say?"`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"No thank you, I'm busy."`,
          children: [
            {
              kind: 'speech',
              character: characterName,
              text: `"Your loss."`,
            },
            {
              kind: 'exit',
            },
          ],
        },
        {
          text: `"It would be my honour"`,
          children: [],
        },
      ],
    },
    {
      kind: 'combat',
      enemies: [taoheti, taoheti, taoheti],
      victory: [
        {
          kind: 'text',
          text: 'With precise strikes and coordinated efforts, you and the male cultivator make short work of the Taoheti shoal, their bodies lying still upon the lake banks.',
        },
        {
          kind: 'speech',
          character: characterName,
          pose: 'smiling',
          text: `The cultivator turns to you, gratitude shining in his eyes. "Thank you, {brother/sister}. Together, we have achieved a great victory over these formidable foes. Here, I've distilled some of the excess essence into elixirs, take a few, with my gratitude."`,
        },
        {
          kind: 'addItem',
          item: { name: condensedQiElixirMap.meridianOpening.name },
          amount: '3',
        },
        {
          kind: 'reputation',
          amount: '1',
          name: nineMountainSectName,
          max: 'respected',
        },
        {
          kind: 'text',
          text: 'With a sense of accomplishment and camaraderie, you and the male cultivator part ways, each continuing on your respective journeys.',
        },
      ],
      defeat: [
        {
          kind: 'text',
          text: 'Despite your best efforts, the sheer number and ferocity of the Taoheti overwhelm you, forcing you and the cultivator to retreat, the creatures escaping back into the depths of the lake.',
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
  locations: [feitengLakeName],
};

const starDrapedPeakEncounter: CharacterEncounter = {
  id: 'starDrapedPeakEncounter',
  condition: '1',
  event: [
    {
      kind: 'text',
      text: 'You find yourself at the edge of a vast crater, the earth scorched and cracked from the impact of a meteor. As you survey the desolate landscape, a fellow male cultivator clad in the uniform of an outer disciple of the Nine Mountain Sect approaches you, his eyes gleaming with determination.',
    },
    {
      kind: 'speech',
      character: characterName,
      pose: 'smiling',
      text: `"Greetings, {brother/sister}! I have sensed the presence of a Fuyun lurking in the vicinity of this crater. Would you be willing to join me in its hunt? In return, I offer you the remains of this meteor, I'm sure you can find a use for its power."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"I'm afraid I do not have the time"`,
          children: [
            {
              kind: 'speech',
              character: characterName,
              text: `"Your loss."`,
            },
            {
              kind: 'exit',
            },
          ],
        },
        {
          text: `"You have yourself a deal"`,
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: characterName,
      pose: 'smiling',
      text: `"Come then, the Fuyun is close!"`,
    },
    {
      kind: 'combat',
      enemies: [fuyun],
      victory: [
        {
          kind: 'text',
          text: 'After a fierce battle, you emerge victorious, the defeated Fuyun crashing down to the star-lit rock.',
        },
        {
          kind: 'text',
          text: 'The male cultivator approaches you, his expression one of gratitude and respect.',
        },
        {
          kind: 'speech',
          character: characterName,
          pose: 'smiling',
          text: `"Well fought, {brother/sister}! As promised, here are the remains of the meteor, a token of our shared triumph."`,
        },
        {
          kind: 'addItem',
          item: { name: livingMeteor.name },
          amount: '1',
        },
        {
          kind: 'reputation',
          amount: '1',
          name: nineMountainSectName,
          max: 'respected',
        },
        {
          kind: 'text',
          text: 'With a sense of accomplishment and camaraderie, you and the male cultivator part ways, each carrying the spoils of the hunt.',
        },
      ],
      defeat: [
        {
          kind: 'text',
          text: 'Despite your best efforts, the Fuyun proves too formidable, forcing you and the male cultivator to flee.',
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
  locations: [starDrapedPeakName],
};

const nineMountainSectCultivatorMII: Character = {
  gender: 'male',
  name: characterName,
  isGeneric: true,
  displayName: 'Outer Disciple',
  allegiance: 'Nine Mountains',
  bio: 'A young male outer disciple of the Nine Mountain Sect. Driven to succeed by the harsh conditions of the sect, he strives to advance and to live up to the lofty expectations laid upon him.',
  condition: tutorialComplete,
  definitions: [
    {
      kind: 'neutral',
      condition: '1',
      realm: 'meridianOpening',
      realmProgress: 'Late',
      stats: [
        {
          condition: '1',
          stats: {
            difficulty: 'hard',
            battleLength: 'long',
            stances: [
              {
                name: 'attack',
                techniques: [craneStance, craneStance, flashingFootwork, crashingMountain],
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
                          text: `His bow goes deep the moment he sees you, fists clasped and head low. "A cultivator of your standing, asking me for a spar," he murmurs. He straightens, and he's grinning. "I'll give everything I have. Please, don't go easy on me."`,
                        },
                      ],
                      playerEqual: [
                        {
                          kind: 'speech',
                          character: characterName,
                          pose: 'stern',
                          text: `He drops into a ready stance and fixes his eyes on your shoulders. "Fellow disciple, your cultivation has passed mine, but our ranks are equal. Let us see whether your opening form holds when I start looking for gaps."`,
                        },
                      ],
                      playerBelow: [
                        {
                          kind: 'speech',
                          character: characterName,
                          pose: 'stern',
                          text: `He drops into a ready stance and fixes his eyes on your shoulders. "Junior disciple, a deeper reservoir of qi will not save a sloppy opening. Let us see whether your form holds when I start looking for gaps."`,
                        },
                      ],
                    },
                  ],
                },
                {
                  condition: 'realm >= qiCondensation',
                  children: [
                    {
                      kind: 'rankReactiveDialogue',
                      playerAbove: [
                        {
                          kind: 'speech',
                          character: characterName,
                          pose: 'bowing',
                          text: `He presses his fists together and bows. "Senior cultivator, please take care of me." He meets your eyes when he straightens, expression sharp. "I'll do my best to make this worth your time."`,
                        },
                      ],
                      playerEqual: [
                        {
                          kind: 'speech',
                          character: characterName,
                          pose: 'bowing',
                          text: `He presses his fists together and bows. "Fellow disciple, I want to see which of us can keep a clear head once the first exchange turns ugly." He settles into his stance, expression sharp.`,
                        },
                      ],
                      playerBelow: [
                        {
                          kind: 'speech',
                          character: characterName,
                          pose: 'bowing',
                          text: `He presses his fists together and bows. "Junior disciple, Qi Condensation gives you options. Show me that you know how to use them before I close them off." He settles into his stance, expression sharp.`,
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
                          text: `He gives you a deep bow before dropping into a combat stance. "Good day, Senior. Do not go easy on me. I want to know exactly where my form gives way."`,
                        },
                      ],
                      playerEqual: [
                        {
                          kind: 'speech',
                          character: characterName,
                          pose: 'bowing',
                          text: `He gives you a deep bow before dropping into a combat stance. "Good day {brother/sister}. An exchange of pointers would be most welcome. Please take care of me."`,
                        },
                      ],
                      playerBelow: [
                        {
                          kind: 'speech',
                          character: characterName,
                          pose: 'bowing',
                          text: `He gives you a deep bow before dropping into a combat stance. "Good day, junior disciple. No excuses once we begin. Show me your opening."`,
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
              max: 'respected',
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
      encounters: [
        gaoyuPlateauEncounter,
        theAscentEncounter,
        feitengLakeEncounter,
        starDrapedPeakEncounter,
      ],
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
              location: '',
              duration: { min: 1, max: 1 },
            },
            {
              location: thirdMountainName,
              duration: { min: 1, max: 1 },
            },
            {
              location: fallingStarObservatoryName,
              duration: { min: 1, max: 1 },
            },
            {
              location: crystalShoreName,
              duration: { min: 1, max: 1 },
            },
            {
              location: '',
              duration: { min: 1, max: 1 },
            },
            {
              location: gaoyuPlateauName,
              duration: { min: 1, max: 1 },
            },
            {
              location: theAscentName,
              duration: { min: 1, max: 1 },
            },
            {
              location: starDrapedPeakName,
              duration: { min: 1, max: 1 },
            },
            {
              location: feitengLakeName,
              duration: { min: 1, max: 1 },
            },
          ],
        },
      ],
    },
  ],
  image: image,
  poses: sectDiscipleVisuals.maleII.poses,
  portrait: portraitAsset,
  hitImage: { image: hitImage, scale: 1 },
  aggressiveImage: { image: offensiveImage, scale: 1 },
};

export const nineMountainSectCultivatorsMII = [
  nineMountainSectCultivatorMII,
  {
    ...nineMountainSectCultivatorMII,
    name: characterName + 1,
    condition: `realm == 2 && ${tutorialComplete} == 1`,
  },
  {
    ...nineMountainSectCultivatorMII,
    name: characterName + 2,
    condition: `realm == 2 && ${tutorialComplete} == 1`,
  },
];
