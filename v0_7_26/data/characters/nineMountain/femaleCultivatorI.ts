import { Character, CharacterEncounter } from '../../../types/character';
import { tutorialComplete } from '../../quests/questFlags';

// Art prompt: 1girl, solo, female focus, full body, standing, natural adult proportions, young woman, very long silver hair, low ponytail, metal hair clasp, light gray long robe, cross-collar, medium gray inner dress, compact shoulder guards, mountain brooch, wide belt, belt seal, wide sleeves, floor-length split skirt, gray shoes, arms at sides, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, simple background, white background
import image from '../../../assets/npc/nineMountainSectCultivatorFI.png';
import { sectDiscipleVisuals } from '../../sect/sectDiscipleVisuals';

import offensiveImage from '../../../assets/npc/nineMountainSectCultivatorFI-aggressive.png';
import hitImage from '../../../assets/npc/nineMountainSectCultivatorFI-hit.png';

import {
  ancestralBarrowsName,
  deepHeianForestName,
  lingyuMoorName,
  nineMountainSectName,
  thirdMountainName,
  spiritWellName,
  xiDianOutpostName,
} from '../../locations/locationNames';
import { hungryGhoul } from '../../monsters/bodyForging/hungryGhoul';
import { ancestralRemains } from '../../items/treasure/ancestralRemains';
import { alpha } from '../../../util/alphaBuff';
import { poeyu } from '../../monsters/bodyForging/poeyu';
import { feicuiman } from '../../monsters/bodyForging/feicuiman';
import { feicuimanEgg } from '../../items/treasure/feicuimanEgg';
import { jurenzai } from '../../monsters/bodyForging/jurenzai';
import { lesserSpiritGrass } from '../../items/material/spiritGrass';
import { lesserShuiBlossom } from '../../items/material/shuiBlossom';
import { lesserYuheHerb } from '../../items/material/yuheHerb';
import { flaringYangBud } from '../../items/material/flaringYangBud';
import { lacquerRoot } from '../../items/treasure/crop';
import { advancingFist } from '../../techniques/fist/1/advancingFist';
import { palmBlast } from '../../techniques/fist/1/palmBlast';
import { regenPillPlusMap } from '../../items/pills/combatPills/regenPill';
import { healingPillPlusMap } from '../../items/pills/combatPills/healingPill';
import portraitAsset from '../../../assets/npc/nineMountainSectCultivatorFIPortrait.png';

const characterName = 'nineMountainSectCultivatorFI';

