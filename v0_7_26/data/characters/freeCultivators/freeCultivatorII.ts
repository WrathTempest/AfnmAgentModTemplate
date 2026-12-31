import { fungalBlight } from '../../techniques/blossom/2/fungalBlight';
import { freeCultivator } from '../generic/freeCultivator';
import { Character } from '../../../types/character';
import {
  crystalShoreName,
  feitengLakeName,
  gaoyuPlateauName,
  starDrapedPeakName,
  theAscentName,
} from '../../locations/locationNames';
import { tutorialComplete } from '../../quests/questFlags';
import { razorRose } from '../../techniques/blossom/1/razorRose';

import { seedRazorRose } from '../../techniques/blossom/2/seedRazorRose';
import { seedIronRose } from '../../techniques/blossom/2/seedIronRose';

const characterName = 'freeCultivatorII';

export const freeCultivatorII: Character = {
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
      realm: 'meridianOpening',
      realmProgress: 'Late',
      stats: [
        {
          condition: '1',
          stats: {
            difficulty: 'mediumhard',
            battleLength: 'long',
            stances: [
              {
                name: 'setup',
                techniques: [
                  fungalBlight,
                  fungalBlight,
                  seedRazorRose,
                  fungalBlight,
                ],
              },
              {
                name: 'attack',
                techniques: [razorRose, razorRose, seedIronRose, seedRazorRose],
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
                      text: `He turns, takes you in, and his shoulders drop. The bow he offers is slow and deliberate, palms flat against his thighs. "I won't pretend there's a contest here, senior." He straightens, something settling in his expression. "But you've asked, and I won't refuse you that." His feet find their stance.`,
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
                      text: `He pauses and looks at you with fresh attention, then gives a short bow with fists pressed together. "A senior cultivator, out here looking for a spar. I'll try to give you something worth the effort." He steps back, guard rising.`,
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
              location: gaoyuPlateauName,
              duration: { min: 0, max: 1 },
            },
            {
              location: theAscentName,
              duration: { min: 0, max: 1 },
            },
            {
              location: starDrapedPeakName,
              duration: { min: 0, max: 1 },
            },
            {
              location: feitengLakeName,
              duration: { min: 0, max: 1 },
            },
            {
              location: crystalShoreName,
              duration: { min: 0, max: 1 },
            },
          ],
        },
      ],
    },
  ],

};
