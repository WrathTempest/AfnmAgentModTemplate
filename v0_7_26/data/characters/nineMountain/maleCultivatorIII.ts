import { Character, CharacterEncounter } from '../../../types/character';
import { tutorialComplete } from '../../quests/questFlags';

// Art prompt: 1boy, solo, male focus, full body, standing, natural adult proportions, adult man, long black hair, tied hair, rounded hair clasp, light gray long robe, cross-collar, medium gray sleeveless inner tunic, curved shoulder panels, mountain brooch, decorated belt, wide sleeves, split overskirt, trousers, cloth boots, arms at sides, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, simple background, white background
import image from '../../../assets/npc/nineMountainSectCultivatorMIII.png';
import { sectDiscipleVisuals } from '../../sect/sectDiscipleVisuals';

import offensiveImage from '../../../assets/npc/nineMountainSectCultivatorMIII-aggressive.png';
import hitImage from '../../../assets/npc/nineMountainSectCultivatorMIII-hit.png';

import {
  mausoleumGateName,
  nineMountainSectName,
  shenHendaCityName,
  sinnersPitName,
  thirdMountainName,
  tombOfLuBuLinName,
  valleyOfHungrySoulsName,
} from '../../locations/locationNames';
import { meteorKick } from '../../techniques/fist/1/meteorKick';
import { spinningKick } from '../../techniques/fist/3/spinningKick';
import { mysticalEcho } from '../../items/material/mysticalEcho';
import { degui } from '../../monsters/qiCondensation/degui';
import { linghunTorchbearer } from '../../monsters/qiCondensation/linghunTorchbearer';
import { condensedQiElixirMap } from '../../items/elixir/condensedQiElixir';
import { craneStance } from '../../techniques/fist/1/craneStance';
import portraitAsset from '../../../assets/npc/nineMountainSectCultivatorMIIIPortrait.png';

const characterName = 'nineMountainSectCultivatorMIII';

