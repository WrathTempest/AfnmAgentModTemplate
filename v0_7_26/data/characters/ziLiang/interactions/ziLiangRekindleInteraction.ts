import { ChoiceStepChoice } from '../../../../types/event';
import { getRelPathFlag } from '../../../../util/getRelPathFlag';
import { ziLiangName } from '../ziLiangFlags';

export const ziLiangRekindleChoice: ChoiceStepChoice = {
  text: `"I want to talk about us."`,
  showCondition: `${getRelPathFlag(ziLiangName, 'sworn')} == 1`,
  // Hide the rekindle option when the player's sexuality doesn't permit a
  // romantic path with Zi Liang (male).
  condition: {
    kind: 'sexuality',
    targetSex: 'male',
  },
  hideIfDisabled: true,
  children: [
    {
      kind: 'speech',
      character: ziLiangName,
      text: `Zi Liang turns to face you, hands resting easy on his knees. "I'm listening."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"What we have. I think it could be something more. If you want that too." (Become Lovers)`,
          children: [
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'smiling',
              text: `Zi Liang looks at you for a long time, his expression unreadable. Then the corner of his mouth lifts. "I was wondering when you would ask."`,
            },
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'offering',
              text: `He holds out his hand, palm up. "Same names on the same wall, {forename}. Whatever we call this."`,
            },
            {
              kind: 'selectRelationshipPath',
              character: ziLiangName,
              path: 'lovers',
            },
            { kind: 'pose', character: ziLiangName, pose: 'smiling' },
            {
              kind: 'text',
              text: 'You take his hand. He pulls you a step closer and keeps holding on.',
            },
          ],
        },
        {
          text: 'Never mind, I was speaking out of turn.',
          children: [
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'smiling',
              text: `"No such thing as that between us." He smiles. "But come back when you're ready."`,
            },
          ],
        },
      ],
    },
  ],
};