export const ancestralBarrowsEncounter: CharacterEncounter = {
  id: 'ancestralBarrowsEncounter',
  condition: '1',
  event: [
    {
      kind: 'text',
      text: "You're wandering through the shrouded corridors of the barrow when a feminine scream catches your attention.",
    },
    {
      kind: 'choice',
      choices: [
        {
          text: 'Ignore it',
          children: [
            {
              kind: 'text',
              text: "Deciding investigating would be more trouble than it's worth, you head off in the opposite direction.",
            },
            {
              kind: 'exit',
            },
          ],
        },
        {
          text: 'Head towards the scream',
          children: [],
        },
      ],
    },
    {
      kind: 'text',
      text: "Moving swiftly, you round the corner and come face to face with the source of the sound. A young woman clad in the uniform of a Nine Mountain Sect outer disciple is frantically trying to fend off a pack of Ghouls, but with each punch and kick her movements slow, the ghouls shining brighter and brighter by the moment. Evidently, she has little time left if you don't intervene.",
    },
    {
      kind: 'combat',
      enemies: [hungryGhoul, hungryGhoul],
      victory: [
        {
          kind: 'conditional',
          branches: [
            {
              condition: 'hp < maxhp * 0.5',
              children: [
                {
                  kind: 'text',
                  text: 'The last ghoul falls before you, and you slump against the wall, gently shaking the sapping weakness the ghouls impart from your limbs.',
                },
              ],
            },
            {
              condition: '1',
              children: [
                {
                  kind: 'text',
                  text: 'The last ghoul falls before you, and you settle your back against the wall, your breathing steady.',
                },
              ],
            },
          ],
        },
        {
          kind: 'speech',
          character: characterName,
          pose: 'weary',
          text: `"That was close." The woman gasps, falling to the ground beside you. "Far, far too close. Thank you {brother/sister}, without your aid I'd be dead." She shudders.`,
        },
        {
          kind: 'speech',
          character: characterName,
          text: `"I was on the trail of a treasure vault, just up there. But after that I have no interest in delving deeper. It's all yours, I'm going back to the sect to rest."`,
        },
        {
          kind: 'text',
          text: 'With a respectful bow, she turns and hobbles away, leaving you alone. Pushing yourself off the wall, you head up the corridor to the room the woman indicated. A bend further along you find it, a small room lined with decayed armour and carefully preserved pills.',
        },
        {
          kind: 'addItem',
          item: { name: ancestralRemains.name },
          amount: '3',
        },
        {
          kind: 'addItem',
          item: { name: regenPillPlusMap.bodyForging.name },
          amount: '2',
        },
        {
          kind: 'addItem',
          item: { name: healingPillPlusMap.bodyForging.name },
          amount: '2',
        },
        {
          kind: 'reputation',
          amount: '1',
          name: nineMountainSectName,
          max: 'friendly',
        },
        {
          kind: 'text',
          text: `Pocketing everything worth taking, you leave the room behind.`,
        },
      ],
      defeat: [
        {
          kind: 'text',
          text: 'The onslaught of the ghouls proves far too much for you, forcing you to flee for your life, leaving the woman to her fate.',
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
  locations: [ancestralBarrowsName],
};

const lingyMoorEncounter: CharacterEncounter = {
  id: 'lingyMoorEncounter',
  condition: '1',
  event: [
    {
      kind: 'text',
      text: 'A splash to your side is the only warning you get before the water to either side of the path explodes, unleashing a swarm a vastly bloated beasts. Poeyu, swollen with a terrifying level of power, a whole pack of them. Even one of such beasts would prove a threat, but this number...?',
    },
    {
      kind: 'text',
      text: 'A flash of light slits the sky, and one of the beasts flies away. In its place stands a female cultivator, clad in the uniform of an outer disciple of the Nine Mountain Sect.',
    },
    {
      kind: 'speech',
      character: characterName,
      pose: 'shouting',
      text: `"{Brother/Sister}, I'm here to help! Together, we will fell these beasts!" She shouts, her voice ringing true.`,
    },
    {
      kind: 'combat',
      enemies: [alpha(poeyu), alpha(poeyu)],
      victory: [
        {
          kind: 'text',
          text: 'When the last beast falls before your combined assault, the woman throws back her head and unleashes a roar of triumph.',
        },
        {
          kind: 'speech',
          character: characterName,
          pose: 'bowing',
          text: `"Justice prevails, once again! As it should be!" Turning to you, she dips her head in a respectful bow. "Now, if you'll excuse me, I must go and seek out others in need of aid."`,
        },
        {
          kind: 'reputation',
          amount: '1',
          name: nineMountainSectName,
          max: 'friendly',
        },
        {
          kind: 'text',
          text: 'And with that, she turns, hops onto her sword, and soars away.',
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
  locations: [lingyuMoorName],
};

const deepHeianForestEncounter: CharacterEncounter = {
  id: 'deepHeianForestEncounter',
  condition: '1',
  event: [
    {
      kind: 'text',
      text: 'As you wander through the mists of the forest, you stumble across a strange sight. At the center of a clearing stands a young woman, clad in the uniform of an outer disciple of the Nine Mountain Sect. Her face is slack, her eyes glassy, and she sways gently from side to side. Surrounding her is a clutch of shimmering eggs.',
    },
    {
      kind: 'text',
      text: "Then it clicks. Those are Feicuiman eggs, and the female disciple must have been mesmerized into immobility, doomed to become the food of the newly hatched brood. Leaving a fellow disciple to such a morbid fate is simply unacceptable. You'll have to break her free.",
    },
    {
      kind: 'combat',
      enemies: [feicuiman, feicuiman, feicuiman],
      victory: [
        {
          kind: 'text',
          text: "Finally, you manage to fight your way to the woman's side, and deliver a quick slap to her face. With a shout she falls to the ground, the mesmerization broken.",
        },
        {
          kind: 'speech',
          character: characterName,
          pose: 'shouting',
          text: `"Gah!" She shakes her head, then rises to stand by your side. "Thank you {brother/sister}, you saved me. Now, let's finish these beasts!"`,
        },
        {
          kind: 'text',
          text: 'Together you make short work of the rest of the swarm.',
        },
        {
          kind: 'speech',
          character: characterName,
          pose: 'bowing',
          text: `"Thank you again, I was nearly done for. Go on, take a couple eggs, they sell for a pricy sum."`,
        },
        {
          kind: 'addItem',
          item: { name: feicuimanEgg.name },
          amount: '2',
        },
        {
          kind: 'reputation',
          amount: '1',
          name: nineMountainSectName,
          max: 'friendly',
        },
        {
          kind: 'speech',
          character: characterName,
          pose: 'weary',
          text: `"I'm going to get out of here. I don't think I want to see another bug for a long while."`,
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
  locations: [deepHeianForestName],
};

const spiritWellEncounter: CharacterEncounter = {
  id: 'spiritWellEncounter',
  condition: '1',
  event: [
    {
      kind: 'text',
      text: 'A great buzzing, interspersed with clashes of metal, fills the air, shattering the stillness of the Spirit Well.',
    },
    {
      kind: 'choice',
      choices: [
        {
          text: 'Ignore the noise',
          children: [
            {
              kind: 'text',
              text: "Deciding investigating would be more trouble than it's worth, you head off in the opposite direction.",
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
      text: `A female disciple, clad in the uniform of an outer disciple of the Nine Mountain Sect, is locked into a fierce battle with the hulking form of a great ${jurenzai.name}. Behind her lies a field of spirit herbs, ripe for the taking if the attack beast can only be felled. With thoughts of the reward filling your mind, you spring forward into the fray.`,
    },
    {
      kind: 'combat',
      enemies: [
        {
          ...alpha(jurenzai),
          spawnCondition: { ...alpha(jurenzai).spawnCondition!, hpMult: 0.7 },
        },
      ],
      victory: [
        {
          kind: 'text',
          text: 'Finally, the swarm falls, and the great beast with it.',
        },
        {
          kind: 'speech',
          character: characterName,
          pose: 'weary',
          text: `"I had it!" The woman grumbles, before shaking her head. "But thank you, nonetheless. You'll be wanting some of the herbs, I take it? Go on, collect your share."`,
        },
        {
          kind: 'addItem',
          item: { name: lesserSpiritGrass.name },
          amount: '10',
        },
        {
          kind: 'addItem',
          item: { name: lesserShuiBlossom.name },
          amount: '2',
        },
        {
          kind: 'addItem',
          item: { name: lesserYuheHerb.name },
          amount: '2',
        },
        {
          kind: 'addItem',
          item: { name: flaringYangBud.name },
          amount: '2',
        },
        {
          kind: 'addItem',
          item: { name: lacquerRoot.name },
          amount: '2',
        },
        {
          kind: 'reputation',
          amount: '1',
          name: nineMountainSectName,
          max: 'friendly',
        },
        {
          kind: 'speech',
          character: characterName,
          text: `"Now we'd best be off. It won't be long before another beast like that comes to sniff out the source of the commotion, and I want to be long gone before that happens."`,
        },
      ],
      defeat: [
        {
          kind: 'text',
          text: 'The onslaught of the swarm proves far too much for you, forcing you to flee for your life, leaving the woman to her fate.',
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
  locations: [spiritWellName],
};

const nineMountainSectCultivatorFI: Character = {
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
      realm: 'bodyForging',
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
                techniques: [advancingFist, advancingFist, palmBlast],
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
                          text: `Her gaze catches yours and she stills, the loose relaxed posture of practice dropping away in an instant. She brings her fists together and dips into a low, careful bow, holding it. "Senior, this disciple is grateful for your time." She raises her head and settles into a wide, guarded stance. "I won't waste it."`,
                        },
                      ],
                      playerEqual: [
                        {
                          kind: 'speech',
                          character: characterName,
                          pose: 'stern',
                          text: `Her gaze catches yours and she stills, the loose relaxed posture of practice dropping away in an instant. She raises her fists and settles into a wide, guarded stance. "Fellow disciple, your cultivation has outgrown this yard. I will still test your guard, and I expect you to return the correction."`,
                        },
                      ],
                      playerBelow: [
                        {
                          kind: 'speech',
                          character: characterName,
                          pose: 'stern',
                          text: `Her gaze catches yours and she stills, the loose relaxed posture of practice dropping away in an instant. She raises her fists and settles into a wide, guarded stance. "Junior disciple, your qi may be deeper than mine, but the sect still places you under my instruction. Show me you can listen."`,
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
                          text: `She reads the depth of your cultivation in a single glance and brings her hands together in a proper salute, inclining her head. "Senior cultivator. I hope to learn something from this exchange." She settles into her stance, chin level. "Please, instruct me."`,
                        },
                      ],
                      playerEqual: [
                        {
                          kind: 'speech',
                          character: characterName,
                          pose: 'bowing',
                          text: `She reads your cultivation, gives a proper salute, and settles into her stance. "Fellow disciple, at this level a clean exchange matters more than ceremony. Show me the form you trust."`,
                        },
                      ],
                      playerBelow: [
                        {
                          kind: 'speech',
                          character: characterName,
                          pose: 'bowing',
                          text: `She reads your cultivation, gives a proper salute, and settles into her stance. "Junior disciple, you have reached Qi Condensation. Let me see whether your foundation holds when I press it."`,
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
                          text: `She gives you a deep bow before dropping into a combat stance. "Good day, Senior. Please set the pace. I will follow your lead and learn what I can."`,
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
                          text: `She gives you a deep bow before dropping into a combat stance. "Good day, junior disciple. Settle your stance and begin when you are ready. I will meet you properly."`,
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
              max: 'friendly',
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
        ancestralBarrowsEncounter,
        lingyMoorEncounter,
        deepHeianForestEncounter,
        spiritWellEncounter,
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
              location: xiDianOutpostName,
              duration: { min: 1, max: 1 },
            },
            {
              location: '',
              duration: { min: 1, max: 1 },
            },
            {
              location: lingyuMoorName,
              duration: { min: 1, max: 1 },
            },
            {
              location: spiritWellName,
              duration: { min: 1, max: 1 },
            },
            {
              location: ancestralBarrowsName,
              duration: { min: 1, max: 1 },
            },
            {
              location: deepHeianForestName,
              duration: { min: 1, max: 1 },
            },
          ],
        },
      ],
    },
  ],
  image: image,
  poses: sectDiscipleVisuals.femaleI.poses,
  portrait: portraitAsset,

  hitImage: { image: hitImage, scale: 1 },
  aggressiveImage: { image: offensiveImage, scale: 1 },
};

export const nineMountainSectCultivatorsFI = [
  nineMountainSectCultivatorFI,
  {
    ...nineMountainSectCultivatorFI,
    name: characterName + 1,
    condition: `realm == 1 && ${tutorialComplete} == 1`,
  },
  {
    ...nineMountainSectCultivatorFI,
    name: characterName + 2,
    condition: `realm == 1 && ${tutorialComplete} == 1`,
  },
];