const valleyOfHungrySoulsEncounter: CharacterEncounter = {
  id: 'valleyOfHungrySoulsEncounter',
  condition: '1',
  event: [
    {
      kind: 'text',
      text: 'As you walk through the swirling mists of the Valley of Hungry Souls, you suddenly come face to face with another cultivator. A young man with a frenzied gaze, clad in the uniform of an outer disciple of the Nine Mountain Sect. His eyes, however, are not focused on yours, instead looking into the distance at a swirling swarm of degui. Grimacing, the disciple turns to you with a desperate look.',
    },
    {
      kind: 'speech',
      character: characterName,
      pose: 'shouting',
      text: `"You there! {Brother/Sister}! I need assistance in dealing with these degui. Help me get rid of them, and I'll share the mystical echoes they leave behind with you. What do you say?"`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: 'Refuse',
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
          text: 'Agree to help',
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: characterName,
      pose: 'smiling',
      text: `"Good! Let's destroy these pests together. Follow my lead and be ready for a fight!"`,
    },
    {
      kind: 'combat',
      enemies: [degui, degui, degui],
      victory: [
        {
          kind: 'text',
          text: 'With coordinated strikes and harmonized qi manipulation, you and the outer disciple manage to disperse the degui swarm. As the spirits dissipate, they leave behind their essence, qi and strange growths and echoes of a mystical region.',
        },
        {
          kind: 'speech',
          character: characterName,
          pose: 'smiling',
          text: `"Well fought! Now I can finally craft a true key to a mystical region. Here, take your share. Your assistance was invaluable."`,
        },
        {
          kind: 'addItem',
          item: {
            name: mysticalEcho.name,
          },
          amount: '5',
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
          text: `"Remember, the valley is treacherous. It's always wise to have allies. If you ever need help, find me in the sect branch back in Shen Henda. Farewell!"`,
        },
      ],
      defeat: [
        {
          kind: 'text',
          text: 'The swarm proves far too much for you, forcing you to flee for your life.',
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
  locations: [valleyOfHungrySoulsName],
};

const sinnersPitEncounter: CharacterEncounter = {
  id: 'sinnersPitEncounter',
  condition: '1',
  event: [
    {
      kind: 'text',
      text: 'As you approach the Sinners Pit, you hear frantic shouts echoing from the rim. At the edge, you see a male Outer Disciple of the Nine Mountain Sect, his robes tattered and his eyes wide with fear. Ghostly forms of Linghun Torchbearers circle around him, their ethereal flames flickering ominously.',
    },
    {
      kind: 'speech',
      character: characterName,
      pose: 'shouting',
      text: '"Help! I\'m trapped! These Linghun Torchbearers are trying to drag me into the darkness! Please, {Brother/Sister}, lend me your aid!"',
    },
    {
      kind: 'choice',
      choices: [
        {
          text: 'Refuse',
          children: [
            {
              kind: 'text',
              text: 'Deciding the dangers are not worth it, you leave the disciple to what is likely a grisly fate.',
            },
            {
              kind: 'exit',
            },
          ],
        },
        {
          text: 'Agree to help',
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: characterName,
      pose: 'shouting',
      text: '"Thank you! We must act quickly before they overwhelm us. Prepare yourself for a fierce battle!"',
    },
    {
      kind: 'combat',
      enemies: [linghunTorchbearer, linghunTorchbearer],
      victory: [
        {
          kind: 'text',
          text: 'With synchronized strikes and precise spiritual energy control, you and the outer disciple manage to repel the Linghun Torchbearers. The spirits dissipate, leaving behind an eerie silence that fills the pit.',
        },
        {
          kind: 'speech',
          character: characterName,
          pose: 'bowing',
          text: '"Thank you, {Brother/Sister}. I am in your debt. I feel I overstretched myself, coming this deep into the valley. I... I think I need to go meditate upon this setback. Here, I will have little use for these Elixirs, and I feel they would be a worthy reward in return for my life. May they aid you in your cultivation."',
        },
        {
          kind: 'addItem',
          item: {
            name: condensedQiElixirMap.qiCondensation.name,
          },
          amount: '3',
        },
        {
          kind: 'reputation',
          amount: '1',
          name: nineMountainSectName,
          max: 'honoured',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Ask why he was there',
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: characterName,
          text: '"I was exploring the edge of the pit, seeking components for a talisman, when these Linghun Torchbearers ambushed me. They sensed the spiritual power in the items I carried and attacked. Thank you again for your timely intervention."',
        },
        {
          kind: 'speech',
          character: characterName,
          pose: 'bowing',
          text: '"If you ever need aid, seek me out at the Nine Mountain Sect branch in Shen Henda. Farewell, {Brother/Sister}, and may our paths cross again under brighter skies."',
        },
      ],
      defeat: [
        {
          kind: 'text',
          text: 'The torchbearers proves far too much for you, forcing you to flee for your life.',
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
  locations: [sinnersPitName],
};

const nineMountainSectCultivatorMIII: Character = {
  gender: 'male',
  name: characterName,
  isGeneric: true,
  displayName: 'Inner Disciple',
  allegiance: 'Nine Mountains',
  condition: tutorialComplete,
  definitions: [
    {
      kind: 'neutral',
      condition: '1',
      realm: 'qiCondensation',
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
                          text: `He goes still for a moment, eyes moving over you carefully. The bow he gives is slow and deliberate, hands clasped at his chest. "I understand the gap between us," he says, when he straightens. "I'll make it count anyway."`,
                        },
                      ],
                      playerEqual: [
                        {
                          kind: 'speech',
                          character: characterName,
                          text: `He goes still for a moment, eyes moving over you carefully, then settles into his stance. "Fellow disciple, your cultivation has pulled ahead of mine. I will watch the way you spend that advantage, and remember it."`,
                        },
                      ],
                      playerBelow: [
                        {
                          kind: 'speech',
                          character: characterName,
                          text: `He goes still for a moment, eyes moving over you carefully, then settles into his stance. "Junior disciple, your cultivation may be higher, but the sect still expects you to learn from your seniors. Make this exchange count."`,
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
                          text: `He presses his fists together in a quick, clean salute. "Senior cultivator. An exchange of pointers would be most welcome." He settles into his stance. "I won't waste your time."`,
                        },
                      ],
                      playerEqual: [
                        {
                          kind: 'speech',
                          character: characterName,
                          pose: 'bowing',
                          text: `He presses his fists together in a quick, clean salute. "Fellow disciple. At Qi Condensation, the opening tells us what the rest of the exchange will cost." He settles into his stance. "I won't waste yours."`,
                        },
                      ],
                      playerBelow: [
                        {
                          kind: 'speech',
                          character: characterName,
                          pose: 'bowing',
                          text: `He presses his fists together in a quick, clean salute. "Junior disciple. Qi Condensation will punish an uncertain opening. Show me your best form, and I will show you where it fails." He settles into his stance.`,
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
                          text: `He gives you a deep bow before dropping into a combat stance. "Good day, Senior. I will watch your first movement carefully. Give me something worth remembering."`,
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
                          text: `He gives you a deep bow before dropping into a combat stance. "Good day, junior disciple. Keep your eyes on my hands and begin when you are ready."`,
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
      encounters: [valleyOfHungrySoulsEncounter, sinnersPitEncounter],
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
              location: mausoleumGateName,
              duration: { min: 1, max: 1 },
            },
            {
              location: valleyOfHungrySoulsName,
              duration: { min: 1, max: 1 },
            },
            {
              location: sinnersPitName,
              duration: { min: 1, max: 1 },
            },
            {
              location: '',
              duration: { min: 1, max: 1 },
            },
            {
              location: tombOfLuBuLinName,
              duration: { min: 1, max: 1 },
            },
            {
              location: valleyOfHungrySoulsName,
              duration: { min: 1, max: 1 },
            },
            {
              location: mausoleumGateName,
              duration: { min: 1, max: 1 },
            },
            {
              location: shenHendaCityName,
              duration: { min: 1, max: 1 },
            },
          ],
        },
      ],
    },
  ],
  image: image,
  poses: sectDiscipleVisuals.maleIII.poses,
  portrait: portraitAsset,
  hitImage: { image: hitImage, scale: 1 },
  aggressiveImage: { image: offensiveImage, scale: 1 },
};

export const nineMountainSectCultivatorsMIII = [
  nineMountainSectCultivatorMIII,
  {
    ...nineMountainSectCultivatorMIII,
    name: characterName + 1,
    condition: `realm == 3 && ${tutorialComplete} == 1`,
  },
  {
    ...nineMountainSectCultivatorMIII,
    name: characterName + 2,
    condition: `realm == 3 && ${tutorialComplete} == 1`,
  },
];
