import { Quest } from '../../types/quest';
import { feitengResistant } from '../destinies/feitingResistant';
import { bifangFlame } from '../items/flames/bifangFlame';
import {
  bifangCraneCorpseName,
  crystalShoreName,
  feitengLakeName,
  shouPlainsName,
} from '../locations/locationNames';
import { bifangManifestation } from '../monsters/meridianOpening/bifangManifestation';
import { bifangCraneCorpseUnlocked, crystalShoreUnlocked } from './questFlags';

export const flameOfCreationQuestGiven = 'flameOfCreationQuestGiven';
export const bifangFlameAcquired = 'bifangFlameAcquired';

export const flameOfCreation: Quest = {
  name: 'Flame of Creation',
  description:
    'The Forge Spirit has given you a hint as to where to find your own crafting flame. It is time to claim it.',
  category: 'side',
  steps: [
    {
      kind: 'condition',
      hint: `Explore the ${shouPlainsName} until you unlock the ${crystalShoreName}.`,
      completionCondition: crystalShoreUnlocked,
    },
    {
      kind: 'condition',
      hint: `Find a way to enter the ${feitengLakeName}.`,
      completionCondition: feitengResistant.name,
    },
    {
      kind: 'condition',
      hint: `Find the source of the lake's heat.`,
      completionCondition: bifangCraneCorpseUnlocked,
    },
    {
      kind: 'event',
      hint: 'Face the manifestation of the Bifang flame.',
      completionCondition: bifangFlameAcquired,
      event: {
        location: bifangCraneCorpseName,
        steps: [
          {
            kind: 'text',
            text: 'The heat radiating off the ever-burning corpse of the Bifang Crane grows more and more overwhelming as you swim closer. Carefully, you enter the crater the flame lies in, the threshold that even the terrifying denizens of these depths do not enter. Then, the flame itself is before you.',
          },
          {
            kind: 'text',
            text: 'A towering wall of blue flame, qi and heat wash off it in equal amounts, searing through you in painful waves and leaving you almost breathless. This is surely what Forgelord harnessed to empower his crafts, you can sense the power utilizing it would give you.',
          },
          {
            kind: 'text',
            text: "Yet, before you can reach out, it shifts. A towering flame breaks off, twisting and warping into a new shape, a horrifying amalgamation of tentacles and fire. It seems the Bifang Flame isn't willing to be claimed without a fight.",
          },
          {
            kind: 'combat',
            enemies: [bifangManifestation],
            victory: [
              {
                kind: 'text',
                text: 'With a final shudder, the flame warps and collapses in on itself, guided by your qi. Then, a moment later, you hold a crafting flame in your hands.',
              },
              {
                kind: 'addItem',
                item: { name: bifangFlame.name },
                amount: '1',
              },
              {
                kind: 'flag',
                flag: bifangFlameAcquired,
                value: '1',
                global: true,
              },
              {
                kind: 'analytics',
                type: 'progression',
                eventName: 'flameOfCreationComplete',
              },
              {
                kind: 'text',
                text: 'With a smile of victory on your face, you begin the long swim back to the surface.',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'The manifestation proves too much for you, and you are forced to flee. You will need to return when you are better prepared.',
              },
              {
                kind: 'exit',
              },
            ],
          },
        ],
      },
    },
  ],
  failureCondition: bifangFlameAcquired,
  rewards: [],
};
