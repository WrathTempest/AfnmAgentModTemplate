import { Character, CharacterEncounter } from '../../../types/character';
import { tutorialComplete } from '../../quests/questFlags';

// Art prompt: 1boy, solo, male focus, full body, standing, natural adult proportions, adult man, long silver hair, low ponytail, cloth hair tie, medium gray long robe, cross-collar, light gray wide sleeves, rounded shoulder guards, mountain medallion, wide belt, split tabard, gray trousers, gray cloth boots, arms at sides, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, simple background, white background
import image from '../../../assets/npc/nineMountainSectCultivatorMI.png';
import { sectDiscipleVisuals } from '../../sect/sectDiscipleVisuals';

import offensiveImage from '../../../assets/npc/nineMountainSectCultivatorMI-aggressive.png';
import hitImage from '../../../assets/npc/nineMountainSectCultivatorMI-hit.png';

import {
  ancestralBarrowsName,
  crossroadsName,
  deepHeianForestName,
  heianForestName,
  nineMountainSectName,
  thirdMountainName,
  shouPlainsName,
  xiDianOutpostName,
} from '../../locations/locationNames';
import { ratascar } from '../../monsters/bodyForging/ratascar';
import { shardsIMap } from '../../items/technique/shard';
import { ratascarTail } from '../../items/treasure/ratascarTail';
import { niaoster } from '../../monsters/bodyForging/niaoster';
import { getNumericReward } from '../../../util/getNumericReward';
import { wenziao } from '../../monsters/bodyForging/wenziao';
import { lesserSpiritGrass } from '../../items/material/spiritGrass';
import { lesserYuheHerb } from '../../items/material/yuheHerb';
import { restlessAncestor } from '../../monsters/bodyForging/restlessAncestor';
import { flaringYangBud } from '../../items/material/flaringYangBud';
import { leachong } from '../../monsters/bodyForging/leachong';
import { advancingFist } from '../../techniques/fist/1/advancingFist';
import { palmBlast } from '../../techniques/fist/1/palmBlast';
import { condensedQiElixirMap } from '../../items/elixir/condensedQiElixir';
import portraitAsset from '../../../assets/npc/nineMountainSectCultivatorMIPortrait.png';

const characterName = 'nineMountainSectCultivatorMI';

