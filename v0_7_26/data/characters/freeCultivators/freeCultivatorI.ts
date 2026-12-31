import { thornShot } from '../../techniques/blossom/1/thornShot';
import { freeCultivator } from '../generic/freeCultivator';
import { Character } from '../../../types/character';
import {
  crossroadsName,
  deepHeianForestName,
  heianForestName,
  liangTiaoVillageName,
  lingyuMoorName,
  shouPlainsName,
  xiDianOutpostName,
} from '../../locations/locationNames';
import { tutorialComplete } from '../../quests/questFlags';
import { razorRose } from '../../techniques/blossom/1/razorRose';

const characterName = 'freeCultivatorI';

export const freeCultivatorI: Character = {
  ...freeCultivator,
  gender: 'neutral',
  name: characterName,
  displayName: 'Free Cultivator',
  bio: 'A cultivator unaffiliated with any sect, pushing themselves to advance through the realms with nothing but their own strength as support. Only the very strongest can survive such an ordeal, so any that still continue on their path are the toughest cultivators around.',
  allegiance: undefined,
  condition: tutorialComplete,
  definitions: [
    {
      condition: '1',
      kind: 'neutral',
      realm: 'bodyForging',
      realmProgress: 'Late',
      stats: [
        {
          condition: '1',
          stats: {
            difficulty: 'veryhard',
            battleLength: 'long',
            stances: [
              {
                name: 'setup',
                techniques: [razorRose, razorRose, razorRose],
              },
              {
                name: 'attack',
                techniques: [razorRose, razorRose, thornShot],
              },
            ],
            stanceRotation: [
              {
                kind: 'single',
                stance: 'attack',
              },
            ],
            rotationOverrides: [
              {
                kind: 'single',
                condition: '1',
                stance: 'setup',
              },
            ],
            drops: [],
          },
        },
      ],
      encounters: [],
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
                      kind: 'speech',
                      character: characterName,
                      pose: 'bowing',
                      text: `"Senior..." His back straightens as he takes you in, and he bows far lower than is comfortable. "Whatever you came here for, you have it." He rises, squares himself, and drops into his stance.`,
                    },
                  ],
                },
                {
                  condition: 'realm >= qiCondensation',
                  children: [
                    {
                      kind: 'speech',
                      character: characterName,
                      pose: 'bowing',
                      text: `"Senior cultivator." He bows with fists pressed together, then steps back into his stance. "It is not often someone at your level asks to spar with me. I won't waste the chance."`,
                    },
                  ],
                },
                {
                  condition: '1',
                  children: [
                    {
                      kind: 'speech',
                      character: characterName,
                      pose: 'bowing',
                      text: `"Oh, a young prodigy of the sect? You honour me with your attention." He says with a deep bow, before dropping into a combat stance. "Still, you will not find me an easy opponent."`,
                    },
                  ],
                },
              ],
            },
          ],
          victorySteps: [
            {
              kind: 'speech',
              character: characterName,
              pose: 'smiling',
              text: `"Ah! You're a formidable fighter! As expected of a disciple of the sect. I see I have much to meditate upon."`,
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
      locations: [
        {
          condition: '1',
          kind: 'random',
          locations: [
            {
              location: '',
              duration: { min: 0, max: 2 },
            },
            {
              location: '',
              duration: { min: 0, max: 2 },
            },
            {
              location: '',
              duration: { min: 0, max: 2 },
            },
            {
              location: crossroadsName,
              duration: { min: 0, max: 1 },
            },
            {
              location: shouPlainsName,
              duration: { min: 0, max: 1 },
            },
            {
              location: heianForestName,
              duration: { min: 0, max: 1 },
            },
            {
              location: lingyuMoorName,
              duration: { min: 0, max: 1 },
            },
            {
              location: deepHeianForestName,
              duration: { min: 0, max: 1 },
            },
            {
              location: xiDianOutpostName,
              duration: { min: 0, max: 1 },
            },
            {
              location: liangTiaoVillageName,
              duration: { min: 0, max: 1 },
            },
          ],
        },
      ],
    },
  ],

};
