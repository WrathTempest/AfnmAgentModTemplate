import { SparCharacterInteraction } from '../../../../types/character';
import { getRelPathFlag } from '../../../../util/getRelPathFlag';
import { nineMountainSectName } from '../../../locations/locationNames';
import { aeiMaName, aeiMaAidFlag } from '../aeiMaFlags';

const loversPath = `${getRelPathFlag(aeiMaName, 'lovers')} == 1`;
const swornPath = `${getRelPathFlag(aeiMaName, 'sworn')} == 1`;

export const sparInteraction: SparCharacterInteraction = {
  condition: '1',
  introSteps: [
    {
      kind: 'conditional',
      branches: [
        {
          condition: loversPath,
          children: [
            {
              kind: 'text',
              text: `Aei Ma spots you from across the yard and grins, already rolling her shoulders loose.`,
            },
            {
              kind: 'speech',
              character: aeiMaName,
              pose: 'sensuous',
              text: `"I was hoping you'd show up." She steps closer, poking you in the chest. "Come on. Hit me."`,
            },
          ],
        },
        {
          condition: swornPath,
          children: [
            {
              kind: 'text',
              text: `Aei Ma catches sight of you and cracks her knuckles, her grin sharpening.`,
            },
            {
              kind: 'speech',
              character: aeiMaName,
              text: `"There's my {brother/sister}. I've been working on something new. Let me show you what it looks like when it hits you."`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'text',
              text: `As you approach ${aeiMaName} she smiles and gives you a wave.`,
            },
            {
              kind: 'speech',
              character: aeiMaName,
              text: `"Hey there, {forename}. It's a bit quiet around here, don't you think? Fancy a fight?"`,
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
      max: 'exalted',
    },
    {
      kind: 'approval',
      character: aeiMaName,
      amount: '1',
    },
    {
      kind: 'flag',
      flag: aeiMaAidFlag,
      value: `${aeiMaAidFlag} + 1`,
      global: true,
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: loversPath,
          children: [
            {
              kind: 'speech',
              character: aeiMaName,
              pose: 'flushed',
              text: `"Damn." She wipes her lip, breathing hard, and pulls you down by the collar. "That was good. Do it again later."`,
            },
          ],
        },
        {
          condition: swornPath,
          children: [
            {
              kind: 'speech',
              character: aeiMaName,
              pose: 'laughing',
              text: `"That's my {brother/sister}! I'll get you back for that one, just you wait."`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'speech',
              character: aeiMaName,
              pose: 'smiling',
              text: `"Damn it, you're just too strong! Still, I've gained some valuable pointers. Next time I won't go down so easy!"`,
            },
          ],
        },
      ],
    },
  ],
  defeatSteps: [
    {
      kind: 'flag',
      flag: aeiMaAidFlag,
      value: `${aeiMaAidFlag} + 1`,
      global: true,
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: loversPath,
          children: [
            {
              kind: 'speech',
              character: aeiMaName,
              text: `"Not bad." She leans down and flicks your forehead. "But you still can't beat me."`,
            },
          ],
        },
        {
          condition: swornPath,
          children: [
            {
              kind: 'speech',
              character: aeiMaName,
              text: `"Getting closer every time, {brother/sister}. Keep at it and I might have to start taking you seriously."`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'speech',
              character: aeiMaName,
              text: `"Looks like you can't quite reach my level of strength, yet. Keep working, you may one day get there."`,
            },
          ],
        },
      ],
    },
  ],
  cooldown: 3,
};