const crossroadsEncounter: CharacterEncounter = {
  id: 'crossroadsEncounter',
  condition: '1',
  event: [
    {
      kind: 'text',
      text: "You're wandering through the crossroads when a faint voice catches your attention. Flashes of light follow shortly after, accompanied by the roar of beasts and frantic shouts. A fierce battle is evidently being waged somewhere close by.",
    },
    {
      kind: 'choice',
      choices: [
        {
          text: 'Ignore it',
          children: [
            {
              kind: 'text',
              text: "Deciding such a battle would be more trouble than it's worth, you head off in the opposite direction.",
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
      text: 'Moving swiftly, you arrive at the battleground in moments. Before you a young man clad in the uniform of a Nine Mountain Sect outer disciple is locked into a fierce fight with a pack of Ratascar, a fight he seems to slowly be losing.',
    },
    {
      kind: 'speech',
      character: characterName,
      pose: 'afraid',
      text: `"{Brother/Sister}! Please, help me!"`,
    },
    {
      kind: 'text',
      text: "At his shout, a trio of the beasts peel off the pack and charge towards you. It seems you're aiding this man in his fight, whether you like it or not.",
    },
    {
      kind: 'combat',
      enemies: [ratascar, ratascar, ratascar],
      victory: [
        {
          kind: 'text',
          text: 'The last beast falls before you, and you look up to find the man has finished up the rest.',
        },
        {
          kind: 'speech',
          character: characterName,
          pose: 'smiling',
          text: `"Thank you, thank you so much" He says, walking over to you with a wide smile on his face. "I thought I was as good as dead there. Here, it's not much, but you deserve the loot from these beasts more than I."`,
        },
        {
          kind: 'addItem',
          item: { name: shardsIMap.fist.name },
          amount: '3',
        },
        {
          kind: 'addItem',
          item: { name: ratascarTail.name },
          amount: '3',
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
          text: `"I'm going to go back to the sect and rest. Once again, thank you."`,
        },
      ],
      defeat: [
        {
          kind: 'text',
          text: 'The onslaught of the pack proves far too much for you, forcing you to flee for your life, leaving the man to his fate.',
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
  locations: [crossroadsName],
};

const shouPlainsEncounter: CharacterEncounter = {
  id: 'shouPlainsEncounter',
  condition: '1',
  event: [
    {
      kind: 'text',
      text: 'A sudden screaming voice bursts from the hill to your side. Spinning you spot a man garbed in the uniform of an outer disciple of the Nine Mountain Sect charging towards you, a furious flock of Niaoster pounding along behind him.',
    },
    {
      kind: 'speech',
      character: characterName,
      pose: 'afraid',
      text: `"Ahhh! Help me!" He screams, eyes wide with fear.`,
    },
    {
      kind: 'text',
      text: "You glance around, but there is nowhere for you to flee. If you don't beat the beasts here, they'll chase the pair of you all through the plains.",
    },
    {
      kind: 'combat',
      enemies: [niaoster, niaoster, niaoster],
      victory: [
        {
          kind: 'text',
          text: 'The last beast falls before you, and you look up to find the man has finished up the rest.',
        },
        {
          kind: 'speech',
          character: characterName,
          pose: 'smiling',
          text: `"Thank you, thank you so much" He says, walking over to you with a wide smile on his face. "I thought I was as good as dead there. I don't know if I'm cut out to be fighting out here. Maybe I'll just go be a crafter instead. Here, a token of my gratitude."`,
        },
        {
          kind: 'money',
          amount: '' + getNumericReward(500, 'bodyForging', 'Late'),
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
          text: `"I'm going to go back to the sect and rest. Once again, thank you."`,
        },
      ],
      defeat: [
        {
          kind: 'text',
          text: 'The onslaught of the flock proves far too much for you, forcing you to flee for your life, leaving the man to his fate.',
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
  locations: [shouPlainsName],
};

const heianForestEncounter: CharacterEncounter = {
  id: 'heianForestEncounter',
  condition: '1',
  event: [
    {
      kind: 'text',
      text: "A sudden roar of wings splits the air as you explore the forest. Where once only the still forest surrounded you, now bulky shapes flit through the undergrowth. It seems you've disturbed a nest of spirit beasts. You back up a step, only to trip over something and fall sprawling to the floor.",
    },
    {
      kind: 'speech',
      character: characterName,
      pose: 'shouting',
      text: `"Dammit, now you've done it!" The obstacle says, resolving itself into a man clad in the uniform of an outer disciple of the Nine Mountain Sect. In his hands are a harvesting tool, and a bag of herbs hangs around his hips. "Hey, if you hold them off whilst I collect the rest, I'll share the bounty with you. What do you say?"`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"No thanks, I'm out of here"`,
          children: [
            {
              kind: 'speech',
              character: characterName,
              pose: 'shouting',
              text: `"Damn you!"`,
            },
            {
              kind: 'text',
              text: "The man's shouts and the roar of the swarm fade into the distance as you beat a hasty retreat.",
            },
            {
              kind: 'exit',
            },
          ],
        },
        {
          text: `"It's a deal"`,
          children: [],
        },
      ],
    },
    {
      kind: 'combat',
      enemies: [wenziao, wenziao, wenziao, wenziao],
      victory: [
        {
          kind: 'text',
          text: 'The swarm seems never ending, but eventually the man shouts from behind you.',
        },
        {
          kind: 'speech',
          character: characterName,
          pose: 'shouting',
          text: `"I've got it all, let's run!"`,
        },
        {
          kind: 'text',
          text: 'Together you race off through the trees, flinging the occasional attack back to keep the swarm at bay. Little by little, you pull away, until finally you lose the pursuers.',
        },
        {
          kind: 'speech',
          character: characterName,
          pose: 'smiling',
          text: `"Well, that turned out fine. Here, your share."`,
        },
        {
          kind: 'addItem',
          item: { name: lesserSpiritGrass.name },
          amount: '10',
        },
        {
          kind: 'addItem',
          item: { name: lesserYuheHerb.name },
          amount: '3',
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
          text: `"I'm going to go back to the sect and rest. See you around!"`,
        },
      ],
      defeat: [
        {
          kind: 'text',
          text: 'The onslaught of the swarm proves far too much for you, forcing you to flee for your life, leaving the man to his fate.',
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
  locations: [heianForestName],
};

const ancestralBarrowsEncounter: CharacterEncounter = {
  id: 'ancestralBarrowsEncounter',
  condition: '1',
  event: [
    {
      kind: 'text',
      text: 'The crash of metal on rock resounds through the corridor, from some point beyond the bend ahead. It crashes again and again, accompanied by voices.',
    },
    {
      kind: 'choice',
      choices: [
        {
          text: 'Ignore the noise',
          children: [
            {
              kind: 'text',
              text: 'You decide that the risk of investigating is not worth it, and hurry away in the opposite direction.',
            },
            {
              kind: 'exit',
            },
          ],
        },
        {
          text: 'Investigate the noise',
          children: [],
        },
      ],
    },
    {
      kind: 'text',
      text: 'With a burning curiosity, you head towards the sound. Around the next corner you come face to face with a group of young men, each clad in the uniform of an outer disciple of the Nine Mountain Sect, and gripping pickaxes. One by one they attack the corridor wall, tearing away large chunks of stone with a frantic intensity. One of the group spots you, and waves you over.',
    },
    {
      kind: 'speech',
      character: characterName,
      pose: 'shouting',
      text: `"Hey! Hey you! Give us a hand will you! The spirits won't stay dormant for long, and the treasure in here is enough for all of us and-"`,
    },
    {
      kind: 'text',
      text: 'His words cut off and he points over your shoulder, his eyes widening. You turn to find the corridor behind you filled from wall to wall with dozens of restless spirits, a terrible fury burning on their faces, rage at the disturbance of their slumber. It seems a fight is inevitable.',
    },
    {
      kind: 'combat',
      enemies: [restlessAncestor, restlessAncestor, restlessAncestor],
      victory: [
        {
          kind: 'text',
          text: 'With your fellow disciples by your side, you beat back the onslaught of spirits. As the last one dissipates, a chorus of cheers sound from all around you, multiple hands clapping you on the shoulder and back as they thank you for your timely aid.',
        },
        {
          kind: 'speech',
          character: characterName,
          pose: 'smiling',
          text: `"Come on, treasure awaits!"`,
        },
        {
          kind: 'text',
          text: 'Together you make quick work of the remaining chunks of wall, breaking through to a small room beyond. Along the wall stand rows of vials, covered in a thick layer of dust but still glowing with an inner radiance.',
        },
        {
          kind: 'speech',
          character: characterName,
          text: `"Just as the rumours said. Right, there's four each by my count."`,
        },
        {
          kind: 'addItem',
          item: { name: condensedQiElixirMap.bodyForging.name },
          amount: '4',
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
          pose: 'smiling',
          text: `"Nice working with you all. See you around."`,
        },
      ],
      defeat: [
        {
          kind: 'text',
          text: 'The onslaught of the spirits proves far too much for you, forcing you to flee for your life, leaving the group to their fate.',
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

const deepHeianForestEncounter: CharacterEncounter = {
  id: 'deepHeianForestEncounter',
  condition: '1',
  event: [
    {
      kind: 'speech',
      character: characterName,
      pose: 'smiling',
      text: `"Psst. Hey." A voice says, drifting over the muffling mists that shroud the depths of the forest. "You're also a disciple of the sect right? I could do with some help, if you can spare a moment."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"No thanks, I'm busy"`,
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
          text: `"Sure"`,
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: characterName,
      pose: 'pointing',
      text: `"There's a patch of ${flaringYangBud.name} just up ahead, but it's guarded by a whole swarm of leachong. I can't take that many on myself, but with a bit of help... What do you say? We can split the patch half half once we kill its guardians."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"No thanks, I'm busy"`,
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
          text: `"It's a deal"`,
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: characterName,
      pose: 'smiling',
      text: `"Fantastic! Well, let's hit them before they can respond!"`,
    },
    {
      kind: 'combat',
      enemies: [leachong, leachong, leachong],
      victory: [
        {
          kind: 'text',
          text: 'The last of the swarm falls before you, plunging the clearing back into blissful silence.',
        },
        {
          kind: 'speech',
          character: characterName,
          pose: 'smiling',
          text: `"Hah, they didn't stand a chance! Well, let's get this all harvested before anything else comes to claim it."`,
        },
        {
          kind: 'addItem',
          item: { name: flaringYangBud.name },
          amount: '6',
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
          text: `"I'm going to go back to the sect and rest. See you around!"`,
        },
      ],
      defeat: [
        {
          kind: 'text',
          text: 'The onslaught of the swarm proves far too much for you, forcing you to flee for your life, leaving the man to his fate.',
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

const nineMountainSectCultivatorMI: Character = {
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
      realm: 'bodyForging',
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
                          text: `He straightens the moment he sees you and drops into a deep bow, both hands clasped before him. He holds it, head low. "Senior. I would not dare pretend otherwise." He rises, the bow giving way immediately to a firm, ready stance. "But I will make it count."`,
                        },
                      ],
                      playerEqual: [
                        {
                          kind: 'speech',
                          character: characterName,
                          pose: 'bowing',
                          text: `He straightens the moment he sees you and settles into a firm, ready stance. "Fellow disciple. Your cultivation has gone beyond mine, but our ranks are equal. I will learn from every strike you give me."`,
                        },
                      ],
                      playerBelow: [
                        {
                          kind: 'speech',
                          character: characterName,
                          pose: 'bowing',
                          text: `He straightens the moment he sees you and settles into a firm, ready stance. "Junior disciple. Your cultivation may be deeper, but your place in the sect is still below mine. Show me you can make that strength useful."`,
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
                          text: `He presses his fists together and gives a proper bow. "Senior cultivator." He meets your eyes briefly, then nods once. "I will do my best to make this a worthy exchange."`,
                        },
                      ],
                      playerEqual: [
                        {
                          kind: 'speech',
                          character: characterName,
                          pose: 'bowing',
                          text: `He presses his fists together and gives a proper bow. "Fellow disciple. At Qi Condensation, a worthy exchange is decided by the first mistake. Keep your form clean."`,
                        },
                      ],
                      playerBelow: [
                        {
                          kind: 'speech',
                          character: characterName,
                          pose: 'bowing',
                          text: `He presses his fists together and gives a proper bow. "Junior disciple. You have reached Qi Condensation, so I will not excuse a careless opening. Keep up."`,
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
                          text: `He gives you a deep bow before dropping into a combat stance. "Good day, Senior. I will hold nothing back. Correct me if my form fails you."`,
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
                          text: `He gives you a deep bow before dropping into a combat stance. "Good day, junior disciple. Show me your opening, and I will meet it without ceremony."`,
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
        crossroadsEncounter,
        shouPlainsEncounter,
        heianForestEncounter,
        ancestralBarrowsEncounter,
        deepHeianForestEncounter,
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
              location: crossroadsName,
              duration: { min: 1, max: 1 },
            },
            {
              location: shouPlainsName,
              duration: { min: 1, max: 1 },
            },
            {
              location: heianForestName,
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
  poses: sectDiscipleVisuals.maleI.poses,
  portrait: portraitAsset,
  hitImage: { image: hitImage, scale: 1 },
  aggressiveImage: { image: offensiveImage, scale: 1 },
};

export const nineMountainSectCultivatorsMI = [
  nineMountainSectCultivatorMI,
  {
    ...nineMountainSectCultivatorMI,
    name: characterName + 1,
    condition: `realm == 1 && ${tutorialComplete} == 1`,
  },
  {
    ...nineMountainSectCultivatorMI,
    name: characterName + 2,
    condition: `realm == 1 && ${tutorialComplete} == 1`,
  },
];
