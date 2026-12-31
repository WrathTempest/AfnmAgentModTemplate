import { ChoiceStepChoice } from '../../../../types/event';
import { getRelPathFlag } from '../../../../util/getRelPathFlag';
import { piLipName } from '../piLipFlags';

export const piLipRekindleChoice: ChoiceStepChoice = {
  text: `"I want to talk about us."`,
  showCondition: `${getRelPathFlag(piLipName, 'sworn')} == 1`,
  // Hide the rekindle option when the player's sexuality doesn't permit a
  // romantic path with Pi Lip (male). Without this, a player who chose the
  // sworn path as bisexual and later switched to gay (or a female straight
  // player who later switched to gay) would still see the "Become Lovers"
  // choice, even though their current sexuality excludes it.
  condition: {
    kind: 'sexuality',
    targetSex: 'male',
  },
  hideIfDisabled: true,
  children: [
    {
      kind: 'speech',
      character: piLipName,
      pose: 'serious',
      text: `Pi Lip pauses, giving you his full attention. "What do you mean?"`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"I think what we have could be something more. If you want that too." (Become Lovers)`,
          children: [
            { kind: 'pose', character: piLipName, pose: 'examining' },
            {
              kind: 'text',
              text: 'Pi Lip goes quiet. He looks down at the talisman half in his hands, turning it over twice before he speaks.',
            },
            {
              kind: 'speech',
              character: piLipName,
              pose: 'offering',
              text: `"I built this talisman for two people who chose each other." He holds up his half. "I think I knew what I was building before I admitted it."`,
            },
            {
              kind: 'speech',
              character: piLipName,
              pose: 'blushing',
              text: `Pi Lip steps closer, close enough that you can see the faint arrays etched into his fingertips. "Yeah. I want that too."`,
            },
            {
              kind: 'selectRelationshipPath',
              character: piLipName,
              path: 'lovers',
            },
            { kind: 'pose', character: piLipName, pose: 'smiling' },
            {
              kind: 'text',
              text: 'The talisman half in your pocket is warm against your hip the whole walk back.',
            },
          ],
        },
        {
          text: 'Never mind, just a thought.',
          children: [
            {
              kind: 'speech',
              character: piLipName,
              pose: 'smiling',
              text: `"Alright. I'm here when you want to talk."`,
            },
          ],
        },
      ],
    },
  ],
};
