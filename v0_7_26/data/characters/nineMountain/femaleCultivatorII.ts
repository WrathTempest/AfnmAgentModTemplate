import { Character, CharacterEncounter } from '../../../types/character';
import { tutorialComplete } from '../../quests/questFlags';

// Art prompt: 1girl, solo, female focus, full body, standing, natural adult proportions, adult woman, long black hair, tied hair, rounded hair clasp, light gray long robe, cross-collar, medium gray inner dress, rounded shoulder cape, mountain brooch, wide belt, belt seal, wide sleeves, layered skirt, gray shoes, arms at sides, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, simple background, white background
import image from '../../../assets/npc/nineMountainSectCultivatorFII.png';
import { sectDiscipleVisuals } from '../../sect/sectDiscipleVisuals';

import offensiveImage from '../../../assets/npc/nineMountainSectCultivatorFII-aggressive.png';
import hitImage from '../../../assets/npc/nineMountainSectCultivatorFII-hit.png';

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
import { feathzui } from '../../monsters/meridianOpening/feathzui';
import { feathzuiBeak } from '../../items/treasure/feathzuiBeak';
import { shardsII } from '../../items/technique/shard';
import { AddItemStep } from '../../../types/event';
import { xuanBian } from '../../monsters/meridianOpening/xuanBian';
import { jirouqie } from '../../monsters/meridianOpening/jirouqie';
import { jirouqieFeather } from '../../items/treasure/jirouqieFeather';
import { xingKuilei } from '../../monsters/meridianOpening/xingKuilei';
import { craneStance } from '../../techniques/fist/1/craneStance';
import { crashingMountain } from '../../techniques/fist/2/crashingMountain';
import { flashingFootwork } from '../../techniques/fist/2/flashingFootwork';
import { getRealmQi } from '../../../util/getMaxQi';
import portraitAsset from '../../../assets/npc/nineMountainSectCultivatorFIIPortrait.png';

const characterName = 'nineMountainSectCultivatorFII';

