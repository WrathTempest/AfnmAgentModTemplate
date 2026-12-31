import { freeCultivator } from '../generic/freeCultivator';
import { Character } from '../../../types/character';
import {
  jiaoRestStopName,
  mausoleumGateName,
  northernRoadName,
  shanluFoothillsName,
  tombOfLuBuLinName,
  valleyOfHungrySoulsName,
} from '../../locations/locationNames';
import { tutorialComplete } from '../../quests/questFlags';

import { seedRazorRose } from '../../techniques/blossom/2/seedRazorRose';
import { toxicPetaledge } from '../../techniques/blossom/3/toxicPetaledge';
import { floweringSurge } from '../../techniques/blossom/3/floweringSurge';
import { razorRose } from '../../techniques/blossom/1/razorRose';

const characterName = 'freeCultivatorIII';

export const freeCultivatorIII: Character = {
  ...freeCultivator,
  gender: 'neutral',
  name: characterName,
  displayName: 'Free Cultivator',
  allegiance: undefined,
  bio: 'A cultivator unaffiliated with any sect, pushing themselves to advance through the realms with nothing but their own strength as support. Only the very strongest can survive such an ordeal, so any that still continue on their path are the toughest cultivators around.',
  condition: tutorialComplete,
  definitions: [
    {
      condition: '1',
      kind: 'neutral',
      realm: 'qiCondensation',
      realmProgress: 'Late',
      stats: [
        {
          condition: '1',
          stats: {
            difficulty: 'mediumhard',
            battleLength: 'long',
            stances: [
              {
                name: 'attack',
                techniques: [
                  floweringSurge,
                  razorRose,
                  seedRazorRose,
                  seedRazorRose,
                  toxicPetaledge,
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
                      text: `He turns to face you and the casual set of his shoulders shifts. He presses his fists together in a short, proper bow. "You're well past a fair match for me, and I know it." He rises and drops straight into his guard. "I still want to see how long I can hold out."`,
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
                      text: `He takes you in with a steady look and returns a short fist-bow. "A proper cultivator." He rolls his shoulders. "The young sect disciples are getting easier each year. A real exchange will make a change."`,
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
                      text: `"Oh, a young prodigy of the Nine Mountain sect? You honour me with your attention." He says with a deep bow, before dropping into a combat stance. "Still, you will not find me an easy opponent."`,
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
              text: `"Ah! You're a formidable fighter! As expected of a disciple of the Nine Mountain sect. I see I have much to meditate upon."`,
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
              location: northernRoadName,
              duration: { min: 0, max: 1 },
            },
            {
              location: jiaoRestStopName,
              duration: { min: 0, max: 1 },
            },
            {
              location: shanluFoothillsName,
              duration: { min: 0, max: 1 },
            },
            {
              location: mausoleumGateName,
              duration: { min: 0, max: 1 },
            },
            {
              location: valleyOfHungrySoulsName,
              duration: { min: 0, max: 1 },
            },
            {
              location: tombOfLuBuLinName,
              duration: { min: 0, max: 1 },
            },
          ],
        },
      ],
    },
  ],

};
