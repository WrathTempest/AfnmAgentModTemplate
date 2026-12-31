import { SparCharacterInteraction } from '../../../../types/character';
import { moHaolangAidFlag, moHaolangName } from '../moHaolangFlags';

export const moHaolangSparInteraction: SparCharacterInteraction = {
  condition: '1',
  introSteps: [
    {
      kind: 'text',
      text: `As you approach ${moHaolangName} he smiles and gives you a wave.`,
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: 'realm >= pillarCreation',
          children: [
            {
              kind: 'speech',
              character: moHaolangName,
              text: `He cracks his knuckles. "I wasn't going to say anything, but I've been looking forward to this. No tips this time."`,
            },
          ],
        },
        {
          condition: 'realm >= qiCondensation',
          children: [
            {
              kind: 'speech',
              character: moHaolangName,
              pose: 'smiling',
              text: `"You've put in the work, I'll give you that. Show me you've got something to back it up."`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'speech',
              character: moHaolangName,
              text: `"I've got a bit of spare time for once, let me <i>impart</i> some of my pointers."`,
            },
          ],
        },
      ],
    },
  ],
  victorySteps: [
    {
      kind: 'flag',
      flag: moHaolangAidFlag,
      value: `${moHaolangAidFlag} + 1`,
      global: true,
    },
    {
      kind: 'approval',
      character: moHaolangName,
      amount: '1',
    },
    {
      kind: 'speech',
      character: moHaolangName,
      pose: 'weary',
      text: `"Damn you, did you have to hit so hard? How the hell did you even win, I didn't see what happened at the end."`,
    },
  ],
  defeatSteps: [
    {
      kind: 'flag',
      flag: moHaolangAidFlag,
      value: `${moHaolangAidFlag} + 1`,
      global: true,
    },
    {
      kind: 'speech',
      character: moHaolangName,
      pose: 'smiling',
      text: `"Heh, that should help you out. Nothing makes someone stronger than a good beating. Better luck next time."`,
    },
  ],
  cooldown: 3,
};
