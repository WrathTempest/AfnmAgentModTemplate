import { SparCharacterInteraction } from '../../../../types/character';
import { getRelPathFlag } from '../../../../util/getRelPathFlag';
import { ziLiangName, ziLiangAidFlag } from '../ziLiangFlags';

const loversPath = `${getRelPathFlag(ziLiangName, 'lovers')} == 1`;
const swornPath = `${getRelPathFlag(ziLiangName, 'sworn')} == 1`;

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
              text: `Zi Liang sees you coming and is on his feet before you reach him, a slow smile spreading across his face.`,
            },
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'smiling',
              text: `"I was just thinking about you." He stretches his arms. "Want to go a round? I promise I'll be gentle." He grins. "Maybe."`,
            },
          ],
        },
        {
          condition: swornPath,
          children: [
            {
              kind: 'text',
              text: `Zi Liang stands as you approach, rolling his neck and settling into a ready stance.`,
            },
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'smiling',
              text: `"There's my {brother/sister}. I've been drilling a new form all morning. Let me see if it holds up against you."`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'text',
              text: `You see ${ziLiangName} relaxing as you approach. He nods and stands up to greet you.`,
            },
            {
              kind: 'conditional',
              branches: [
                {
                  condition: 'realm >= pillarCreation',
                  children: [
                    {
                      kind: 'speech',
                      character: ziLiangName,
                      pose: 'serious',
                      text: `"Been watching you climb for years, {forename}. I know I can't match you." He sets his feet, jaw square. "Doesn't matter. I fight everyone who steps up. Come on."`,
                    },
                  ],
                },
                {
                  condition: 'realm >= qiCondensation',
                  children: [
                    {
                      kind: 'speech',
                      character: ziLiangName,
                      pose: 'thoughtful',
                      text: `"You've been putting in the work. I can feel the difference." He cracks his knuckles. "Good. I've got new material. Come at me."`,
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
                      text: `"Hello, {forename}, care to exchange pointers for a bit? I've been working on something and could use actual experience."`,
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
  victorySteps: [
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
              pose: 'sensuous',
              text: `"You got me." He catches his breath, then pulls you close by the waist. "I don't mind losing to you."`,
            },
          ],
        },
        {
          condition: swornPath,
          children: [
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'weary',
              text: `"That's what I get for trying to outfight my {brother/sister}. I'll learn from that one."`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'startled',
              text: `"Wow, I really thought I could've got the upper hand this time. You're as strong as ever."`,
            },
          ],
        },
      ],
    },
  ],
  defeatSteps: [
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
              pose: 'offering',
              text: `"Got you this time." He offers his hand to help you up, holding it a moment longer than he needs to. "You were close, though."`,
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
              text: `"That new form worked. Thanks for testing it properly, {brother/sister}. I needed that."`,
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
              text: `"Seems my efforts have paid off. You're going to have to work even harder if you want to push me next time! Thanks for the bout though, {forename}."`,
            },
          ],
        },
      ],
    },
  ],
  cooldown: 3,
};
