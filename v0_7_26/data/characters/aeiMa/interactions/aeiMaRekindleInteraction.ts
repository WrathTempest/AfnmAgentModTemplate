import { ChoiceStepChoice } from '../../../../types/event';
import { getRelPathFlag } from '../../../../util/getRelPathFlag';
import { aeiMaName } from '../aeiMaFlags';

export const aeiMaRekindleChoice: ChoiceStepChoice = {
  text: `"I want to talk about us."`,
  showCondition: `${getRelPathFlag(aeiMaName, 'sworn')} == 1`,
  // Hide the rekindle option when the player's sexuality doesn't permit a
  // romantic path with Aei Ma (female).
  condition: {
    kind: 'sexuality',
    targetSex: 'female',
  },
  hideIfDisabled: true,
  children: [
    {
      kind: 'speech',
      character: aeiMaName,
      pose: 'stern',
      text: `Aei Ma turns to face you, arms crossed. "Alright, I'm listening. Go on."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"I've been thinking about what we are to each other. I think I want more." (Become Lovers)`,
          children: [
            { kind: 'pose', character: aeiMaName, pose: 'startled' },
            {
              kind: 'text',
              text: 'Aei Ma goes very still. Her gaze fixes on yours.',
            },
            {
              kind: 'speech',
              character: aeiMaName,
              pose: 'blushing',
              text: `"Yeah?" A grin pulls at the corner of her mouth. "You mean that?"`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `"I'm sure."`,
                  children: [
                    {
                      kind: 'text',
                      text: 'There is a beat where neither of you moves, and then she grabs the front of your collar and pulls you forward and kisses you hard.',
                    },
                    {
                      kind: 'speech',
                      character: aeiMaName,
                      pose: 'flushed',
                      text: `"Good." She releases your collar and steps back, grinning. "I was starting to think I'd have to say it first."`,
                    },
                    {
                      kind: 'selectRelationshipPath',
                      character: aeiMaName,
                      path: 'lovers',
                    },
                    { kind: 'pose', character: aeiMaName, pose: 'laughing' },
                    {
                      kind: 'text',
                      text: 'Aei Ma punches you on the shoulder, hard enough to sting, and laughs when you rub the spot. You walk back toward the sect together.',
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          text: 'Never mind, I misspoke.',
          children: [
            {
              kind: 'speech',
              character: aeiMaName,
              pose: 'smiling',
              text: `Aei Ma bumps your shoulder with her fist. "Hey, no rush. You know where to find me."`,
            },
          ],
        },
      ],
    },
  ],
};
