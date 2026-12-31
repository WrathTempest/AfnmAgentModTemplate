import { PatrolCharacterInteraction } from '../../../../types/character';
import { getRelPathFlag } from '../../../../util/getRelPathFlag';
import { ziLiangAidFlag, ziLiangName } from '../ziLiangFlags';

const loversPath = `${getRelPathFlag(ziLiangName, 'lovers')} == 1`;
const swornPath = `${getRelPathFlag(ziLiangName, 'sworn')} == 1`;

export const ziLiangPatrolInteraction: PatrolCharacterInteraction = {
  introSteps: [
    {
      kind: 'conditional',
      branches: [
        {
          condition: loversPath,
          children: [
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'smiling',
              text: `"{forename}, I was hoping I'd find you." He shifts his weight, hand resting on the hilt at his side. "The foreman asked me to sweep the area. Come with me? I'd rather have you beside me than worry about you while I'm out there."`,
            },
          ],
        },
        {
          condition: swornPath,
          children: [
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'smiling',
              text: `"{Brother/Sister}, good timing. The foreman wants a patrol run, and I could use someone I trust watching my flank. You in?"`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'smiling',
              text: `"Oh, {forename}, do you have some free time? I was just about to do some rounds and make sure the area was safe, care to join? I got asked by the foreman, and I'm sure they'd appreciate the extra hands."`,
            },
          ],
        },
      ],
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Maybe another time"`,
          children: [
            {
              kind: 'conditional',
              branches: [
                {
                  condition: loversPath,
                  children: [
                    {
                      kind: 'speech',
                      character: ziLiangName,
                      text: `"Alright." He nods, though his gaze lingers on you a moment longer. "Stay safe while I'm gone."`,
                    },
                  ],
                },
                {
                  condition: swornPath,
                  children: [
                    {
                      kind: 'speech',
                      character: ziLiangName,
                      pose: 'shrugging',
                      text: `"No problem, {brother/sister}. I'll handle this one solo. Next time, though, you owe me."`,
                    },
                  ],
                },
                {
                  condition: '1',
                  children: [
                    {
                      kind: 'speech',
                      character: ziLiangName,
                      pose: 'shrugging',
                      text: `"That's too bad, maybe next time."`,
                    },
                  ],
                },
              ],
            },
            {
              kind: 'exit',
            },
          ],
        },
        {
          text: `"Sure, let's go."`,
          children: [],
        },
      ],
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: loversPath,
          children: [
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'smiling',
              text: `"Good." A small smile crosses his face as he adjusts his gear. "Let's head out. Stay close to me."`,
            },
          ],
        },
        {
          condition: swornPath,
          children: [
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'smiling',
              text: `"That's what I like to hear. Let's move, {brother/sister}, daylight's burning."`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'smiling',
              text: `"Great, let's head out right away then!"`,
            },
          ],
        },
      ],
    },
  ],
  preRepVictorySteps: [
    {
      kind: 'text',
      text: 'After a long circuit and some brief battles, you succeed and finally return.',
    },
    {
      kind: 'approval',
      character: ziLiangName,
      amount: '1',
    },
    {
      kind: 'flag',
      flag: ziLiangAidFlag,
      value: `${ziLiangAidFlag} + 1`,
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
              character: ziLiangName,
              pose: 'smiling',
              text: `"We make a good team, {forename}." He reaches over and squeezes your hand. "I'm glad you were out there with me today."`,
            },
          ],
        },
        {
          condition: swornPath,
          children: [
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'smiling',
              text: `"Solid work, {brother/sister}. You had my back every step. That's what counts."`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'smiling',
              text: `"Thanks for your help {forename}, luckily we caught some issues before they grew."`,
            },
          ],
        },
      ],
    },
  ],
  postRepVictorySteps: [
    {
      kind: 'conditional',
      branches: [
        {
          condition: loversPath,
          children: [
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'blushing',
              text: `"I always enjoy your company on these runs." His voice drops, quieter now. "Anytime you want to go again, just say the word."`,
            },
          ],
        },
        {
          condition: swornPath,
          children: [
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'smiling',
              text: `"You know where to find me, {brother/sister}. We'll keep this area locked down together."`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'smiling',
              text: `"Feel free to come by again sometime, we can do another sweep."`,
            },
          ],
        },
      ],
    },
  ],
  defeatSteps: [
    {
      kind: 'conditional',
      branches: [
        {
          condition: loversPath,
          children: [
            {
              kind: 'text',
              text: 'The last hit sends you stumbling, and Zi Liang is at your side before you hit the ground, one arm bracing you upright.',
            },
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'worried',
              text: `"That's enough. Lean on me, I've got you." His grip tightens around your arm as he pulls you back. "I'll finish up here. Go rest. Please."`,
            },
          ],
        },
        {
          condition: swornPath,
          children: [
            {
              kind: 'text',
              text: 'You stagger back, spent, and Zi Liang steps forward to cover your retreat with his blade already raised.',
            },
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'stern',
              text: `"Fall back, {brother/sister}. I'll clean this up and meet you at camp. No arguments."`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'text',
              text: 'Overwhelmed and tired, you are pushed back and out of energy.',
            },
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'shouting',
              text: `"Careful {forename}! Head on back, I'll handle this here and meet you there."`,
            },
          ],
        },
      ],
    },
  ],
  condition: '1',
};
