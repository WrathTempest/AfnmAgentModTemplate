import { SparCharacterInteraction } from '../../../../types/character';
import { flag } from '../../../../util/flag';
import { getRelPathFlag } from '../../../../util/getRelPathFlag';
import { lingxiGianAidFlag, lingxiGianName } from '../lingxiGianFlags';

const loversPath = `${getRelPathFlag(lingxiGianName, 'lovers')} == 1`;
const swornPath = `${getRelPathFlag(lingxiGianName, 'sworn')} == 1`;
const breakupPath = `${getRelPathFlag(lingxiGianName, 'breakup')} == 1`;
const estrangedFlag = `${flag(lingxiGianName)}_Estranged`;
const estrangedBreakup = `${breakupPath} && ${estrangedFlag} == 0`;
const healingBreakup = `${breakupPath} && ${estrangedFlag} == 1`;

export const sparInteraction: SparCharacterInteraction = {
  condition: '1',
  introSteps: [
    {
      kind: 'conditional',
      branches: [
        {
          condition: estrangedBreakup,
          children: [
            {
              kind: 'text',
              text: `Lingxi regards you across the training ground. Her stance does not shift into a ready position.`,
            },
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'stern',
              text: `"Find someone else."`,
            },
            { kind: 'exit' },
          ],
        },
      ],
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: healingBreakup,
          children: [
            {
              kind: 'text',
              text: `Lingxi turns as you approach. She takes a measured breath and settles into a ready stance.`,
            },
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'stern',
              text: `"If you want to spar, spar. No talking."`,
            },
          ],
        },
        {
          condition: loversPath,
          children: [
            {
              kind: 'text',
              text: `Lingxi catches your eye across the training ground and tilts her head, reading your intent before you say a word.`,
            },
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'stern',
              text: `"You want to spar." She ties her hair back. "Do not expect me to hold back."`,
            },
          ],
        },
        {
          condition: swornPath,
          children: [
            {
              kind: 'text',
              text: `Lingxi turns as you approach, her gaze settling on your stance.`,
            },
            {
              kind: 'speech',
              character: lingxiGianName,
              text: `"A spar? I would expect nothing less from my {brother/sister}. Show me what you have learned."`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'text',
              text: `As you approach ${lingxiGianName} she turns to regard you coolly.`,
            },
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'smug',
              text: `"I see the glint in your eyes. You wish to test your mettle against mine, don't you? Very well, I accept your challenge."`,
            },
          ],
        },
      ],
    },
  ],
  victorySteps: [
    {
      kind: 'flag',
      flag: lingxiGianAidFlag,
      value: `${lingxiGianAidFlag} + 1`,
      global: true,
    },
    {
      kind: 'approval',
      character: lingxiGianName,
      amount: '1',
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: healingBreakup,
          children: [
            {
              kind: 'speech',
              character: lingxiGianName,
              text: `"Better." She straightens her robes and walks away.`,
            },
          ],
        },
        {
          condition: loversPath,
          children: [
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'thoughtful',
              text: `"You have gotten stronger." She straightens her robes, not quite meeting your eyes. "I will not admit how much I enjoyed that."`,
            },
          ],
        },
        {
          condition: swornPath,
          children: [
            {
              kind: 'speech',
              character: lingxiGianName,
              text: `"Well fought, {brother/sister}. You continue to surprise me."`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'smug',
              text: `"Your strength is impressive, I will give you that. Next time, however, I will not be making the same mistakes."`,
            },
          ],
        },
      ],
    },
  ],
  defeatSteps: [
    {
      kind: 'flag',
      flag: lingxiGianAidFlag,
      value: `${lingxiGianAidFlag} + 1`,
      global: true,
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: healingBreakup,
          children: [
            {
              kind: 'speech',
              character: lingxiGianName,
              text: `"You are still dropping your guard on the left." She picks up her satchel and leaves.`,
            },
          ],
        },
        {
          condition: loversPath,
          children: [
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'smug',
              text: `"You looked good out there." She straightens her collar. "Not good enough, but good."`,
            },
          ],
        },
        {
          condition: swornPath,
          children: [
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'stern',
              text: `"You are improving, {brother/sister}, but you are not there yet. Again, next time."`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'smug',
              text: `"This is the result of challenging me, the best. The outcome was inevitable, but you fought well."`,
            },
          ],
        },
      ],
    },
  ],
  cooldown: 3,
};
