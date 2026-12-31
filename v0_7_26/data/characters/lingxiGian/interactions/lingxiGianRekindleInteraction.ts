import { ChoiceStepChoice } from '../../../../types/event';
import { getRelPathFlag } from '../../../../util/getRelPathFlag';
import { lingxiGianName } from '../lingxiGianFlags';

export const lingxiGianRekindleChoice: ChoiceStepChoice = {
  text: `"I want to talk about us."`,
  showCondition: `${getRelPathFlag(lingxiGianName, 'sworn')} == 1`,
  // Hide the rekindle option when the player's sexuality doesn't permit a
  // romantic path with Lingxi Gian (female).
  condition: {
    kind: 'sexuality',
    targetSex: 'female',
  },
  hideIfDisabled: true,
  children: [
    {
      kind: 'speech',
      character: lingxiGianName,
      pose: 'stern',
      text: `Lingxi Gian folds her arms, her posture straightening. "Then say it plainly. I prefer it."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"What I feel for you goes beyond what we have named it. I think you know that." (Become Lovers)`,
          children: [
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'thoughtful',
              text: `Lingxi turns away from you. Her hands clasp behind her back. "I know."`,
            },
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'blushing',
              text: `"I have known for some time." She turns back to face you, chin lifted. "I was waiting to see if you would say it first. I did not want to presume."`,
            },
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'sensuous',
              text: `"So." Her eyes hold yours. "What do we do with it?"`,
            },
            {
              kind: 'selectRelationshipPath',
              character: lingxiGianName,
              path: 'lovers',
            },
            { kind: 'pose', character: lingxiGianName, pose: 'smiling' },
            {
              kind: 'text',
              text: 'You stay on the terrace together until the lamps are lit below, sitting close enough that her knee presses against yours.',
            },
          ],
        },
        {
          text: 'Never mind, I overstepped.',
          children: [
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'sad',
              text: `"You didn't." She holds your gaze for a moment. "Come back when you are ready to say what you mean."`,
            },
          ],
        },
      ],
    },
  ],
};
