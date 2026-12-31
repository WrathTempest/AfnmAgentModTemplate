import { TalkCharacterInteraction } from '../../../../types/character';
import { flag } from '../../../../util/flag';
import { getRelPathFlag } from '../../../../util/getRelPathFlag';
import { lingxiGianName } from '../lingxiGianFlags';
import { lingxiGianRekindleChoice } from './lingxiGianRekindleInteraction';
import { doNotDisturbOff } from '../utils/goAwayInteractionSteps';

const loversPath = `${getRelPathFlag(lingxiGianName, 'lovers')} == 1`;
const swornPath = `${getRelPathFlag(lingxiGianName, 'sworn')} == 1`;
const breakupPath = `${getRelPathFlag(lingxiGianName, 'breakup')} == 1`;
const estrangedFlag = `${flag(lingxiGianName)}_Estranged`;
const estrangedBreakup = `${breakupPath} && ${estrangedFlag} == 0`;
const healingBreakup = `${breakupPath} && ${estrangedFlag} == 1`;

export const interaction4Late: TalkCharacterInteraction = {
  condition: '1',
  event: [
    {
      kind: 'conditional',
      branches: [
        {
          condition: estrangedBreakup,
          children: [
            {
              kind: 'text',
              text: `Lingxi sees you and her hands go still over her notes. She does not look up again.`,
            },
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'stern',
              text: `"Not now."`,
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
              text: `Lingxi glances up as you approach. Her hands pause over her work for a moment before she resumes.`,
            },
          ],
        },
        {
          condition: loversPath,
          children: [
            {
              kind: 'text',
              text: `Lingxi looks up as you approach. Her expression shifts, the familiar coolness giving way to something softer.`,
            },
          ],
        },
        {
          condition: swornPath,
          children: [
            {
              kind: 'text',
              text: `Lingxi straightens as you approach, inclining her head in greeting.`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'text',
              text: `You find ${lingxiGianName} standing with her arms folded beneath her chest, face hidden by her hair. As you approach she looks up, fixing you with a cool gaze.`,
            },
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
              kind: 'speech',
              character: lingxiGianName,
              text: `"What do you need?"`,
            },
          ],
        },
        {
          condition: loversPath,
          children: [
            {
              kind: 'speech',
              character: lingxiGianName,
              text: `"There you are."`,
            },
          ],
        },
        {
          condition: swornPath,
          children: [
            {
              kind: 'speech',
              character: lingxiGianName,
              text: `"What brings you to me, {brother/sister}?"`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'speech',
              character: lingxiGianName,
              text: `"What is it you seek with me?"`,
            },
          ],
        },
      ],
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Any advice on progressing through the Qi Condensation realm?"`,
          showCondition: 'realm == 3',
          children: [
            {
              kind: 'conditional',
              branches: [
                {
                  condition: healingBreakup,
                  children: [
                    {
                      kind: 'speech',
                      character: lingxiGianName,
                      pose: 'thoughtful',
                      text: `"Stabilise your core before expanding your reserves. Most cultivators rush that step." She looks back at her notes. "That is all I have."`,
                    },
                  ],
                },
                {
                  condition: loversPath,
                  children: [
                    {
                      kind: 'speech',
                      character: lingxiGianName,
                      pose: 'stern',
                      text: `"Qi Condensation requires patience and precision. Two things you could stand to improve." The corner of her mouth lifts. "Focus on stabilising your core before you try to expand your reserves. Most cultivators rush that step and pay for it later."`,
                    },
                  ],
                },
                {
                  condition: swornPath,
                  children: [
                    {
                      kind: 'speech',
                      character: lingxiGianName,
                      pose: 'thoughtful',
                      text: `"Focus on the stability of your core before attempting to expand your reserves. That is the mistake most cultivators make at this stage."`,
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
                      text: `"You think I'm your teacher or something? If you want someone to hold your hand through the realms, go beg your parents."`,
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          text: `"Any advice on progressing through the Core Formation realm?"`,
          showCondition: 'realm == 4',
          children: [
            {
              kind: 'conditional',
              branches: [
                {
                  condition: healingBreakup,
                  children: [
                    {
                      kind: 'speech',
                      character: lingxiGianName,
                      pose: 'thoughtful',
                      text: `"Shape each layer of your core with deliberation. Let it settle before adding the next." She does not elaborate.`,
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
                      text: `"Core Formation is about intent. Every strand of qi you weave must serve a purpose." She pauses. "Shape each layer with deliberation, and let it settle before adding the next."`,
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
                      text: `"Your core must be shaped with deliberation, not haste. Let each layer settle before adding the next. Rushing will only cost you."`,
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
                      text: `"You think I'm your teacher or something? If you want someone to hold your hand through the realms, go beg your parents."`,
                    },
                  ],
                },
              ],
            },
          ],
        },
        lingxiGianRekindleChoice,
        doNotDisturbOff(),
        {
          text: 'Nothing for now',
          children: [
            {
              kind: 'conditional',
              branches: [
                {
                  condition: healingBreakup,
                  children: [
                    {
                      kind: 'speech',
                      character: lingxiGianName,
                      pose: 'examining',
                      text: `Lingxi nods once and turns back to her work.`,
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
                      text: `"Very well." She holds your gaze a moment longer than necessary. "You know where to find me."`,
                    },
                  ],
                },
                {
                  condition: swornPath,
                  children: [
                    {
                      kind: 'speech',
                      character: lingxiGianName,
                      pose: 'smiling',
                      text: `"Then I will see you again soon, {brother/sister}."`,
                    },
                  ],
                },
                {
                  condition: '1',
                  children: [
                    {
                      kind: 'speech',
                      character: lingxiGianName,
                      pose: 'stern',
                      text: `"Well then, leave me be."`,
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
};