const gaoyuPlateauEncounter: CharacterEncounter = {
  id: 'gaoyuPlateauEncounter',
  condition: '1',
  event: [
    {
      kind: 'text',
      text: "You are exploring the plateau, when a shrill scream breaks the silence, followed by the crack of lightning. A localised storm rages over the ridge ahead, bolts flicking down from it to strike something out of sight. The sign of a fierce battle, if you've ever seen one.",
    },
    {
      kind: 'choice',
      choices: [
        {
          text: 'Ignore the battle',
          children: [
            {
              kind: 'text',
              text: 'Deciding not to get involved in the battle, you turn and hurry off in the opposite direction.',
            },
            {
              kind: 'exit',
            },
          ],
        },
        {
          text: 'Head towards the fight',
          children: [],
        },
      ],
    },
    {
      kind: 'text',
      text: "You hurry on forward, and within moments the battle comes into sight. A female cultivator, clad in the uniform of an outer disciple of the Nine Mountain Sect, is surrounded by a flock of Feathzui, the spirit beasts pressing in around her. The woman's lightning techniques barely keep them at bay, though the two motionless figures behind her show that her group is slowly losing the fight.",
    },
    {
      kind: 'speech',
      character: characterName,
      pose: 'shouting',
      text: `"Hey! Please help! I can't hold them off for much longer!" She shouts, spotting you behind the flock.`,
    },
    {
      kind: 'text',
      text: 'At her shout, the flock splits, multiple massive feathered figures racing towards you. It seems you are going to be entering the battle whether you like it or not.',
    },
    {
      kind: 'combat',
      enemies: [feathzui, feathzui, feathzui],
      victory: [
        {
          kind: 'text',
          text: 'When the last beast falls, you look up to see that the woman has finished the rest of the flock.',
        },
        {
          kind: 'speech',
          character: characterName,
          pose: 'smiling',
          text: `"Thank you!" She says, before turning to kneel over her companions. Moving quickly, she pushes pill after pill into their unresisting mouths. "This doesn't look good..."`,
        },
        {
          kind: 'speech',
          character: characterName,
          text: `"Sorry, but I have to get them to a healer. Take what you want from the beasts, they're all yours."`,
        },
        {
          kind: 'text',
          text: 'With that, she pulls her companions onto her flying sword and shoots off.',
        },
        {
          kind: 'addItem',
          item: { name: feathzuiBeak.name },
          amount: '3',
        },
        ...shardsII.map((e): AddItemStep => ({
          kind: 'addItem',
          item: { name: e.name },
          amount: '3',
        })),
        {
          kind: 'reputation',
          amount: '1',
          name: nineMountainSectName,
          max: 'respected',
        },
        {
          kind: 'text',
          text: 'With all the takings from the beasts gathered, you leave the battlefield behind.',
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
  locations: [gaoyuPlateauName],
};

const theAscentEncounter: CharacterEncounter = {
  id: 'theAscentEncounter',
  condition: '1',
  event: [
    {
      kind: 'text',
      text: 'A voice comes from your side, cutting through the howling winds of the Ascent. A woman is leaning against the rock face, clad in the uniform of an outer disciple of the Nine Mountain Sect.',
    },
    {
      kind: 'speech',
      character: characterName,
      pose: 'shouting',
      text: `"Hey. Hey you! Got a moment to help me?"`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Sorry, I'm busy"`,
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
          text: `"Sure, what is it?"`,
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: characterName,
      pose: 'pointing',
      text: `"There's a cave up ahead, with a powerful qi well inside. More than enough to fill our dantians to bursting. The only issue is the ${xuanBian.name} flock nesting within. Help me clear them out, and we can share the well together. What do you say?"`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"No thank you"`,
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
          text: `"You've got yourself a deal"`,
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: characterName,
      pose: 'smiling',
      text: `"Fantastic! Then, let's do this!"`,
    },
    {
      kind: 'combat',
      enemies: [xuanBian, xuanBian, xuanBian],
      victory: [
        {
          kind: 'text',
          text: 'When the last beast falls, you look up to see that the woman has finished the rest of the flock.',
        },
        {
          kind: 'speech',
          character: characterName,
          pose: 'smiling',
          text: `"Brilliant! Come, the well should be back here."`,
        },
        {
          kind: 'text',
          text: 'She leads you deeper into the cave to a glowing pool of water, welling up from some deep point of the plateau. You can feel the qi radiating off it in tingling waves. Together you kneel by its side, closing your eyes and beginning the process of drawing the qi from this natural treasure inside of you.',
        },
        {
          kind: 'qi',
          amount: '' + Math.floor(getRealmQi('meridianOpening', 'Middle') * 0.75),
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
          pose: 'smiling',
          text: `"Ah, that feels good. Thank you for your help! I hope we can work together again."`,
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
  locations: [theAscentName],
};

const feitengLakeEncounter: CharacterEncounter = {
  id: 'feitengLakeEncounter',
  condition: '1',
  event: [
    {
      kind: 'text',
      text: `You are swimming through the steam-shrouded waters of the Feiteng Lake, when a scream shatters the silence. Turning, you spot a boat in the distance, upon which a woman clad in the uniform of an outer disciple of the Nine Mountain Sect is standing, fending off the attack of a flock of ${jirouqie.name}.`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: 'Ignore the battle',
          children: [
            {
              kind: 'text',
              text: 'Deciding not to get involved in the battle, you turn and hurry off in the opposite direction.',
            },
            {
              kind: 'exit',
            },
          ],
        },
        {
          text: 'Help her',
          children: [],
        },
      ],
    },
    {
      kind: 'combat',
      enemies: [jirouqie, jirouqie, jirouqie],
      victory: [
        {
          kind: 'text',
          text: 'When the last beast falls, you look up to see that the woman has finished the rest of the flock.',
        },
        {
          kind: 'speech',
          character: characterName,
          pose: 'bowing',
          text: `"Thank you! You really saved me there. Here I was, just trying to enjoy a bit of peace on the lake, and then those bloody bird beasts had to come and ruin it all!" She pulls a rectangular lump of sodden paper from the water. "Look at my book, just look at it!"`,
        },
        {
          kind: 'conditional',
          branches: [
            {
              condition: 'craftskill >= 75',
              children: [
                {
                  kind: 'choice',
                  choices: [
                    {
                      text: 'Dry the book with a thread of qi',
                      children: [
                        {
                          kind: 'text',
                          text: 'You hold the sodden book between your palms and draw a thin thread of qi through its cover. The paper warms a little at a time. Water beads along the edges and falls away, and the pages part without tearing or smearing the ink.',
                        },
                        {
                          kind: 'speech',
                          character: characterName,
                          pose: 'pointing',
                          text: `She runs a fingertip down the dry margin and looks up at you. "The ink is untouched. Thank you. I thought I'd lost it."`,
                        },
                      ],
                    },
                    {
                      text: 'Leave the book as it is',
                      children: [],
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          kind: 'speech',
          character: characterName,
          text: `"I'm just going to go back to the sect. Take what you want from the beasts, they're all yours."`,
        },
        {
          kind: 'text',
          text: 'With that, she pulls a flying sword from her spatial ring, climbs aboard, and soars off.',
        },
        {
          kind: 'addItem',
          item: { name: jirouqieFeather.name },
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
          text: 'With all the takings from the beasts gathered, you leave the boat and the floating corpses behind.',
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
  locations: [feitengLakeName],
};

const starDrapedPeakEncounter: CharacterEncounter = {
  id: 'starDrapedPeakEncounter',
  condition: '1',
  event: [
    {
      kind: 'text',
      text: 'As you traverse the rocky terrain, a deafening roar fills the air, accompanied by the sound of grinding stone. Before you can react, a massive meteor crashes down from the heavens, landing with earth-shaking force. Then, it rises, forming into a colossal beast intent on destruction.',
    },
    {
      kind: 'text',
      text: 'From behind a rock to you side emerges a female cultivator, clad in the uniform of an outer disciple of the Nine Mountain Sect, her gaze fierce and determined. She turns to face you, her expression resolute despite the looming threat.',
    },
    {
      kind: 'speech',
      character: characterName,
      pose: 'shouting',
      text: `"Stand strong, {brother/sister}! Together, we shall vanquish this living meteor!"`,
    },
    {
      kind: 'combat',
      enemies: [xingKuilei],
      victory: [
        {
          kind: 'text',
          text: 'With synchronized movements and unwavering determination, you and the female cultivator unleash a barrage of martial techniques, eventually shattering the living meteor into fragments.',
        },
        {
          kind: 'text',
          text: 'Breathless but triumphant, the female cultivator turns to you, a smile of gratitude gracing her lips.',
        },
        {
          kind: 'speech',
          character: characterName,
          pose: 'smiling',
          text: `"Well fought, {brother/sister}! Our strength combined proved formidable against such a terrifying foe."`,
        },
        {
          kind: 'reputation',
          amount: '1',
          name: nineMountainSectName,
          max: 'respected',
        },
        {
          kind: 'text',
          text: 'With a shared sense of accomplishment, you and the female cultivator exchange a nod of respect before parting ways, each continuing on your respective journeys.',
        },
      ],
      defeat: [
        {
          kind: 'text',
          text: 'Despite your best efforts, the relentless onslaught of the living meteor proves too much to bear, forcing you and the female cultivator to retreat.',
        },
        {
          kind: 'exit',
        },
      ],
    },
  ],
  cooldown: {
    min: 3,
    max: 12,
  },
  locations: [starDrapedPeakName],
};

const nineMountainSectCultivatorFII: Character = {
  gender: 'female',
  name: characterName,
  isGeneric: true,
  displayName: 'Outer Disciple',
  allegiance: 'Nine Mountains',
  bio: 'A young female outer disciple of the Nine Mountain Sect. Driven to succeed by the harsh conditions of the sect, she strives to advance and to live up to the lofty expectations laid upon her.',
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
                          text: `She pulls up short at your approach and takes a breath, then steps forward and presses her fists together, bowing deep. "Senior, I'll give you everything I have. Please do not hold back." She lifts her head and drops into a low, wide stance.`,
                        },
                      ],
                      playerEqual: [
                        {
                          kind: 'speech',
                          character: characterName,
                          pose: 'bowing',
                          text: `She pulls up short at your approach, then drops into a low, wide stance. "Fellow disciple, your cultivation has reached beyond mine, but our ranks are equal. Give me one clean exchange and I will show you I belong here."`,
                        },
                      ],
                      playerBelow: [
                        {
                          kind: 'speech',
                          character: characterName,
                          pose: 'bowing',
                          text: `She pulls up short at your approach, then drops into a low, wide stance. "Junior disciple, your cultivation may be higher, but you still answer to your seniors. Give me everything you have, and I will not hold back for you."`,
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
                          text: `She brings her fists together in a clean salute, dipping her head. "Senior cultivator, I would be glad of the exchange. Please point out anything you see." She settles into her stance, her attention wholly on you.`,
                        },
                      ],
                      playerEqual: [
                        {
                          kind: 'speech',
                          character: characterName,
                          pose: 'bowing',
                          text: `She brings her fists together in a clean salute, dipping her head. "Fellow disciple, let us see which of us has the cleaner form once the first exchange is over." She settles into her stance, her attention wholly on you.`,
                        },
                      ],
                      playerBelow: [
                        {
                          kind: 'speech',
                          character: characterName,
                          pose: 'bowing',
                          text: `She brings her fists together in a clean salute, dipping her head. "Junior disciple, Qi Condensation is not permission to grow careless. Show me your form, and I will point out anything you miss." She settles into her stance, her attention wholly on you.`,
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
                          text: `She gives you a deep bow before dropping into a combat stance. "Good day, Senior. Tell me where my opening leaves room for improvement, and I will listen."`,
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
                          text: `She gives you a deep bow before dropping into a combat stance. "Good day, junior disciple. Do not mistake a polite greeting for an easy exchange. Come on."`,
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
  poses: sectDiscipleVisuals.femaleII.poses,
  portrait: portraitAsset,

  hitImage: { image: hitImage, scale: 1 },
  aggressiveImage: { image: offensiveImage, scale: 1 },
};

export const nineMountainSectCultivatorsFII = [
  nineMountainSectCultivatorFII,
  {
    ...nineMountainSectCultivatorFII,
    name: characterName + 1,
    condition: `realm == 2 && ${tutorialComplete} == 1`,
  },
  {
    ...nineMountainSectCultivatorFII,
    name: characterName + 2,
    condition: `realm == 2 && ${tutorialComplete} == 1`,
  },
];
