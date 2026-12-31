import { SparCharacterInteraction } from '../../../../types/character';
import { getRelPathFlag } from '../../../../util/getRelPathFlag';
import { nineMountainSectName } from '../../../locations/locationNames';
import { piLipAidFlag, piLipName } from '../piLipFlags';

const loversPath = `${getRelPathFlag(piLipName, 'lovers')} == 1`;
const swornPath = `${getRelPathFlag(piLipName, 'sworn')} == 1`;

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
              text: `Pi Lip sets down the talisman blank he was working on and stands to meet you, brushing the dust from his hands.`,
            },
            {
              kind: 'speech',
              character: piLipName,
              pose: 'sensuous',
              text: `"I can see it in your face. You want to spar." He stretches his arms overhead. "I've been sitting too long anyway. Let's go."`,
            },
          ],
        },
        {
          condition: swornPath,
          children: [
            {
              kind: 'text',
              text: `Pi Lip looks up from his workbench and nods, already reaching for his weapon.`,
            },
            {
              kind: 'speech',
              character: piLipName,
              text: `"Perfect timing, {brother/sister}. I've been refining a technique and I need someone who won't hold back. That's you."`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'text',
              text: `As you approach ${piLipName} he smiles and gives you a wave.`,
            },
            {
              kind: 'speech',
              character: piLipName,
              pose: 'smiling',
              text: `"Hey there, {forename}. You're looking powerful right now, and I've been working on some new techniques. Fancy a friendly spar?"`,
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
      kind: 'flag',
      flag: piLipAidFlag,
      value: `${piLipAidFlag} + 1`,
      global: true,
    },
    {
      kind: 'approval',
      character: piLipName,
      amount: '1',
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: loversPath,
          children: [
            {
              kind: 'speech',
              character: piLipName,
              pose: 'flushed',
              text: `"You win." He rubs his jaw, then catches your wrist and pulls you closer. "I'll study that last move of yours. Closely."`,
            },
          ],
        },
        {
          condition: swornPath,
          children: [
            {
              kind: 'speech',
              character: piLipName,
              pose: 'thoughtful',
              text: `"Clean hit. I need to rethink my timing on that counter." He claps your shoulder. "Good fight, {brother/sister}."`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'speech',
              character: piLipName,
              pose: 'smiling',
              text: `"Curses, you're just too strong! Well done, {forename}, but next time I won't go down so easy."`,
            },
          ],
        },
      ],
    },
  ],
  defeatSteps: [
    {
      kind: 'flag',
      flag: piLipAidFlag,
      value: `${piLipAidFlag} + 1`,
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
              character: piLipName,
              pose: 'offering',
              text: `"Got you." He offers his hand to pull you up, holding on a beat longer than necessary. "You almost had me at the end, though."`,
            },
          ],
        },
        {
          condition: swornPath,
          children: [
            {
              kind: 'speech',
              character: piLipName,
              pose: 'smiling',
              text: `"That new technique worked. Thank you for testing it properly, {brother/sister}. I owe you a drink."`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'speech',
              character: piLipName,
              pose: 'laughing',
              text: `"Aha, my efforts paid off! You put in a good showing too though, really pushed me hard! I'm going to have to work even harder to win next time."`,
            },
          ],
        },
      ],
    },
  ],
  cooldown: 3,
};
